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
  Check,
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
  MessageSquare,
  Minus,
  Plus,
  Scan,
  Search,
  Sparkles,
  Workflow,
} from "lucide-react";
import { ACADEMIC_BANDS, getAcademicBand } from "@/lib/academicLadder";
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
  onOpenLibrary?: () => void;
  onSolveProblem: (level: AcademicLevelId, domain: string, problem: string) => void;
  onAskTutor: (topic: TopicNode) => void;
}

const POSSIBILITY_TABS = [
  {
    id: "notes",
    label: "Your knowledge, connected",
    headline: "The answer is already in your syllabus.",
    description:
      "Make scattered Google Drive lecture notes, Gemini free-tier study guides, and formulas accessible through one grounded AI Tutor.",
    cta: "Explore Drive & Gemini Notes",
    query: "Derive the moment of inertia formula from PYB101A physics notes",
    cardKicker: "KNOWLEDGE ASSISTANT",
    cardTitle: "A clear path, from first concept to verified mastery.",
    bullets: [
      "Grounds steps directly in 9 Drive folders + Gemini Free-Tier guides",
      "Computes exact fractions, integrals, matrices, and CIDR subnets",
      "Speaks explanations clearly with hands-free voice control",
    ],
    sourceLabel: "Synced Drive + Gemini KB",
  },
  {
    id: "drills",
    label: "Busywork, handled",
    headline: "Practice targeted questions, not generic filler.",
    description:
      "Turn passive reading into 108+ diagnostic MCQs per topic spanning Foundation, Application, Synthesis, and Challenge difficulty.",
    cta: "Launch Timed Exam Prep",
    query: "Generate 5 challenge MCQs on Scaled Dot-Product Attention & LoRA",
    cardKicker: "ADAPTIVE ASSESSMENT",
    cardTitle: "Independent problem solving across 4 rigor levels.",
    bullets: [
      "108+ topic-specific questions across AI/ML, English, Cyber & STEM",
      "Explains misconceptions cleanly instead of just grading right/wrong",
      "Syncs mastery status directly into Exam Readiness analytics",
    ],
    sourceLabel: "Tiered Question Bank",
  },
  {
    id: "ladder",
    label: "Class 6 through Ph.D mastery",
    headline: "One platform across every academic stage.",
    description:
      "Move seamlessly from middle-school arithmetic to B.Tech engineering, M.Tech generative AI, and Ph.D causal inference.",
    cta: "Browse All 28 Degree Tracks",
    query: "Open B.Tech ECE signals, Z-Transform & Routh-Hurwitz stability roadmap",
    cardKicker: "DEGREE ARCHITECTURE",
    cardTitle: "Structured prerequisites without blind gaps.",
    bullets: [
      "Topologically ordered roadmaps keep prerequisites verified first",
      "Step-by-step solver handles calculus, circuits, physics, and logic",
      "Zero-Trust firewall + Passkey Vault protect workspace keys locally",
    ],
    sourceLabel: "Class 6 -> Ph.D Ladder",
  },
] as const;

const FAQ_ITEMS = [
  {
    q: "How does MASTER AI ground answers accurately in my syllabus and notes?",
    a: "Every query is checked against our deterministic math/logic solver and our indexed knowledge base of your Google Drive folders (PYB101A, CYB102A, MTF101B, CSF106B, 19TSH120A) and Free-Tier Google Gemini subject guides before reaching Groq, Gemini, or ChatGPT.",
  },
  {
    q: "Do I get 100+ questions per concept across AI/ML, English, Cybersecurity, and core STEM?",
    a: "Yes. Every core topic across Mathematics, Physics, Chemistry, CS, AI & Machine Learning, Professional English, Cybersecurity & Networks, and all Class 6 through Ph.D tracks generates 108+ MCQs spanning Foundation, Application, Synthesis, and Challenge tiers.",
  },
  {
    q: "How do you approach data security and API privacy?",
    a: "Provider keys remain strictly server-side or inside your salted scrypt-protected Passkey Vault. Requests pass through Zero-Trust input inspection, prototype-pollution filtering, sliding-window rate limits, CSP, and X-Frame-Options: DENY headers.",
  },
];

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
  onStartLearning,
  onSelectJourney,
  onStartTemplate,
  onCreateCustomJourney,
  onToggleTask,
  onOpenExams,
  onOpenTutor,
  onOpenLibrary,
  onSolveProblem,
  onAskTutor,
}: DashboardViewProps) {
  const [selectedBandId, setSelectedBandId] = useState<AcademicLevelId>("class-6");
  const [launchingLadderId, setLaunchingLadderId] = useState<string | null>(null);
  const [possibilityIndex, setPossibilityIndex] = useState(0);
  const [assistantPrompt, setAssistantPrompt] = useState("");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [nextChapterTopic, setNextChapterTopic] = useState("");
  const [nextChapterLevel, setNextChapterLevel] = useState<AcademicLevelId>("btech");
  const [nextChapterGoal, setNextChapterGoal] = useState("");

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

  const continueJourney = journeys[0];
  const continueTopicId = continueJourney
    ? continueJourney.recommendedOrder.find(
        (id) => continueJourney.mastery[id]?.status !== "mastered"
      ) || continueJourney.recommendedOrder[0]
    : undefined;
  const continueTopic = continueJourney?.topics.find((t) => t.id === continueTopicId);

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

  const topicAssessmentsCount = journeys.reduce(
    (acc, j) =>
      acc + j.topics.filter((t) => (j.mastery[t.id]?.attempts ?? 0) > 0).length,
    0
  );

  const pendingTasks = studyTasks.filter((t) => !t.completed);
  const activePossibility = POSSIBILITY_TABS[possibilityIndex] || POSSIBILITY_TABS[0];

  function handleNextChapterSubmit(e: React.FormEvent) {
    e.preventDefault();
    const problemText =
      nextChapterGoal.trim() ||
      nextChapterTopic.trim() ||
      "Explain scaled dot-product attention with a concrete numerical example";
    onSolveProblem(nextChapterLevel, nextChapterTopic.trim() || "General STEM", problemText);
  }

  return (
    <div className="min-w-0 max-w-full space-y-14 sm:space-y-16">
      {/* ===================================================================== */}
      {/* HERO SECTION — Editorial Studio Headline + Infinity Artwork Showcase  */}
      {/* ===================================================================== */}
      <section className="mx-auto max-w-[1280px] space-y-6 pt-2">
        <div
          className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.18em]"
          style={{ color: "var(--text-muted)" }}
        >
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#DF3B26]" />
            Human Ambition. Machine Intelligence. — Welcome back, {learnerName}
          </span>
          <span>Independent AI Studio — Est. 2026</span>
        </div>

        <div className="grid items-end gap-6 md:grid-cols-[1.3fr_0.7fr]">
          <div>
            <h1 data-gsap="hero-stagger" className="hero-headline">
              Think bigger.
              <br />
              Learn <span className="hero-headline__italic">smarter.</span>
              <span className="ml-3 inline-block align-middle text-[0.65em] text-[#DF3B26]">
                *
              </span>
            </h1>
            <p
              data-gsap="hero-stagger"
              className="mt-5 max-w-[44ch] text-xs sm:text-sm leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Make AI your unfair academic advantage. We turn complex mathematics, AI/ML,
              engineering notes, and exam prep into crisp roadmaps that move your mastery forward.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 md:justify-end">
            <button
              type="button"
              onClick={() => onStartLearning(continueJourney?.id)}
              className="master-btn-primary inline-flex items-center gap-3 rounded-sm px-5 py-3 text-xs font-semibold tracking-wide"
            >
              <span>Explore what&apos;s possible</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onOpenTutor?.()}
              className="master-card-elevated inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] px-4 py-3 text-xs font-semibold transition hover:border-[var(--accent-mint)] hover:text-[var(--accent-mint)]"
            >
              <span>AI Tutor</span>
            </button>
          </div>
        </div>

        {/* Sculptural Infinity Ribbon Banner matching reference hero visual */}
        <div
          data-gsap="parallax-portrait"
          className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-gradient-to-br from-[#EFECE6] via-[#E1DDD4] to-[#CFCBC1] h-[240px] sm:h-[310px] md:h-[360px]"
        >
          <svg
            viewBox="0 0 1200 420"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="ribbonMetalLight" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
                <stop offset="50%" stopColor="#B8B5AD" stopOpacity="0.78" />
                <stop offset="100%" stopColor="#2A2A27" stopOpacity="0.88" />
              </linearGradient>
              <linearGradient id="ribbonCrimson" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#B91C1C" />
                <stop offset="50%" stopColor="#DF3B26" />
                <stop offset="100%" stopColor="#991B1B" />
              </linearGradient>
            </defs>
            <rect width="1200" height="420" fill="url(#bgStudioGrad)" opacity="0" />
            {/* Layered silver brushed strands forming infinity geometry */}
            {Array.from({ length: 14 }).map((_, idx) => {
              const offset = (idx - 7) * 5.2;
              return (
                <path
                  key={idx}
                  d={`M ${240 + offset},210 C ${240 + offset},${60 + offset * 0.7} ${480 + offset},${60 + offset * 0.7} 600,210 C ${720 + offset},${360 - offset * 0.7} ${960 + offset},${360 - offset * 0.7} ${960 + offset},210 C ${960 + offset},${60 + offset * 0.7} ${720 + offset},${60 + offset * 0.7} 600,210 C ${480 + offset},${360 - offset * 0.7} ${240 + offset},${360 - offset * 0.7} ${240 + offset},210 Z`}
                  fill="none"
                  stroke={idx % 4 === 2 ? "url(#ribbonCrimson)" : "url(#ribbonMetalLight)"}
                  strokeWidth={idx % 4 === 2 ? 12 : 2.2}
                  strokeOpacity={idx % 4 === 2 ? 0.92 : 0.65}
                />
              );
            })}
          </svg>

          {/* Bottom-left frosted studio badge matching Image 5 */}
          <div className="absolute bottom-4 left-4 rounded-sm border border-[#1B1B19]/15 bg-[#F6F4EF]/90 px-4 py-2.5 backdrop-blur-md">
            <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#56544E]">
              01 / INTELLIGENCE, REIMAGINED
            </div>
            <div className="text-xs font-medium text-[#1B1B19]">
              A new way of connecting concepts.
            </div>
          </div>

          {/* Bottom-right down-scroll cue */}
          <a
            href="#section-what-we-do"
            aria-label="Scroll to capabilities"
            className="absolute bottom-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#1B1B19]/20 bg-[#F6F4EF]/90 text-[#1B1B19] transition hover:bg-[#DF3B26] hover:text-white"
          >
            <ArrowDown className="h-4 w-4" />
          </a>
        </div>

        {/* Clean Live Telemetry Strip + Micro Tagline Row */}
        <div className="grid gap-3 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-4">
          <div className="flex items-baseline justify-between border-b sm:border-b-0 sm:border-r border-[var(--border-subtle)] pb-2 sm:pb-0 sm:pr-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
              Tracks Ready
            </span>
            <span className="font-mono text-base font-bold">{String(templates.length).padStart(2, "0")}+</span>
          </div>
          <div className="flex items-baseline justify-between border-b sm:border-b-0 sm:border-r border-[var(--border-subtle)] pb-2 sm:pb-0 sm:pr-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
              Verified Mastery
            </span>
            <span className="font-mono text-base font-bold text-[#DF3B26]">
              {overallProgressPct}% ({masteredTopics}/{totalTopics})
            </span>
          </div>
          <div className="flex items-baseline justify-between border-b sm:border-b-0 sm:border-r border-[var(--border-subtle)] pb-2 sm:pb-0 sm:pr-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
              Daily Goal ({goalPct}%)
            </span>
            <span className="font-mono text-base font-bold">
              {streakDays}d • {minutesStudiedToday}/{dailyGoalMinutes}m
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
              Security &amp; Ladder
            </span>
            <span className="font-mono text-[11px] font-semibold text-[#15803d]">
              WAF ACTIVE • 6th → Ph.D
            </span>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 01 — WHAT WE DO ("Big ideas. Real-world impact." + Pre-set Tracks)    */}
      {/* ===================================================================== */}
      <section id="section-what-we-do" data-gsap="reveal" className="mx-auto max-w-[1280px] space-y-10">
        <div className="grid gap-4 md:grid-cols-[0.3fr_0.7fr] items-start">
          <div
            className="font-mono text-[10px] uppercase tracking-[0.18em]"
            style={{ color: "var(--text-muted)" }}
          >
            01 — WHAT WE DO
          </div>
          <div>
            <h2 className="editorial-section-title">
              Big ideas.
              <br />
              <span className="editorial-section-title__italic">Real-world impact.</span>
            </h2>
            <p className="mt-3 max-w-md text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Not AI for the sake of AI. The right intelligence, applied cleanly to the
              subjects, labs, and examinations that matter.
            </p>
          </div>
        </div>

        {/* 3 Hairline Studio Cards (Resume / Exam Prep / Daily Focus) matching Image 4 */}
        <div className="grid border-t border-b border-[var(--border-subtle)] md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)]">
          {/* Pillar / 01: Continue Learning */}
          <div className="flex flex-col justify-between p-6 space-y-6 bg-[rgba(var(--accent-secondary-rgb),0.015)]">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
                  / 01
                </span>
                <Scan className="h-4 w-4 text-[#DF3B26]" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold">
                  {continueTopic ? continueTopic.title : "Adaptive Learning Roadmaps"}
                </h3>
                <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {continueJourney && continueTopic
                    ? `${continueJourney.subject} — ${continueTopic.summary}`
                    : "Launch any pre-template below to open a topologically ordered syllabus roadmap."}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2">
              <span className="font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
                Continue learning / Step-by-step mastery
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {continueTopic && (
                  <button
                    type="button"
                    onClick={() => onAskTutor(continueTopic)}
                    className="rounded-sm border border-[var(--border-subtle)] px-2.5 py-1 font-mono text-[10px] hover:border-[#DF3B26] hover:text-[#DF3B26]"
                  >
                    Ask Tutor
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    continueJourney
                      ? onSelectJourney(continueJourney.id)
                      : onStartLearning()
                  }
                  aria-label="Open mastery roadmap"
                  className="rounded-sm p-1 transition hover:text-[#DF3B26]"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Pillar / 02: Exam Readiness & Timed Mock Analytics */}
          <div className="flex flex-col justify-between p-6 space-y-6 bg-[rgba(var(--accent-secondary-rgb),0.03)]">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
                  / 02
                </span>
                <Workflow className="h-4 w-4 text-[#DF3B26]" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold">
                  Exam Readiness ({exams.length} Tracks)
                </h3>
                <div className="mt-3 space-y-1.5">
                  {exams.slice(0, 2).map((ex) => (
                    <div
                      key={ex.id}
                      className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5 text-xs"
                    >
                      <span className="truncate font-medium">{ex.title}</span>
                      <span className="font-mono text-xs font-bold text-[#15803d]">
                        {ex.readiness.readinessPercentage}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2">
              <span className="font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
                Weak: {weakTopics.length} • Attempts: {examAttempts.length + topicAssessmentsCount}
              </span>
              <button
                type="button"
                onClick={onOpenExams}
                aria-label="Open Exam Prep"
                className="rounded-sm p-1 transition hover:text-[#DF3B26]"
              >
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Pillar / 03: Study Tasks & 108+ MCQ Banks */}
          <div className="flex flex-col justify-between p-6 space-y-6 bg-[rgba(var(--accent-secondary-rgb),0.015)]">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
                  / 03
                </span>
                <Sparkles className="h-4 w-4 text-[#DF3B26]" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold">
                  Today&apos;s Focus ({pendingTasks.length} pending)
                </h3>
                <div className="mt-3 space-y-2">
                  {studyTasks.slice(0, 3).map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => void onToggleTask(task.id)}
                      className="flex w-full items-center gap-2 text-left text-xs transition hover:text-[#DF3B26]"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803d]" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--text-muted)" }} />
                      )}
                      <span className={`truncate ${task.completed ? "line-through opacity-60" : ""}`}>
                        {task.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2">
              <span className="font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
                12 Pre-Templates / 108+ MCQs per concept
              </span>
              <button
                type="button"
                onClick={() => onOpenLibrary?.()}
                aria-label="Open Courses & Notes Vault"
                className="rounded-sm p-1 transition hover:text-[#DF3B26]"
              >
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Clean 12 Pre-Set Subject Templates Grid */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#DF3B26]">
                PRE-SET SUBJECT TEMPLATES ({templates.length})
              </div>
              <p className="mt-0.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                Mathematics, Physics, Chemistry, CS, AI &amp; ML, Professional English, Cybersecurity &amp; Networks, and B.Tech Labs.
              </p>
            </div>
          </div>

          <div data-gsap="stagger-grid" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {templates.map((tpl) => {
              const existingJourney = journeys.find((j) => j.templateKey === tpl.key);
              const mastered = existingJourney
                ? Object.values(existingJourney.mastery).filter((m) => m.status === "mastered").length
                : 0;

              return (
                <div
                  key={tpl.key}
                  data-gsap="stagger-item"
                  className="master-card flex flex-col justify-between p-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="rounded-sm border border-[var(--border-subtle)] bg-[rgba(var(--accent-rgb),0.08)] p-2 text-[#DF3B26]">
                        <TemplateIcon name={tpl.iconName} className="h-4 w-4" />
                      </div>
                      <span
                        className="rounded-sm border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-[10px]"
                        style={{ color: "var(--text-muted)" }}
                      >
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
                      <div className="font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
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
                      className="master-btn-primary w-full rounded-sm py-2 text-xs font-semibold"
                    >
                      {existingJourney ? "Open Roadmap" : "Start Track"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 02 — HOW WE THINK (Deep Charcoal #1B1B19 Contrast Band + Active Paths)*/}
      {/* ===================================================================== */}
      <section
        data-gsap="reveal"
        className="mx-auto max-w-[1280px] rounded-xl bg-[#1B1B19] px-6 py-10 text-[#F6F4EF] sm:px-10 sm:py-14 space-y-10"
      >
        <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr] items-start">
          <div className="space-y-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9A9893]">
              02 — HOW WE THINK
            </div>
            <h2 className="font-serif-editorial text-4xl sm:text-5xl leading-[1.02] tracking-tight text-[#F6F4EF]">
              Technology is the tool.
              <br />
              <span className="italic text-[#A8A59E]">People are the point.</span>
            </h2>
            <p className="max-w-sm text-xs leading-relaxed text-[#A8A59E]">
              The best AI doesn&apos;t add complexity. It makes room for the independent
              problem solving only you can build.
            </p>
            <div className="pt-4 text-5xl font-bold leading-none text-[#DF3B26]" aria-hidden="true">
              *
            </div>
          </div>

          <div className="divide-y divide-white/12 border-t border-b border-white/12">
            <div className="flex gap-6 py-5">
              <span className="font-mono text-[11px] text-[#9A9893]">01</span>
              <div>
                <h3 className="text-sm font-semibold text-[#F6F4EF]">Understand first.</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#A8A59E]">
                  Diagnose prerequisites, uncover hidden misconceptions, and pinpoint where guided AI explanations create real clarity.
                </p>
              </div>
            </div>
            <div className="flex gap-6 py-5">
              <span className="font-mono text-[11px] text-[#9A9893]">02</span>
              <div>
                <h3 className="text-sm font-semibold text-[#F6F4EF]">Build with purpose.</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#A8A59E]">
                  Start focused. Practise 108+ tiered problems per concept across Foundation, Application, Synthesis &amp; Challenge modes.
                </p>
              </div>
            </div>
            <div className="flex gap-6 py-5">
              <span className="font-mono text-[11px] text-[#9A9893]">03</span>
              <div>
                <h3 className="text-sm font-semibold text-[#F6F4EF]">Make it work for you.</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#A8A59E]">
                  Carry verified evidence straight into mock exams, Drive lecture notes, and voice-enabled tutoring anytime.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Active Learning Journeys (Clean resume cards — Custom Subject Builder removed as requested) */}
        <div className="space-y-4 border-t border-white/12 pt-8">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F6F4EF] flex items-center gap-2">
              <BookOpen className="h-3.5 w-3.5 text-[#DF3B26]" />
              Active Learning Journeys ({journeys.length})
            </h3>
            <button
              type="button"
              onClick={() => onOpenLibrary?.()}
              className="font-mono text-[10px] uppercase tracking-wider text-[#DF3B26] hover:underline"
            >
              Browse All Degrees →
            </button>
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
                  className="flex flex-col items-start rounded-lg border border-white/14 bg-white/[0.04] p-4 text-left transition hover:border-[#DF3B26] hover:bg-white/[0.07]"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#F6F4EF]">{j.subject}</span>
                    <span className="rounded-sm bg-[#DF3B26]/20 px-2 py-0.5 font-mono text-[10px] capitalize text-[#FCA5A5]">
                      {j.learnerLevel}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-[#A8A59E]">{j.goal}</p>
                  <div className="mt-3 font-mono text-[11px] font-medium text-[#86EFAC]">
                    {mastered}/{j.topics.length} mastered →
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 03 — THE POSSIBILITIES ("A little intelligence. A lot of possibility.")*/}
      {/* ===================================================================== */}
      <section data-gsap="reveal" className="mx-auto max-w-[1280px] space-y-10">
        <div className="grid gap-4 md:grid-cols-[0.3fr_0.7fr] items-start">
          <div
            className="font-mono text-[10px] uppercase tracking-[0.18em]"
            style={{ color: "var(--text-muted)" }}
          >
            03 — THE POSSIBILITIES
          </div>
          <h2 className="editorial-section-title">
            A little intelligence.
            <br />
            <span className="editorial-section-title__italic">A lot of possibility.</span>
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-[0.85fr_1.15fr] items-center">
          <div className="space-y-8">
            <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
              {POSSIBILITY_TABS.map((item, idx) => {
                const selected = idx === possibilityIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPossibilityIndex(idx)}
                    className={`flex w-full items-center justify-between py-3.5 text-left text-xs font-medium transition ${
                      selected
                        ? "border-b-2 border-b-[#DF3B26] text-[#DF3B26]"
                        : "hover:text-[#DF3B26]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                  </button>
                );
              })}
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-2xl font-semibold tracking-tight leading-snug">
                {activePossibility.headline}
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {activePossibility.description}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (activePossibility.id === "drills") {
                    onOpenExams();
                  } else if (activePossibility.id === "ladder") {
                    onOpenLibrary?.();
                  } else {
                    onOpenTutor?.();
                  }
                }}
                className="inline-flex items-center gap-2 text-xs font-semibold transition hover:text-[#DF3B26]"
              >
                <span>{activePossibility.cta}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Right: Live Layered MASTER AI Knowledge Assistant Widget matching Image 1 */}
          <div className="space-y-2">
            <div className="master-card p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em]" style={{ color: "var(--text-muted)" }}>
                <span className="inline-flex items-center gap-2 font-semibold" style={{ color: "var(--text-primary)" }}>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#DF3B26]" />
                  MASTER AI
                </span>
                <span>LIVE WORKSPACE ASSISTANT</span>
              </div>

              <div className="master-card-elevated flex items-center gap-2.5 rounded-sm border border-[var(--border-subtle)] px-3.5 py-2.5 text-xs">
                <MessageSquare className="h-3.5 w-3.5 shrink-0 text-[#DF3B26]" />
                <span>{activePossibility.query}</span>
              </div>

              <div className="master-card-elevated space-y-3 rounded-sm border border-[var(--border-subtle)] p-4">
                <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#DF3B26]">
                  {activePossibility.cardKicker}
                </div>
                <div className="text-sm font-semibold">{activePossibility.cardTitle}</div>
                <ul className="space-y-2 text-xs" style={{ color: "var(--text-secondary)" }}>
                  {activePossibility.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DF3B26]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <div
                  className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5 font-mono text-[10px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  <span>{activePossibility.sourceLabel}</span>
                  <span>Grounded KB</span>
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onSolveProblem(
                    "btech",
                    "Mathematics & AI",
                    assistantPrompt.trim() || activePossibility.query
                  );
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={assistantPrompt}
                  onChange={(e) => setAssistantPrompt(e.target.value)}
                  placeholder="Good questions. Useful answers..."
                  aria-label="Ask Knowledge Assistant"
                  className="master-input flex-1 rounded-sm px-3.5 py-2 text-xs"
                />
                <button
                  type="submit"
                  aria-label="Search or solve question"
                  className="master-card-elevated rounded-sm border border-[var(--border-subtle)] p-2 hover:border-[#DF3B26] hover:text-[#DF3B26]"
                >
                  <Search className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
            <div className="font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
              Grounded directly across Google Drive &amp; Gemini Free-Tier lecture notes.
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* COMPLETE ACADEMIC LADDER: Class 6 → B.Tech → M.Tech → Ph.D            */}
      {/* ===================================================================== */}
      <section data-gsap="reveal" className="master-card mx-auto max-w-[1280px] p-5 md:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#DF3B26]">
              ACADEMIC CURRICULUM LADDER
            </div>
            <h2 className="mt-1 text-lg font-bold flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-[#DF3B26]" />
              Class 6 Standard → B.Tech → M.Tech → Ph.D
            </h2>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Every degree card opens a full 108+ MCQ roadmap or step-by-step problem solver.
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
            className="master-card-elevated rounded-sm border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold hover:border-[#DF3B26] hover:text-[#DF3B26]"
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
                className={`rounded-sm border px-3 py-1.5 font-mono text-xs font-semibold transition ${
                  active
                    ? "border-[#DF3B26] bg-[#DF3B26] text-white"
                    : "border-[var(--border-subtle)] hover:border-[#DF3B26]"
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
                  className="master-card-elevated flex flex-col justify-between rounded-md border border-[var(--border-subtle)] p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold">{sub.name}</h3>
                      <span className="rounded-sm bg-[#DF3B26]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#DF3B26]">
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
                          className="rounded-sm border border-[var(--border-subtle)] px-2 py-0.5 text-[10px]"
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
                      className="master-btn-primary rounded-sm px-3 py-1.5 text-[11px] font-semibold disabled:opacity-50"
                    >
                      {launchingLadderId === sub.id ? "Building..." : "Start Mastery Roadmap"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSolveProblem(activeBand.id, sub.domain, sub.sampleProblem)
                      }
                      className="rounded-sm border border-[var(--border-subtle)] px-3 py-1.5 text-[11px] font-semibold hover:border-[#DF3B26] hover:text-[#DF3B26]"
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

      {/* ===================================================================== */}
      {/* 04 — QUESTIONS (Clean Minimalist Editorial Accordion)                  */}
      {/* ===================================================================== */}
      <section data-gsap="reveal" className="mx-auto max-w-[1280px] grid gap-8 md:grid-cols-[0.8fr_1.2fr] items-start">
        <div className="space-y-3">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em]" style={{ color: "var(--text-muted)" }}>
            04 — QUESTIONS
          </div>
          <h2 className="editorial-section-title">
            Worth asking.
            <br />
            <span className="editorial-section-title__italic">Good.</span>
          </h2>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
          {FAQ_ITEMS.map((item, idx) => {
            const open = openFaqIndex === idx;
            return (
              <div key={item.q} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(open ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left text-xs sm:text-sm font-semibold transition hover:text-[#DF3B26]"
                >
                  <span>{item.q}</span>
                  {open ? (
                    <Minus className="h-4 w-4 shrink-0 text-[#DF3B26]" />
                  ) : (
                    <Plus className="h-4 w-4 shrink-0" />
                  )}
                </button>
                {open && (
                  <p className="mt-2.5 pr-6 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 05 — YOUR NEXT CHAPTER (Signature Vermilion #DF3B26 Action Band)      */}
      {/* ===================================================================== */}
      <section
        data-gsap="reveal"
        className="mx-auto max-w-[1280px] rounded-xl bg-[#DF3B26] px-6 py-10 text-white sm:px-10 sm:py-14"
      >
        <div className="grid gap-8 md:grid-cols-[0.9fr_1.1fr] items-center">
          <div className="space-y-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/80">
              05 — YOUR NEXT CHAPTER
            </div>
            <h2 className="font-serif-editorial text-4xl sm:text-5xl md:text-6xl leading-[0.98] tracking-tight text-white">
              What could
              <br />
              <span className="italic">you do next?</span>
            </h2>
            <p className="max-w-sm text-xs leading-relaxed text-white/90">
              Bring your question. Your exam syllabus. Your curiosity. Let&apos;s turn it into clear mastery together.
            </p>
            <button
              type="button"
              onClick={() => onOpenTutor?.()}
              className="inline-flex items-center gap-3 border-b border-white/40 pb-1 text-xs font-medium text-white hover:border-white"
            >
              <span>A question is a good place to start.</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <form onSubmit={handleNextChapterSubmit} className="space-y-3.5">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block font-mono text-[10px] text-white/85">
                  Subject or Topic
                </label>
                <input
                  type="text"
                  value={nextChapterTopic}
                  onChange={(e) => setNextChapterTopic(e.target.value)}
                  placeholder="e.g. Calculus / AI & ML / Networks"
                  className="w-full rounded-sm border border-white/30 bg-white/10 px-3 py-2.5 text-xs text-white placeholder:text-white/60 focus:border-white focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-mono text-[10px] text-white/85">
                  Academic Level
                </label>
                <select
                  value={nextChapterLevel}
                  onChange={(e) => setNextChapterLevel(e.target.value as AcademicLevelId)}
                  aria-label="Academic Level"
                  className="w-full rounded-sm border border-white/30 bg-[#C7321F] px-3 py-2.5 text-xs text-white focus:border-white focus:outline-none"
                >
                  {ACADEMIC_BANDS.map((band) => (
                    <option key={band.id} value={band.id}>
                      {band.title} ({band.shortLabel})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block font-mono text-[10px] text-white/85">
                A little about your problem or goal
              </label>
              <textarea
                rows={3}
                value={nextChapterGoal}
                onChange={(e) => setNextChapterGoal(e.target.value)}
                placeholder="Ask a numerical problem, derivation, coding bug, or exam topic..."
                className="w-full rounded-sm border border-white/30 bg-white/10 px-3 py-2.5 text-xs text-white placeholder:text-white/60 focus:border-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="font-mono text-[10px] text-white/80">
                Verified step-by-step solving powered by Groq, Gemini &amp; ChatGPT.
              </span>
              <button
                type="submit"
                className="inline-flex items-center gap-3 rounded-sm bg-[#1B1B19] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-black"
              >
                <span>Start a conversation</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
