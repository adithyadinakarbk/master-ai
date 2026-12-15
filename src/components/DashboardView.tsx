"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Atom,
  BookOpen,
  BookText,
  Calculator,
  CalendarClock,
  CheckCircle2,
  Circle,
  Cog,
  Compass,
  Cpu,
  FlaskConical,
  GraduationCap,
  Languages,
  Leaf,
  Lightbulb,
  Plus,
  Sparkles,
} from "lucide-react";
import { ACADEMIC_BANDS, getAcademicBand } from "@/lib/academicLadder";
import { CyberneticPortraitStage } from "./CyberneticPortraitStage";
import type {
  AcademicLevelId,
  ExamProfile,
  LearningJourney,
  MockExamAttempt,
  StudyTask,
  SubjectIconName,
  SubjectKey,
  TopicNode,
} from "@/lib/types";

export interface TemplateSummary {
  key: SubjectKey;
  title: string;
  subtitle: string;
  badge: string;
  accentColor: string;
  iconName: SubjectIconName;
  defaultGoal: string;
  topicCount: number;
  chapterCount: number;
}

export interface ExamGoalSummary extends ExamProfile {
  readiness: {
    sharedMasteredTopicIds: string[];
    unmasteredTopicIds: string[];
    readinessPercentage: number;
  };
}

interface DashboardViewProps {
  learnerName: string;
  templates: TemplateSummary[];
  journeys: LearningJourney[];
  exams: ExamGoalSummary[];
  examAttempts: MockExamAttempt[];
  studyTasks: StudyTask[];
  streakDays: number;
  dailyGoalMinutes: number;
  minutesStudiedToday: number;
  dark: boolean;
  onStartLearning: (journeyId?: string) => void;
  onSelectJourney: (journeyId: string) => void;
  onStartTemplate: (templateKey: SubjectKey) => Promise<void>;
  onCreateCustomJourney: (
    subject: string,
    level: "beginner" | "intermediate" | "advanced",
    goal: string
  ) => Promise<void>;
  onToggleTask: (taskId: string) => Promise<void>;
  onOpenExams: () => void;
  onOpenTutor?: () => void;
  onSolveProblem: (level: AcademicLevelId, domain: string, problem: string) => void;
  onAskTutor: (topic: TopicNode) => void;
}

function TemplateIcon({
  name,
  className,
}: {
  name: TemplateSummary["iconName"];
  className?: string;
}) {
  switch (name) {
    case "Calculator":
      return <Calculator className={className} />;
    case "Atom":
      return <Atom className={className} />;
    case "FlaskConical":
      return <FlaskConical className={className} />;
    case "Cpu":
      return <Cpu className={className} />;
    case "Compass":
      return <Compass className={className} />;
    case "Cog":
      return <Cog className={className} />;
    case "Leaf":
      return <Leaf className={className} />;
    case "Lightbulb":
      return <Lightbulb className={className} />;
    case "BookText":
      return <BookText className={className} />;
    case "Languages":
      return <Languages className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

export function DashboardView({
  learnerName,
  templates,
  journeys,
  exams,
  examAttempts,
  studyTasks,
  streakDays,
  dailyGoalMinutes,
  minutesStudiedToday,
  dark,
  onStartLearning,
  onSelectJourney,
  onStartTemplate,
  onCreateCustomJourney,
  onToggleTask,
  onOpenExams,
  onOpenTutor,
  onSolveProblem,
  onAskTutor,
}: DashboardViewProps) {
  const [selectedBandId, setSelectedBandId] = useState<AcademicLevelId>("class-6");
  const [launchingLadderId, setLaunchingLadderId] = useState<string | null>(null);
  const [customSubject, setCustomSubject] = useState("");
  const [customLevel, setCustomLevel] = useState<
    "beginner" | "intermediate" | "advanced"
  >("beginner");
  const [customGoal, setCustomGoal] = useState("");
  const [creating, setCreating] = useState(false);

  // Real metrics derived strictly from backend store
  const totalTopics = journeys.reduce((acc, j) => acc + j.topics.length, 0);
  const masteredTopics = journeys.reduce(
    (acc, j) =>
      acc + Object.values(j.mastery).filter((m) => m.status === "mastered").length,
    0
  );
  const overallProgressPct =
    totalTopics > 0 ? Math.round((masteredTopics / totalTopics) * 100) : 0;
  const goalPct = Math.min(
    100,
    Math.round((minutesStudiedToday / Math.max(1, dailyGoalMinutes)) * 100)
  );

  // 1. Continue Learning target
  const continueJourney = journeys[0];
  const continueTopicId = continueJourney
    ? continueJourney.recommendedOrder.find(
        (id) => continueJourney.mastery[id]?.status !== "mastered"
      ) || continueJourney.recommendedOrder[0]
    : undefined;
  const continueTopic = continueJourney?.topics.find(
    (t) => t.id === continueTopicId
  );

  // 6. Weak Topics derived from real verified assessments
  const weakTopics = journeys.flatMap((j) =>
    j.topics
      .filter((t) => {
        const rec = j.mastery[t.id];
        return (
          rec?.status === "needs_revision" ||
          (rec?.attempts > 0 && rec.lastScore < 70)
        );
      })
      .map((t) => ({
        journeyId: j.id,
        subject: j.subject,
        topic: t,
        score: j.mastery[t.id]?.lastScore ?? 0,
      }))
  );

  // 7. Recommended next lessons across journeys in topological order
  const recommendedLessons = journeys
    .map((j) => {
      const nextId = j.recommendedOrder.find(
        (id) => j.mastery[id]?.status !== "mastered"
      );
      const t = j.topics.find((item) => item.id === nextId);
      return t ? { journey: j, topic: t } : null;
    })
    .filter((item): item is { journey: LearningJourney; topic: TopicNode } =>
      Boolean(item)
    )
    .slice(0, 4);

  // 8. Recent assessments (topic assessments with attempts > 0 + mock exam attempts)
  const topicAssessments = journeys
    .flatMap((j) =>
      j.topics
        .filter((t) => (j.mastery[t.id]?.attempts ?? 0) > 0)
        .map((t) => ({
          id: `${j.id}-${t.id}`,
          title: t.title,
          subtitle: j.subject,
          score: j.mastery[t.id].lastScore,
          status: j.mastery[t.id].status,
          at: j.mastery[t.id].lastReviewedAt,
        }))
    )
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 4);

  const pendingTasks = studyTasks.filter((t) => !t.completed);

  async function handleCustomSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customSubject.trim()) return;
    setCreating(true);
    try {
      await onCreateCustomJourney(
        customSubject.trim(),
        customLevel,
        customGoal.trim()
      );
      setCustomSubject("");
      setCustomGoal("");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="min-w-0 max-w-full space-y-10">
      {/* Unified Crystal-Glass Hero: Centered Copy + Seamlessly Blended High-Contrast Portrait */}
      <section className="master-card relative mx-auto max-w-[1260px] overflow-hidden rounded-3xl px-5 py-7 sm:px-10 sm:py-9 lg:px-12 lg:py-10">
        {/* Soft Crystal Inner Ambient Aura Behind Portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(var(--accent-rgb), 0.16) 0%, rgba(var(--accent-secondary-rgb), 0.1) 45%, transparent 72%)",
          }}
        />

        {/* Top Aligned Stage: Left Copy + Actions | Right Blended Bright Portrait */}
        <div className="relative z-10 grid items-center gap-6 md:grid-cols-[1.06fr_0.94fr] lg:gap-10">
          <div className="min-w-0 flex flex-col items-center text-center md:items-start md:text-left mx-auto md:mx-0 max-w-xl">
            <div data-gsap="hero-stagger" className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[rgba(var(--accent-rgb),0.1)] px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--accent-mint)]">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent-mint)] animate-pulse"
              />
              Welcome back, {learnerName} • 3-AI Mature Male Voice Live
            </div>

            <h1 data-gsap="hero-stagger" className="hero-headline mt-5">
              Learn anything.
              <br />
              <span className="hero-headline__italic">Master</span> everything.
            </h1>

            <p
              data-gsap="hero-stagger"
              className="mt-5 max-w-[44ch] text-sm sm:text-[15px] leading-[1.75]"
              style={{ color: "var(--text-secondary)" }}
            >
              Intelligent STEM &amp; AI mastery platform where adaptive roadmaps,
              friendly mature male voice tutoring, and timed exam prep converge
              across Class 6 through Ph.D.
            </p>

            <div data-gsap="hero-stagger" className="mt-7 flex flex-wrap items-center justify-center md:justify-start gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => onStartLearning(continueJourney?.id)}
                className="master-btn-primary inline-flex items-center gap-2.5 rounded-xl px-5 py-3 text-xs uppercase tracking-wider"
              >
                <span>Start Learning</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onOpenTutor?.()}
                className="master-card-elevated inline-flex items-center gap-1.5 rounded-xl px-4 py-3 text-xs font-medium tracking-wide transition hover:border-[var(--border-strong)] hover:text-[var(--accent-mint)]"
                style={{ color: "var(--text-primary)" }}
              >
                <span>Open AI Tutor</span>
                <ArrowDown className="h-3.5 w-3.5 text-[var(--accent-mint)]" />
              </button>

              <button
                type="button"
                onClick={() =>
                  onSolveProblem("btech", "Mathematics", "Solve 2x^2 - 7x + 3 = 0")
                }
                className="master-card-elevated inline-flex items-center gap-2 rounded-xl px-3.5 py-3 font-mono text-[11px] uppercase tracking-wider transition hover:border-[var(--border-strong)] hover:text-[var(--accent-mint)]"
              >
                <Calculator className="h-3.5 w-3.5 text-[var(--accent-mint)]" />
                <span>Problem Solver</span>
              </button>
            </div>
          </div>

          <div data-gsap="parallax-portrait" className="mx-auto w-full max-w-[480px]">
            <CyberneticPortraitStage
              showCoreBar={false}
              onActivateTutor={() => onOpenTutor?.()}
            />
          </div>
        </div>

        {/* Bottom Evenly Aligned Telemetry Strip + MASTER AI CORE Row */}
        <div className="relative z-10 mt-6 grid items-stretch gap-4 border-t border-white/12 pt-5 md:grid-cols-[1.06fr_0.94fr] lg:gap-10">
          {/* Left Aligned Crystal Telemetry Card */}
          <dl className="master-card-elevated grid grid-cols-3 items-center gap-2 sm:gap-5 rounded-xl px-3 py-3.5 sm:px-5">
            <div className="flex flex-col gap-0.5">
              <dt className="font-mono text-xl sm:text-2xl font-semibold tracking-tight">
                {String(templates.length).padStart(2, "0")}+
              </dt>
              <dd className="font-mono text-[9px] uppercase tracking-[0.14em] leading-snug text-[#89949E]">
                Pre-set STEM &amp;
                <br />
                AI Tracks
              </dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="font-mono text-xl sm:text-2xl font-semibold tracking-tight text-[#56E2C5]">
                {overallProgressPct}%
              </dt>
              <dd className="font-mono text-[9px] uppercase tracking-[0.14em] leading-snug text-[#89949E]">
                Mastery
                <br />
                {masteredTopics}/{totalTopics} Verified
              </dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="font-mono text-xl sm:text-2xl font-semibold tracking-tight">
                {streakDays}d
              </dt>
              <dd className="font-mono text-[9px] uppercase tracking-[0.14em] leading-snug text-[#89949E]">
                Goal {goalPct}%
                <br />
                {minutesStudiedToday}/{dailyGoalMinutes}m Daily
              </dd>
            </div>
          </dl>

          {/* Right Aligned Crystal MASTER AI CORE Bar */}
          <button
            type="button"
            onClick={() => onOpenTutor?.()}
            className="master-card-elevated flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 border-l-2 border-l-[#56E2C5] px-4 py-3.5 sm:px-5 text-left transition hover:border-[#56E2C5]/60"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[#56E2C5] shadow-[0_0_8px_rgba(86,226,197,0.8)] animate-pulse"
              />
              <div className="min-w-0">
                <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#56E2C5]">
                  MASTER AI CORE
                </div>
                <div className="truncate text-xs sm:text-sm font-semibold">
                  3-AI • Mature Male Voice
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.15em] text-[#89949E]">
              <span>CLASS 6 → PH.D</span>
              <span className="h-3 w-px bg-white/15" aria-hidden="true" />
              <span className="text-[#A3E635]">WAF // ACTIVE</span>
            </div>
          </button>
        </div>
      </section>

      {/* Infinite Animated Motion Capabilities Ticker */}
      <div className="master-ticker-wrap" aria-label="Platform capabilities">
        <div className="master-ticker-track">
          <span>
            Adaptive AI Mastery &nbsp;✦&nbsp; Friendly Mature Male Voice Tutor &nbsp;✦&nbsp;
            {templates.length} STEM &amp; AI Pre-Templates &nbsp;✦&nbsp; Class 6 to Ph.D
            Curriculum &nbsp;✦&nbsp; 3-AI Verification Consensus &nbsp;✦&nbsp; Zero-Trust
            WAF Security &nbsp;✦&nbsp;
          </span>
          <span aria-hidden="true">
            Adaptive AI Mastery &nbsp;✦&nbsp; Friendly Mature Male Voice Tutor &nbsp;✦&nbsp;
            {templates.length} STEM &amp; AI Pre-Templates &nbsp;✦&nbsp; Class 6 to Ph.D
            Curriculum &nbsp;✦&nbsp; 3-AI Verification Consensus &nbsp;✦&nbsp; Zero-Trust
            WAF Security &nbsp;✦&nbsp;
          </span>
        </div>
      </div>

      {/* 01 // Workspace Snapshot */}
      <section data-gsap="reveal" className="space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#56E2C5]">
            01 // Learning Telemetry &amp; Resume
          </div>
          <span className="font-mono text-[10px] text-[#75828E]">
            Live Backend State
          </span>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {/* Card 1: Continue Learning */}
          <div className="master-card rounded-2xl p-5 flex flex-col justify-between space-y-3">
            <div>
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#56E2C5]">
                Continue Learning
              </div>
              {continueJourney && continueTopic ? (
                <>
                  <h2 className="mt-1.5 text-sm font-bold">{continueTopic.title}</h2>
                  <p className="mt-1 line-clamp-2 text-xs" style={{ color: "var(--text-secondary)" }}>
                    {continueJourney.subject} • {continueTopic.summary}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-xs" style={{ color: "var(--text-secondary)" }}>
                  Pick any pre-template below to start your mastery roadmap.
                </p>
              )}
            </div>
            {continueJourney && continueTopic && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onSelectJourney(continueJourney.id)}
                  className="master-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
                >
                  Resume <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onAskTutor(continueTopic)}
                  className="master-card-elevated rounded-lg px-3 py-1.5 text-xs font-semibold hover:border-[#56E2C5]/60"
                >
                  Ask AI Tutor
                </button>
              </div>
            )}
          </div>

          {/* Card 2: Exam Readiness Snapshot */}
          <section className="master-card rounded-2xl p-5 flex flex-col justify-between space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 text-[#56E2C5]">
                <GraduationCap className="h-4 w-4" />
                Exam Readiness ({exams.length})
              </h2>
              <button
                type="button"
                onClick={onOpenExams}
                className="text-xs font-semibold text-[#56E2C5] hover:underline"
              >
                Exam Prep →
              </button>
            </div>
          <div className="space-y-1.5">
            {exams.slice(0, 2).map((ex) => (
              <div
                key={ex.id}
                className="master-card-elevated rounded-xl px-3 py-2 text-xs flex items-center justify-between gap-2"
              >
                <span className="font-medium truncate">{ex.title}</span>
                <span className="text-[#A3E635] font-bold shrink-0">
                  {ex.readiness.readinessPercentage}%
                </span>
              </div>
            ))}
          </div>
          <div className="text-[11px] flex items-center justify-between pt-0.5" style={{ color: "var(--text-muted)" }}>
            <span>Weak topics: {weakTopics.length}</span>
            <span>Assessments: {examAttempts.length + topicAssessments.length}</span>
          </div>
          </section>

          {/* Card 3: Quick Study Tasks & Recommended Lesson */}
          <section className="master-card rounded-2xl p-5 space-y-2.5">
            <h2 className="font-mono text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 text-[#A3E635]">
              <CalendarClock className="h-4 w-4" />
              Today&apos;s Focus ({pendingTasks.length} pending)
            </h2>
            <div className="space-y-1.5">
              {studyTasks.slice(0, 2).map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => void onToggleTask(task.id)}
                  className="master-card-elevated flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs hover:border-[#56E2C5]/60"
                >
                  {task.completed ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#A3E635]" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--text-muted)" }} />
                  )}
                  <span className={`truncate flex-1 ${task.completed ? "line-through opacity-60" : ""}`}>
                    {task.title}
                  </span>
                </button>
              ))}
              {studyTasks.length === 0 && recommendedLessons[0] && (
                <button
                  type="button"
                  onClick={() => onSelectJourney(recommendedLessons[0].journey.id)}
                  className="master-card-elevated w-full rounded-xl px-3 py-2 text-left text-xs hover:border-[#56E2C5]/60"
                >
                  Next: <strong>{recommendedLessons[0].topic.title}</strong>
                </button>
              )}
            </div>
          </section>
        </div>
      </section>

      {/* 02 // Pre-Set Subject Templates */}
      <section data-gsap="reveal" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#56E2C5]">
              02 // Pre-Set Subject Templates ({templates.length})
            </div>
            <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
              Mathematics, Physics, Chemistry, Computer Science, AI &amp; ML, Cybersecurity, and B.Tech Tracks.
            </p>
          </div>
        </div>

        <div data-gsap="stagger-grid" className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {templates.map((tpl) => {
            const existingJourney = journeys.find((j) => j.templateKey === tpl.key);
            const mastered = existingJourney
              ? Object.values(existingJourney.mastery).filter(
                  (m) => m.status === "mastered"
                ).length
              : 0;

            return (
              <div
                key={tpl.key}
                data-gsap="stagger-item"
                className="master-card flex flex-col justify-between rounded-2xl p-4 transition"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="rounded-lg border border-[#56E2C5]/30 bg-[#56E2C5]/10 p-2 text-[#56E2C5]">
                      <TemplateIcon name={tpl.iconName} className="h-4 w-4" />
                    </div>
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] font-medium">
                      {tpl.badge}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">{tpl.title}</h3>
                    <p className="mt-1 line-clamp-2 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                      {tpl.subtitle}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {existingJourney && (
                    <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {mastered}/{existingJourney.topics.length} mastered
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      existingJourney
                        ? onSelectJourney(existingJourney.id)
                        : void onStartTemplate(tpl.key)
                    }
                    className="master-btn-primary w-full rounded-lg py-1.5 text-xs font-semibold"
                  >
                    {existingJourney ? "Open Roadmap" : "Start Track"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 03 // Complete Academic Ladder: Class 6 Standard → B.Tech → M.Tech → Ph.D */}
      <section data-gsap="reveal" className="master-card rounded-2xl p-5 md:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#56E2C5]">
              03 // Complete Curriculum Ladder
            </div>
            <h2 className="mt-1 text-base font-bold flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-[#56E2C5]" />
              Class 6 Standard → B.Tech → M.Tech → Ph.D
            </h2>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Explore school foundations through doctoral research and launch roadmaps or step-by-step problem solving.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onSolveProblem(
                selectedBandId,
                "Mathematics",
                getAcademicBand(selectedBandId).subjects[0]?.sampleProblem || ""
              )
            }
            className="master-card-elevated rounded-lg border border-[#56E2C5]/40 px-3.5 py-2 text-xs font-semibold text-[#56E2C5] hover:border-[#56E2C5]"
          >
            Open Problem Solver →
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {ACADEMIC_BANDS.map((band) => {
            const active = band.id === selectedBandId;
            return (
              <button
                key={band.id}
                type="button"
                onClick={() => setSelectedBandId(band.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-[#56E2C5] bg-[#56E2C5] text-[#07100F]"
                    : dark
                    ? "border-white/15 bg-white/[0.04] text-slate-300 hover:border-[#56E2C5]/60"
                    : "border-slate-300 bg-white/70 text-slate-800 hover:border-[#0f766e]"
                }`}
              >
                {band.shortLabel}
              </button>
            );
          })}
        </div>

        {(() => {
          const activeBand = getAcademicBand(selectedBandId);
          return (
            <div className="grid gap-3 md:grid-cols-2">
              {activeBand.subjects.map((sub) => (
                <div
                  key={sub.id}
                  className="master-card-elevated flex flex-col justify-between rounded-xl p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold">{sub.name}</h3>
                      <span className="rounded bg-[#2563EB]/15 px-2 py-0.5 text-[10px] font-semibold text-[#38BDF8]">
                        {sub.domain}
                      </span>
                    </div>
                    <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                      {sub.goal}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {sub.concepts.map((concept) => (
                        <span
                          key={concept}
                          className="rounded-md border border-white/10 px-2 py-0.5 text-[10px]"
                        >
                          {concept}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={launchingLadderId === sub.id}
                      onClick={async () => {
                        setLaunchingLadderId(sub.id);
                        try {
                          if (sub.linkedTemplateKey) {
                            await onStartTemplate(sub.linkedTemplateKey);
                          } else {
                            await onCreateCustomJourney(
                              sub.name,
                              sub.recommendedLevel,
                              sub.goal
                            );
                          }
                        } finally {
                          setLaunchingLadderId(null);
                        }
                      }}
                      className="master-btn-primary rounded-lg px-3 py-1.5 text-[11px] font-semibold disabled:opacity-50"
                    >
                      {launchingLadderId === sub.id ? "Building..." : "Start Mastery Roadmap"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSolveProblem(activeBand.id, sub.domain, sub.sampleProblem)
                      }
                      className="rounded-lg border border-white/15 px-3 py-1.5 text-[11px] font-semibold hover:border-[#2563EB]"
                    >
                      Solve Problem
                    </button>
                  </div>
                </div>
              ))}
            </div>
          );
        })()}
      </section>

      {/* 04 // Active Learning Journeys + Custom Creator */}
      <section data-gsap="reveal" className="master-card rounded-2xl p-5 md:p-6 space-y-5">
        <div className="border-b border-white/10 pb-2.5">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#56E2C5]">
            04 // Active Roadmaps &amp; Custom Builder
          </div>
          <h2 className="mt-1 text-base font-bold flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#56E2C5]" />
            Active Learning Journeys ({journeys.length})
          </h2>
        </div>

        <div data-gsap="stagger-grid" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {journeys.map((j) => {
            const mastered = Object.values(j.mastery).filter(
              (m) => m.status === "mastered"
            ).length;
            return (
              <button
                key={j.id}
                type="button"
                data-gsap="stagger-item"
                onClick={() => onSelectJourney(j.id)}
                className="master-card-elevated flex flex-col items-start rounded-xl p-4 text-left transition hover:border-[#56E2C5]/60"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-sm font-bold">{j.subject}</span>
                  <span className="rounded border border-[#56E2C5]/30 bg-[#56E2C5]/10 px-2 py-0.5 font-mono text-[10px] font-semibold capitalize text-[#56E2C5]">
                    {j.learnerLevel}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs" style={{ color: "var(--text-secondary)" }}>
                  {j.goal}
                </p>
                <div className="mt-3 text-xs font-medium text-[#A3E635]">
                  {mastered}/{j.topics.length} mastered
                </div>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleCustomSubmit} className="master-card-elevated rounded-xl p-4 space-y-3">
          <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 text-[#56E2C5]">
            <Plus className="h-3.5 w-3.5" />
            Create Custom Subject Journey
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              placeholder="Subject (e.g. Quantum Mechanics)"
              value={customSubject}
              onChange={(e) => setCustomSubject(e.target.value)}
              className="master-input rounded-lg px-3 py-2 text-xs"
              required
            />
            <select
              value={customLevel}
              onChange={(e) =>
                setCustomLevel(
                  e.target.value as "beginner" | "intermediate" | "advanced"
                )
              }
              aria-label="Learner level"
              className="master-input rounded-lg px-3 py-2 text-xs"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            <button
              type="submit"
              disabled={creating}
              className="master-btn-primary rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-50"
            >
              {creating ? "Building Roadmap..." : "Generate Roadmap"}
            </button>
          </div>
          <input
            type="text"
            placeholder="Optional learning goal..."
            value={customGoal}
            onChange={(e) => setCustomGoal(e.target.value)}
            className="master-input w-full rounded-lg px-3 py-2 text-xs"
          />
        </form>
      </section>
    </div>
  );
}
