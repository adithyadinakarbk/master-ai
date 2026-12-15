"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  Bell,
  Bot,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  Library,
  Loader2,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Palette,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Sun,
  Target,
  User,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { ACADEMIC_BANDS } from "@/lib/academicLadder";
import { selectBestMaleVoice } from "@/lib/maleVoice";
import {
  TUTOR_PREFS_EVENT,
  UI_PALETTES,
  readTutorPrefs,
  writeTutorPrefs,
  type UiPaletteId,
} from "@/lib/tutorPrefs";
import { AboutTeamView } from "./AboutTeamView";
import { DashboardView, type ExamGoalSummary, type TemplateSummary } from "./DashboardView";
import { ExamView } from "./ExamView";
import { GsapScrollChoreographer } from "./GsapScrollChoreographer";
import { MasteryView } from "./MasteryView";
import { ProblemSolverView } from "./ProblemSolverView";
import { RevisionView } from "./RevisionView";
import { TutorView } from "./TutorView";
import {
  AssessmentsView,
  MyLearningView,
  MyLibraryView,
  MyProgressView,
  ProfileSettingsView,
  StudyPlannerView,
} from "./WorkspaceViews";
import type {
  AcademicLevelId,
  LearningJourney,
  MockExamAttempt,
  ProviderAvailability,
  StudyTask,
  SubjectKey,
  TopicNode,
} from "@/lib/types";

type ActiveTab =
  | "dashboard"
  | "mastery"
  | "exams"
  | "my-learning"
  | "tutor"
  | "assessments"
  | "planner"
  | "revision"
  | "progress"
  | "library"
  | "about"
  | "settings"
  | "solver";

interface HealthPayload {
  status: string;
  aiMode: {
    provider: "gemini" | "adaptive-local";
    geminiConfigured: boolean;
    model?: string;
    label: string;
    providers?: ProviderAvailability[];
  };
}

interface JourneysPayload {
  learnerName: string;
  streakDays: number;
  dailyGoalMinutes: number;
  minutesStudiedToday: number;
  studyTasks: StudyTask[];
  journeys: LearningJourney[];
}

interface AuthSessionState {
  authenticated: boolean;
  pinProtected: boolean;
  user: {
    name: string;
    email: string;
    role: "learner" | "guest" | "admin";
    level: string;
  };
}

interface ExamsPayload {
  exams: ExamGoalSummary[];
  attempts: MockExamAttempt[];
}

const NAV_ITEMS: Array<{
  id: Exclude<ActiveTab, "solver">;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "dashboard", label: "Dashboard", shortLabel: "Dashboard", icon: LayoutDashboard },
  { id: "mastery", label: "AI Mastery", shortLabel: "Mastery", icon: Target },
  { id: "exams", label: "Exam Prep", shortLabel: "Exams", icon: GraduationCap },
  { id: "tutor", label: "AI Tutor", shortLabel: "AI Tutor", icon: Bot },
  { id: "library", label: "Courses (UG/PG/PhD)", shortLabel: "Courses", icon: Library },
  { id: "about", label: "About & Team", shortLabel: "About", icon: Users },
  { id: "settings", label: "Settings", shortLabel: "Settings", icon: Settings },
];

const EXTRA_PAGE_TITLES: Partial<Record<ActiveTab, string>> = {
  "my-learning": "My Learning",
  assessments: "Assessments",
  planner: "Study Planner",
  revision: "Revision Centre",
  progress: "My Progress",
  solver: "Universal Problem Solver",
};

export function MasterAiWorkspace() {
  const [dark, setDark] = useState(false);
  const [uiPalette, setUiPalette] = useState<UiPaletteId>("editorial-studio");
  const [paletteMenuOpen, setPaletteMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [tab, setTab] = useState<ActiveTab>("dashboard");
  const [loading, setLoading] = useState(true);

  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [templates, setTemplates] = useState<TemplateSummary[]>([]);
  const [journeysData, setJourneysData] = useState<JourneysPayload | null>(null);
  const [examsData, setExamsData] = useState<ExamsPayload>({ exams: [], attempts: [] });

  const [selectedJourneyId, setSelectedJourneyId] = useState<string>("");
  const [tutorTopicId, setTutorTopicId] = useState<string | undefined>(undefined);
  const [solverSeed, setSolverSeed] = useState<
    | { level: AcademicLevelId; domain: string; problem: string; nonce: number }
    | undefined
  >(undefined);
  const [examRefreshToken, setExamRefreshToken] = useState(0);

  // Top bar interactive menus (Search, Notifications, Profile) & User Access Session
  const [searchQuery, setSearchQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [alwaysOnVoice, setAlwaysOnVoice] = useState(true);
  const [authState, setAuthState] = useState<AuthSessionState | null>(null);
  const [accessModalOpen, setAccessModalOpen] = useState(false);
  const [authNameInput, setAuthNameInput] = useState("");
  const [authEmailInput, setAuthEmailInput] = useState("");
  const [authPinInput, setAuthPinInput] = useState("");
  const [authLevelInput, setAuthLevelInput] = useState<AcademicLevelId>("btech");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const syncVoiceState = () => {
      const p = readTutorPrefs();
      setAlwaysOnVoice(p.autoSpeak);
      setUiPalette(p.uiPalette);
    };
    syncVoiceState();
    window.addEventListener(TUTOR_PREFS_EVENT, syncVoiceState);
    return () => window.removeEventListener(TUTOR_PREFS_EVENT, syncVoiceState);
  }, []);

  function toggleGlobalMaleVoice() {
    const next = !alwaysOnVoice;
    setAlwaysOnVoice(next);
    writeTutorPrefs({
      autoSpeak: next,
      handsFree: next,
      masterVoiceId: "Charon",
      speechRate: 0.97,
    });
    if (next && typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        const synth = window.speechSynthesis;
        if (synth.speaking || synth.pending) synth.cancel();
        const picked = selectBestMaleVoice(synth.getVoices(), undefined, 0.97);
        const u = new SpeechSynthesisUtterance(
          "MASTER AI friendly mature male voice is active."
        );
        if (picked.voice) u.voice = picked.voice;
        u.lang = "en-IN";
        u.pitch = picked.pitch;
        u.rate = picked.rate;
        synth.speak(u);
      } catch {
        // ignore speech synthesis restrictions
      }
    }
  }

  // Sync CSS data-theme and data-palette attributes cleanly
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
      document.documentElement.setAttribute("data-palette", uiPalette);
    }
  }, [dark, uiPalette]);

  const loadAll = useCallback(async () => {
    setLoadError(null);
    try {
      const fetchJson = async <T,>(url: string): Promise<T | null> => {
        try {
          const res = await fetch(url, { cache: "no-store" });
          if (!res.ok) return null;
          return (await res.json()) as T;
        } catch {
          return null;
        }
      };

      const [hJson, tJson, jJson, eJson, aJson] = await Promise.all([
        fetchJson<HealthPayload>("/api/v1/health"),
        fetchJson<{ templates: TemplateSummary[] }>("/api/v1/templates"),
        fetchJson<JourneysPayload>("/api/v1/journeys"),
        fetchJson<ExamsPayload>("/api/v1/exams"),
        fetchJson<AuthSessionState>("/api/v1/auth"),
      ]);

      if (hJson) setHealth(hJson);
      if (tJson) setTemplates(tJson.templates || []);
      if (jJson) {
        setJourneysData(jJson);
        setSelectedJourneyId((prev) =>
          prev && jJson.journeys.some((j) => j.id === prev)
            ? prev
            : jJson.journeys[0]?.id || ""
        );
      } else {
        setLoadError("Unable to load workspace data cleanly. Check connection and tap Retry.");
      }
      if (eJson) {
        setExamsData({
          exams: eJson.exams || [],
          attempts: eJson.attempts || [],
        });
      }
      if (aJson) {
        setAuthState(aJson);
        setAuthNameInput((prev) => prev || aJson.user?.name || jJson?.learnerName || "");
      }
      setExamRefreshToken((n) => n + 1);
    } catch {
      setLoadError("Network connection interrupted while loading MASTER AI.");
    } finally {
      setLoading(false);
    }
  }, []);

  async function handleUserAccess(mode: "login" | "guest") {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/v1/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: mode,
          name: authNameInput.trim() || (mode === "guest" ? "Guest Learner" : "Learner"),
          email: authEmailInput.trim(),
          level: authLevelInput,
          pin: authPinInput.trim(),
        }),
      });
      const data = (await res.json()) as AuthSessionState & { error?: string };
      if (!res.ok) {
        setAuthError(data.error || "Unable to verify access.");
        return;
      }
      setAuthState(data);
      setAuthPinInput("");
      setAccessModalOpen(false);
      await loadAll();
    } catch {
      setAuthError("Network error while creating learner access session.");
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleUserSignOut() {
    setProfileMenuOpen(false);
    await fetch("/api/v1/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    }).catch(() => {});
    await loadAll();
  }

  function handleCopyShareLink() {
    if (typeof window === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(window.location.origin).then(() => {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 1800);
    });
  }

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleStartTemplate(templateKey: SubjectKey) {
    const res = await fetch("/api/v1/journeys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ templateKey, learnerLevel: "beginner" }),
    });
    if (res.ok) {
      const created = (await res.json()) as LearningJourney;
      await loadAll();
      setSelectedJourneyId(created.id);
      setTab("mastery");
    }
  }

  async function handleCreateCustomJourney(
    subject: string,
    learnerLevel: "beginner" | "intermediate" | "advanced",
    goal: string
  ) {
    const res = await fetch("/api/v1/journeys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, learnerLevel, goal }),
    });
    if (res.ok) {
      const created = (await res.json()) as LearningJourney;
      await loadAll();
      setSelectedJourneyId(created.id);
      setTab("mastery");
    }
  }

  async function handleStartAcademicCourse(
    academicBandId: AcademicLevelId,
    academicSubjectId: string
  ) {
    const res = await fetch("/api/v1/journeys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ academicBandId, academicSubjectId }),
    });
    if (res.ok) {
      const created = (await res.json()) as LearningJourney;
      await loadAll();
      setSelectedJourneyId(created.id);
      setTab("mastery");
    }
  }

  async function handleToggleTask(taskId: string) {
    const res = await fetch("/api/v1/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId }),
    });
    if (res.ok) {
      await loadAll();
    }
  }

  function handleAskTutor(topic: TopicNode) {
    setTutorTopicId(topic.id);
    setTab("tutor");
  }

  function handleJumpToMastery(subjectKey: string) {
    const match = journeysData?.journeys.find((j) => j.templateKey === subjectKey);
    if (match) {
      setSelectedJourneyId(match.id);
    }
    setTab("mastery");
  }

  function navigateTo(nextTab: ActiveTab) {
    setTab(nextTab);
    setMobileNavOpen(false);
    setNotificationsOpen(false);
    setProfileMenuOpen(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  // Real Global Search index across Journeys/Topics & Class 6–Ph.D Subjects
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !journeysData) return [];

    const hits: Array<{
      id: string;
      title: string;
      subtitle: string;
      onSelect: () => void;
    }> = [];

    for (const j of journeysData.journeys) {
      for (const t of j.topics) {
        if (
          t.title.toLowerCase().includes(q) ||
          j.subject.toLowerCase().includes(q) ||
          t.summary.toLowerCase().includes(q)
        ) {
          hits.push({
            id: `topic-${j.id}-${t.id}`,
            title: t.title,
            subtitle: `${j.subject} • AI Mastery Topic`,
            onSelect: () => {
              setSelectedJourneyId(j.id);
              setSearchQuery("");
              navigateTo("mastery");
            },
          });
        }
        if (hits.length >= 6) break;
      }
      if (hits.length >= 6) break;
    }

    for (const band of ACADEMIC_BANDS) {
      for (const sub of band.subjects) {
        if (
          sub.name.toLowerCase().includes(q) ||
          sub.concepts.some((c) => c.toLowerCase().includes(q))
        ) {
          hits.push({
            id: `band-${band.id}-${sub.id}`,
            title: sub.name,
            subtitle: `${band.shortLabel} • Open in Problem Solver`,
            onSelect: () => {
              setSolverSeed({
                level: band.id,
                domain: sub.domain,
                problem: sub.sampleProblem,
                nonce: Date.now(),
              });
              setSearchQuery("");
              navigateTo("solver");
            },
          });
        }
        if (hits.length >= 8) break;
      }
      if (hits.length >= 8) break;
    }

    return hits.slice(0, 8);
  }, [journeysData, searchQuery]);

  // Real Notifications computed from backend state (pending tasks + weak topics)
  const notifications = useMemo(() => {
    if (!journeysData) return [];
    const items: Array<{ id: string; text: string; action: () => void }> = [];

    const pendingTasks = journeysData.studyTasks.filter((t) => !t.completed);
    if (pendingTasks.length > 0) {
      items.push({
        id: "tasks-pending",
        text: `${pendingTasks.length} study task(s) scheduled in your Study Planner today`,
        action: () => navigateTo("planner"),
      });
    }

    for (const j of journeysData.journeys) {
      for (const t of j.topics) {
        const rec = j.mastery[t.id];
        if (rec?.status === "needs_revision" || (rec?.attempts > 0 && rec.lastScore < 70)) {
          items.push({
            id: `weak-${j.id}-${t.id}`,
            text: `Revision suggested: ${t.title} (${rec.lastScore}%)`,
            action: () => {
              setSelectedJourneyId(j.id);
              navigateTo("mastery");
            },
          });
        }
      }
    }

    return items.slice(0, 6);
  }, [journeysData]);

  const activePageTitle =
    EXTRA_PAGE_TITLES[tab] ||
    NAV_ITEMS.find((i) => i.id === tab)?.label ||
    "Dashboard";

  const totalCatalogCourses = useMemo(
    () => ACADEMIC_BANDS.reduce((sum, b) => sum + b.subjects.length, 0),
    []
  );

  return (
    <div
      className="relative flex min-h-[100dvh] w-full max-w-full flex-col overflow-x-hidden transition-colors"
      style={{
        color: "var(--text-primary)",
      }}
    >
      {/* Subtle Illuminated Ambient Light Orbs for Non-Editorial Glass Palettes */}
      {uiPalette !== "editorial-studio" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <div className="absolute -left-28 -top-24 h-[440px] w-[440px] rounded-full bg-[rgba(var(--accent-rgb),0.1)] blur-[110px]" />
          <div className="absolute -right-24 top-1/3 h-[420px] w-[420px] rounded-full bg-[rgba(var(--accent-secondary-rgb),0.12)] blur-[120px]" />
          <div className="absolute left-1/3 -bottom-28 h-[380px] w-[380px] rounded-full bg-[rgba(var(--accent-rgb),0.08)] blur-[110px]" />
        </div>
      )}

      {/* Subtle Illuminated Screen Edge & 4-Corner Optical Lighting */}
      <div aria-hidden="true" className="master-edge-lighting-frame" />
      <GsapScrollChoreographer triggerKey={`${tab}-${loading}`} />

      {/* Mobile Glass Drawer Overlay */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="master-glass-readable relative z-10 flex h-full w-72 flex-col justify-between overflow-y-auto rounded-none border-r border-white/10 p-5">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                <div className="inline-flex items-center gap-1.5 px-1 py-1">
                  <span className="text-xl font-bold leading-none text-[#DF3B26]">*</span>
                  <span className="font-display text-base font-bold tracking-tight">
                    master<span className="font-normal">ai.</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-md p-1.5 hover:bg-black/5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--accent-mint)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search subjects & notes..."
                  aria-label="Mobile curriculum search"
                  className="master-input w-full rounded-lg pl-9 pr-3 py-2 text-xs"
                />
                {searchResults.length > 0 && (
                  <div className="master-card mt-1.5 rounded-lg p-1.5 space-y-1">
                    {searchResults.slice(0, 4).map((hit) => (
                      <button
                        key={hit.id}
                        type="button"
                        onClick={hit.onSelect}
                        className="flex w-full flex-col rounded-md px-2.5 py-1.5 text-left text-xs hover:bg-white/10"
                      >
                        <span className="font-semibold">{hit.title}</span>
                        <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                          {hit.subtitle}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <nav className="space-y-1" aria-label="Mobile Navigation">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTo(item.id)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition ${
                        active
                          ? "border border-[var(--border-strong)] bg-[rgba(var(--accent-rgb),0.14)] text-[var(--accent-mint)]"
                          : "hover:bg-white/5"
                      }`}
                      style={active ? undefined : { color: "var(--text-secondary)" }}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="space-y-2 border-t border-white/10 pt-3">
                <div
                  className="font-mono text-[10px] uppercase tracking-wider"
                  style={{ color: "var(--text-muted)" }}
                >
                  Color Palette
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {UI_PALETTES.map((pal) => {
                    const active = uiPalette === pal.id;
                    return (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => {
                          setUiPalette(pal.id);
                          writeTutorPrefs({ uiPalette: pal.id });
                        }}
                        className={`flex min-h-[40px] items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-medium transition ${
                          active
                            ? "border-[var(--border-strong)] bg-[rgba(var(--accent-rgb),0.14)] text-[var(--accent-mint)]"
                            : "border-white/10 hover:bg-white/5"
                        }`}
                      >
                        <span className="truncate">{pal.name}</span>
                        <span className="flex shrink-0 items-center gap-1">
                          {pal.swatches.map((hex) => (
                            <span
                              key={hex}
                              className="h-2.5 w-2.5 rounded-full border border-white/25"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-4 font-mono text-[10px] space-y-1.5 text-[#75818B]">
              <div className="flex items-center justify-between">
                <span>STATUS</span>
                <span className="text-[#56E2C5]">WAF + 3-AI LIVE</span>
              </div>
              {health && (
                <div className="truncate" title={health.aiMode.label}>
                  {health.aiMode.label}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Template Architectural Top Bar */}
      <header className="master-glass-header sticky top-0 z-30">
        <div className="mx-auto flex h-16 sm:h-20 max-w-[1440px] items-center justify-between gap-1.5 sm:gap-3 px-2 sm:px-6 xl:px-8">
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="shrink-0 rounded-md border border-[var(--border-subtle)] p-1.5 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => navigateTo("dashboard")}
              aria-label={`MASTER AI Home — ${activePageTitle}`}
              className="inline-flex items-center gap-1.5 rounded-lg px-1.5 py-1 sm:px-2 sm:py-1.5 transition hover:opacity-80 shrink-0"
            >
              <span
                aria-hidden="true"
                className="text-xl sm:text-2xl font-bold leading-none text-[#DF3B26]"
              >
                *
              </span>
              <span className="font-display text-sm sm:text-base font-bold tracking-tight">
                master<span className="font-normal">ai.</span>
              </span>
            </button>
          </div>

          {/* Center: Clean Editorial / Studio Navigation */}
          <nav
            className="hidden lg:flex flex-1 min-w-0 items-center justify-center gap-1 xl:gap-1.5 px-1"
            aria-label="Primary Navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`relative shrink-0 rounded-full px-2 xl:px-2.5 py-1 text-[11px] xl:text-xs font-medium transition-all whitespace-nowrap ${
                    active
                      ? "border border-[var(--border-strong)] bg-[rgba(var(--accent-rgb),0.12)] text-[var(--accent-mint)]"
                      : "border border-transparent hover:bg-[rgba(var(--accent-rgb),0.06)] hover:text-[var(--text-primary)]"
                  }`}
                  style={active ? undefined : { color: "var(--text-secondary)" }}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </nav>

          {/* Right: Search, Voice Toggle, Alerts, Profile, Palette, Theme, CTA */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <div className="relative hidden 2xl:block w-44">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--accent-mint)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search subjects..."
                aria-label="Global curriculum search"
                className="master-input w-full rounded-md pl-8 pr-2.5 py-1.5 text-[11px]"
              />
              {searchResults.length > 0 && (
                <div className="master-glass-readable absolute left-0 right-0 mt-1.5 w-64 rounded-lg p-1.5 shadow-2xl z-50">
                  {searchResults.map((hit) => (
                    <button
                      key={hit.id}
                      type="button"
                      onClick={hit.onSelect}
                      className="flex w-full flex-col rounded-md px-3 py-2 text-left text-xs hover:bg-[rgba(var(--accent-rgb),0.12)]"
                    >
                      <span className="font-semibold">{hit.title}</span>
                      <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                        {hit.subtitle}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleGlobalMaleVoice}
              title="Always-On Friendly Mature Male Website Voice"
              className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1.5 font-mono text-[10px] font-medium transition ${
                alwaysOnVoice
                  ? "border-[var(--border-strong)] bg-[rgba(var(--accent-rgb),0.1)] text-[var(--accent-mint)]"
                  : "border-[var(--border-subtle)] bg-transparent text-[var(--text-muted)]"
              }`}
            >
              {alwaysOnVoice ? (
                <Volume2 className="h-3 w-3" />
              ) : (
                <VolumeX className="h-3 w-3" />
              )}
              <span className="hidden 2xl:inline">
                {alwaysOnVoice ? "Voice ON (Male)" : "Voice Muted"}
              </span>
            </button>

            {/* Notifications Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((v) => !v);
                  setProfileMenuOpen(false);
                }}
                aria-label="Learning notifications"
                className="master-card-elevated relative rounded-sm p-1.5"
              >
                <Bell className="h-3.5 w-3.5" />
                {notifications.length > 0 && (
                  <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[var(--accent-mint)]" />
                )}
              </button>
              {notificationsOpen && (
                <div className="master-glass-readable fixed sm:absolute right-3 sm:right-0 top-16 sm:top-auto sm:mt-2 w-[calc(100vw-1.5rem)] max-w-72 rounded-lg p-3 shadow-2xl z-50 space-y-2">
                  <div className="text-xs font-bold">Study Alerts</div>
                  {notifications.length === 0 ? (
                    <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                      All caught up on your study plan and assessments.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={n.action}
                        className="master-card-elevated w-full rounded-md p-2.5 text-left text-[11px] hover:border-[#56E2C5]/50"
                      >
                        {n.text}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Profile & User Access Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((v) => !v);
                  setNotificationsOpen(false);
                }}
                aria-label="Learner access and profile menu"
                className="master-card-elevated inline-flex items-center gap-1.5 rounded-sm px-2 py-1.5 text-[11px] font-medium"
              >
                <User className="h-3.5 w-3.5 text-[var(--accent-mint)]" />
                {authState?.authenticated && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" title="Signed session active" />
                )}
                <span className="hidden 2xl:inline max-w-[90px] truncate">
                  {authState?.user?.name || journeysData?.learnerName || "Learner"}
                </span>
              </button>
              {profileMenuOpen && (
                <div className="master-glass-readable fixed sm:absolute right-3 sm:right-0 top-16 sm:top-auto sm:mt-2 w-[calc(100vw-1.5rem)] max-w-60 rounded-lg p-1.5 shadow-2xl z-50 space-y-0.5">
                  <div className="px-3 py-2 border-b border-white/10">
                    <div className="text-xs font-bold truncate">
                      {authState?.user?.name || journeysData?.learnerName || "Learner"}
                    </div>
                    <div className="font-mono text-[10px] text-[#56E2C5]">
                      {authState?.authenticated
                        ? `SIGNED IN (${authState.user.role.toUpperCase()})`
                        : "OPEN WORKSPACE ACCESS"}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setAccessModalOpen(true);
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs hover:bg-[#56E2C5]/15"
                  >
                    <LogIn className="h-3.5 w-3.5 text-[#56E2C5]" />
                    {authState?.authenticated ? "Switch Learner Account" : "Sign In / Learner Access"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs hover:bg-[#56E2C5]/15"
                  >
                    <Share2 className="h-3.5 w-3.5 text-[#38BDF8]" />
                    {shareCopied ? "Access Link Copied!" : "Copy Access Link"}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo("progress")}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs hover:bg-[#56E2C5]/15"
                  >
                    <BarChart3 className="h-3.5 w-3.5" />
                    My Progress
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo("settings")}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs hover:bg-[#56E2C5]/15"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    Profile &amp; Settings
                  </button>
                  {authState?.authenticated && (
                    <button
                      type="button"
                      onClick={() => void handleUserSignOut()}
                      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs text-rose-300 hover:bg-rose-500/15"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Color Palette Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setPaletteMenuOpen((v) => !v);
                  setNotificationsOpen(false);
                  setProfileMenuOpen(false);
                }}
                aria-label="Switch color palette"
                title="Try different UI color palettes"
                className="master-card-elevated inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 text-[10px] font-semibold"
              >
                <Palette className="h-3.5 w-3.5 text-[var(--accent-mint)]" />
                <span
                  className="hidden md:inline-block h-2 w-2 rounded-full border border-white/30"
                  style={{ backgroundColor: "var(--accent-mint)" }}
                />
              </button>
              {paletteMenuOpen && (
                <div className="master-glass-readable fixed sm:absolute right-3 sm:right-0 top-16 sm:top-auto sm:mt-2 w-[calc(100vw-1.5rem)] max-w-64 rounded-xl p-2 shadow-2xl z-50 space-y-1">
                  <div className="px-2 py-1 text-[11px] font-bold flex items-center justify-between">
                    <span>Color Palette Studio</span>
                    <span className="font-mono text-[9px] uppercase text-[var(--accent-mint)]">
                      {dark ? "Dark" : "Light"}
                    </span>
                  </div>
                  {UI_PALETTES.map((pal) => {
                    const active = uiPalette === pal.id;
                    return (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => {
                          setUiPalette(pal.id);
                          if (pal.id === "editorial-studio") {
                            setDark(false);
                          } else {
                            setDark(true);
                          }
                          writeTutorPrefs({ uiPalette: pal.id });
                          setPaletteMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                          active
                            ? "bg-[rgba(var(--accent-rgb),0.14)] text-[var(--accent-mint)] font-semibold"
                            : "hover:bg-[rgba(var(--accent-rgb),0.06)]"
                        }`}
                      >
                        <span className="truncate">{pal.name}</span>
                        <span className="flex shrink-0 items-center gap-1">
                          {pal.swatches.map((hex) => (
                            <span
                              key={hex}
                              className="h-2.5 w-2.5 rounded-full border border-white/25"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Theme Switcher */}
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle color theme"
              className="master-card-elevated rounded-sm p-1.5"
            >
              {dark ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[#0f766e]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => navigateTo("mastery")}
              className="hidden sm:inline-flex items-center gap-1.5 border-b border-[var(--border-subtle)] pb-0.5 pl-1 text-xs font-medium transition hover:border-[var(--accent-mint)] hover:text-[var(--accent-mint)]"
            >
              <span>Start Learning</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent-mint)]" />
            </button>
          </div>
        </div>
      </header>

      {/* User Access Sign-In / Switch Learner Modal (or Required PIN Gate when PIN-locked) */}
      {(accessModalOpen || (authState?.pinProtected && !authState.authenticated)) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="master-card max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#56E2C5]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  HMAC-SHA256 Signed User Access
                </div>
                <h2 className="mt-1 font-display text-lg font-bold">
                  {authState?.pinProtected && !authState.authenticated
                    ? "Enter Workspace Access PIN"
                    : "Learner Access & Profile"}
                </h2>
              </div>
              {!(authState?.pinProtected && !authState.authenticated) && (
                <button
                  type="button"
                  onClick={() => setAccessModalOpen(false)}
                  aria-label="Close user access modal"
                  className="rounded-lg p-1.5 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                  Your Name
                </label>
                <input
                  type="text"
                  value={authNameInput}
                  onChange={(e) => setAuthNameInput(e.target.value)}
                  placeholder="Enter your name"
                  className="master-input w-full rounded-xl px-3.5 py-2.5 text-base sm:text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={authEmailInput}
                  onChange={(e) => setAuthEmailInput(e.target.value)}
                  placeholder="student@university.edu"
                  className="master-input w-full rounded-xl px-3.5 py-2.5 text-base sm:text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                  Academic Track
                </label>
                <select
                  value={authLevelInput}
                  onChange={(e) => setAuthLevelInput(e.target.value as AcademicLevelId)}
                  className="master-input w-full rounded-xl px-3.5 py-2.5 text-base sm:text-xs"
                >
                  {ACADEMIC_BANDS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title} ({b.shortLabel})
                    </option>
                  ))}
                </select>
              </div>
              {authState?.pinProtected && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-amber-300">
                    Workspace Access PIN Required
                  </label>
                  <input
                    type="password"
                    value={authPinInput}
                    onChange={(e) => setAuthPinInput(e.target.value)}
                    placeholder="Enter workspace PIN"
                    className="master-input w-full rounded-xl px-3.5 py-2.5 text-base sm:text-xs"
                  />
                </div>
              )}
            </div>

            {authError && (
              <p className="text-xs font-medium text-rose-400">{authError}</p>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleUserAccess("login")}
                className="master-btn-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold disabled:opacity-50"
              >
                {authBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <KeyRound className="h-3.5 w-3.5" />}
                Activate Access
              </button>
              {!authState?.pinProtected && (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void handleUserAccess("guest")}
                  className="master-card-elevated rounded-xl px-4 py-2.5 text-xs font-semibold hover:border-[#56E2C5]"
                >
                  Guest Pass
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Workspace Canvas */}
      <main className="relative z-10 mx-auto w-full max-w-[1380px] flex-1 px-3 sm:px-8 pt-4 pb-24 lg:py-6 min-w-0">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-28 gap-3">
              <Loader2 className="h-7 w-7 animate-spin text-[#2563EB]" />
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                Loading MASTER AI workspace &amp; verified curricula...
              </p>
            </div>
          ) : !journeysData ? (
            <div className="master-card mx-auto my-16 max-w-md rounded-2xl p-6 text-center space-y-4">
              <h2 className="font-display text-lg font-bold">Connection Interrupted</h2>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                {loadError || "Unable to reach the workspace API right now."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  void loadAll();
                }}
                className="master-btn-primary rounded-xl px-5 py-2.5 text-xs font-semibold"
              >
                Retry Loading Workspace
              </button>
            </div>
          ) : (
            <div key={tab} className="master-fade-in">
              {tab === "dashboard" && (
                <DashboardView
                  learnerName={journeysData.learnerName}
                  templates={templates}
                  journeys={journeysData.journeys}
                  exams={examsData.exams}
                  examAttempts={examsData.attempts}
                  studyTasks={journeysData.studyTasks}
                  streakDays={journeysData.streakDays}
                  dailyGoalMinutes={journeysData.dailyGoalMinutes}
                  minutesStudiedToday={journeysData.minutesStudiedToday}
                  dark={dark}
                  onStartLearning={(jId) => {
                    if (jId) setSelectedJourneyId(jId);
                    navigateTo("mastery");
                  }}
                  onSelectJourney={(id) => {
                    setSelectedJourneyId(id);
                    navigateTo("mastery");
                  }}
                  onStartTemplate={handleStartTemplate}
                  onCreateCustomJourney={handleCreateCustomJourney}
                  onToggleTask={handleToggleTask}
                  onOpenExams={() => navigateTo("exams")}
                  onOpenTutor={() => navigateTo("tutor")}
                  onOpenLibrary={() => navigateTo("library")}
                  onSolveProblem={(level, domain, problem) => {
                    setSolverSeed({ level, domain, problem, nonce: Date.now() });
                    navigateTo("solver");
                  }}
                  onAskTutor={handleAskTutor}
                />
              )}

              {tab === "solver" && (
                <ProblemSolverView
                  dark={dark}
                  geminiConfigured={Boolean(health?.aiMode.geminiConfigured)}
                  providers={health?.aiMode.providers || []}
                  initialRequest={solverSeed}
                />
              )}

              {tab === "mastery" && (
                <MasteryView
                  journeys={journeysData.journeys}
                  selectedJourneyId={selectedJourneyId}
                  dark={dark}
                  onSelectJourney={setSelectedJourneyId}
                  onCreateJourney={handleCreateCustomJourney}
                  onJourneyUpdated={loadAll}
                  onAskTutor={handleAskTutor}
                />
              )}

              {tab === "exams" && (
                <ExamView
                  journeys={journeysData.journeys}
                  dark={dark}
                  refreshToken={examRefreshToken}
                  onJumpToMastery={handleJumpToMastery}
                />
              )}

              {tab === "my-learning" && (
                <MyLearningView
                  journeys={journeysData.journeys}
                  templates={templates}
                  onSelectJourney={(id) => {
                    setSelectedJourneyId(id);
                    navigateTo("mastery");
                  }}
                  onStartTemplate={handleStartTemplate}
                  onOpenSolver={() => navigateTo("solver")}
                />
              )}

              {tab === "tutor" && (
                <TutorView
                  journeys={journeysData.journeys}
                  selectedJourneyId={selectedJourneyId}
                  initialTopicId={tutorTopicId}
                  geminiConfigured={Boolean(health?.aiMode.geminiConfigured)}
                  geminiModel={health?.aiMode.model}
                  providers={health?.aiMode.providers || []}
                  dark={dark}
                  onOpenSettings={() => navigateTo("settings")}
                />
              )}

              {tab === "assessments" && (
                <AssessmentsView
                  journeys={journeysData.journeys}
                  onJourneyUpdated={loadAll}
                  onOpenMastery={(id) => {
                    setSelectedJourneyId(id);
                    navigateTo("mastery");
                  }}
                />
              )}

              {tab === "planner" && (
                <StudyPlannerView
                  studyTasks={journeysData.studyTasks}
                  dailyGoalMinutes={journeysData.dailyGoalMinutes}
                  minutesStudiedToday={journeysData.minutesStudiedToday}
                  journeys={journeysData.journeys}
                  onToggleTask={handleToggleTask}
                  onOpenTopicInMastery={(id) => {
                    setSelectedJourneyId(id);
                    navigateTo("mastery");
                  }}
                />
              )}

              {tab === "revision" && (
                <RevisionView journeys={journeysData.journeys} dark={dark} />
              )}

              {tab === "progress" && (
                <MyProgressView
                  journeys={journeysData.journeys}
                  examAttempts={examsData.attempts}
                  streakDays={journeysData.streakDays}
                />
              )}

              {tab === "library" && (
                <MyLibraryView
                  onStartTemplate={handleStartTemplate}
                  onStartAcademicCourse={handleStartAcademicCourse}
                  onCreateCustomJourney={handleCreateCustomJourney}
                  onSolveProblem={(level, domain, problem) => {
                    setSolverSeed({ level, domain, problem, nonce: Date.now() });
                    navigateTo("solver");
                  }}
                  onOpenTutor={() => navigateTo("tutor")}
                />
              )}

              {tab === "about" && (
                <AboutTeamView
                  totalCoursesCount={totalCatalogCourses}
                  onOpenLibrary={() => navigateTo("library")}
                  onOpenTutor={() => navigateTo("tutor")}
                />
              )}

              {tab === "settings" && (
                <ProfileSettingsView
                  learnerName={journeysData.learnerName}
                  dailyGoalMinutes={journeysData.dailyGoalMinutes}
                  dark={dark}
                  geminiConfigured={Boolean(health?.aiMode.geminiConfigured)}
                  geminiModel={health?.aiMode.model}
                  providers={health?.aiMode.providers || []}
                  pinProtected={Boolean(authState?.pinProtected)}
                  onToggleTheme={() => setDark((d) => !d)}
                  onProfileSaved={loadAll}
                  onOpenUserAccess={() => setAccessModalOpen(true)}
                />
              )}
            </div>
          )}
        </main>

      {/* Editorial Studio Footer matching reference template */}
      <footer className="relative z-10 border-t border-[var(--border-subtle)] pb-24 lg:pb-10">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 pt-10 space-y-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <button
              type="button"
              onClick={() => navigateTo("dashboard")}
              className="inline-flex items-center gap-2 text-left"
            >
              <span className="text-2xl font-bold leading-none text-[#DF3B26]">*</span>
              <span className="font-display text-lg font-bold tracking-tight">
                master<span className="font-normal">ai.</span>
              </span>
            </button>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              More human potential.
              <br />
              Less passive studying.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
              <button type="button" onClick={() => navigateTo("mastery")} className="hover:text-[var(--accent-mint)]">
                Capabilities
              </button>
              <button type="button" onClick={() => navigateTo("library")} className="hover:text-[var(--accent-mint)]">
                Courses (UG/PG/PhD)
              </button>
              <button type="button" onClick={() => navigateTo("tutor")} className="inline-flex items-center gap-1 hover:text-[var(--accent-mint)]">
                AI Tutor <ArrowUpRight className="h-3 w-3" />
              </button>
              <button type="button" onClick={() => navigateTo("about")} className="inline-flex items-center gap-1 hover:text-[var(--accent-mint)]">
                Team <ArrowUpRight className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div
            className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5 font-mono text-[10px] uppercase tracking-[0.16em]"
            style={{ color: "var(--text-muted)" }}
          >
            <span>© 2026 MASTER AI. ALL RIGHTS RESERVED.</span>
            <span>THOUGHTFULLY BUILT. ENDLESSLY CURIOUS.</span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="hover:text-[var(--accent-mint)]"
            >
              BACK TO TOP ↑
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Dock Navigation for Ergonomic Phone Access */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="mobile-bottom-dock master-glass-header fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[var(--border-subtle)] px-2 pt-2 lg:hidden"
      >
        {(
          [
            { id: "dashboard", label: "Home", icon: LayoutDashboard },
            { id: "tutor", label: "AI Tutor", icon: Bot },
            { id: "mastery", label: "Mastery", icon: Target },
            { id: "exams", label: "Exams", icon: GraduationCap },
            { id: "library", label: "Courses", icon: Library },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className={`flex min-h-[44px] min-w-[54px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[10px] font-medium transition ${
                active
                  ? "bg-[rgba(var(--accent-rgb),0.16)] text-[var(--accent-mint)]"
                  : "text-[#9AA6B2] hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
