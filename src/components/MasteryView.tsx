"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  Flame,
  HelpCircle,
  Lightbulb,
  Loader2,
  Sparkles,
  Target,
} from "lucide-react";
import { FormattedMessage } from "./FormattedMessage";
import {
  DIFFICULTY_LEVELS,
  type AssessmentQuestion,
  type LearningJourney,
  type QuestionTier,
  type TopicNode,
} from "@/lib/types";

interface LessonApiResponse {
  provider: "gemini" | "adaptive-local";
  prerequisiteWarnings: string[];
  explanation: string;
  tailoredExamples: string[];
  checkForUnderstanding: string;
}

interface AssessmentSubmitResponse {
  scorePercentage: number;
  correctCount: number;
  totalQuestions: number;
  feedback: Array<{
    questionId: string;
    isCorrect: boolean;
    selectedIndex: number;
    correctIndex: number;
    explanation: string;
    misconceptionNote: string;
  }>;
  journeyMastery: LearningJourney["mastery"];
}

interface MasteryViewProps {
  journeys: LearningJourney[];
  selectedJourneyId: string;
  dark: boolean;
  onSelectJourney: (id: string) => void;
  onCreateJourney?: (
    subject: string,
    level: "beginner" | "intermediate" | "advanced",
    goal: string
  ) => Promise<void>;
  onJourneyUpdated: () => Promise<void>;
  onAskTutor: (topic: TopicNode) => void;
}

const STATUS_STYLE: Record<string, string> = {
  mastered: "bg-[#A3E635]/15 text-[#A3E635] border-[#A3E635]/35",
  practising: "bg-amber-500/15 text-amber-400 border-amber-500/35",
  in_progress: "bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/35",
  needs_revision: "bg-rose-500/15 text-rose-400 border-rose-500/35",
  not_started: "bg-slate-500/15 text-slate-400 border-slate-500/30",
};

const TIER_ORDER: QuestionTier[] = [
  "foundation",
  "application",
  "synthesis",
  "challenge",
];

type MasteryStep = 1 | 2 | 3 | 4 | 5;

const STEPS: Array<{ step: MasteryStep; label: string }> = [
  { step: 1, label: "1. Subject & Goal" },
  { step: 2, label: "2. Diagnostic" },
  { step: 3, label: "3. Curriculum Roadmap" },
  { step: 4, label: "4. AI Teaching" },
  { step: 5, label: "5. Practice & Mastery" },
];

export function MasteryView({
  journeys,
  selectedJourneyId,
  dark,
  onSelectJourney,
  onCreateJourney,
  onJourneyUpdated,
  onAskTutor,
}: MasteryViewProps) {
  const journey = useMemo(
    () => journeys.find((j) => j.id === selectedJourneyId) || journeys[0],
    [journeys, selectedJourneyId]
  );

  // Default to Step 3 (Roadmap + Teaching + Practice directly accessible cleanly!)
  const [activeStep, setActiveStep] = useState<MasteryStep>(3);
  const [subjectCategory, setSubjectCategory] = useState<
    "all" | "stem" | "engineering" | "languages"
  >("all");

  // Step 1: Subject creation form state
  const [newSubject, setNewSubject] = useState("");
  const [newSkill, setNewSkill] = useState("");
  const [newGoal, setNewGoal] = useState("");
  const [newLevel, setNewLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  const [pace, setPace] = useState<"guided" | "balanced" | "accelerated">("balanced");
  const [creatingSubject, setCreatingSubject] = useState(false);

  // Step 2: Diagnostic assessment state
  const [diagQuestions, setDiagQuestions] = useState<AssessmentQuestion[]>([]);
  const [diagAnswers, setDiagAnswers] = useState<Record<string, number>>({});
  const [loadingDiag, setLoadingDiag] = useState(false);
  const [diagResult, setDiagResult] = useState<AssessmentSubmitResponse | null>(null);

  // Step 3: Curriculum Tree collapse state
  const [collapsedChapters, setCollapsedChapters] = useState<Record<string, boolean>>({});

  // Topic & Practice state
  const [selectedTopicId, setSelectedTopicId] = useState<string>("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<QuestionTier | "all">("foundation");
  const [batchSize, setBatchSize] = useState<number>(5);
  const [pageIndex, setPageIndex] = useState<number>(0);

  // Step 4: Teaching Engine state
  const [learnerQuestion, setLearnerQuestion] = useState(
    "Teach me this from first principles with intuitive steps and practical examples."
  );
  const [adaptationNotes, setAdaptationNotes] = useState(
    "Structured first-principles derivation, concrete examples, check understanding."
  );
  const [lessonResult, setLessonResult] = useState<LessonApiResponse | null>(null);
  const [loadingLesson, setLoadingLesson] = useState(false);

  // Step 5: Practice assessment state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [evalResult, setEvalResult] = useState<AssessmentSubmitResponse | null>(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  if (!journey) return null;

  const orderedTopics = journey.recommendedOrder
    .map((id) => journey.topics.find((t) => t.id === id))
    .filter((t): t is TopicNode => Boolean(t));

  const activeTopic =
    orderedTopics.find((t) => t.id === selectedTopicId) || orderedTopics[0];
  const recommendedNextId =
    journey.recommendedOrder.find(
      (id) => journey.mastery[id]?.status !== "mastered"
    ) || journey.recommendedOrder[0];

  const activeMastery = journey.mastery[activeTopic.id];
  const unmetPrereqs = activeTopic.prerequisites.filter(
    (pid) => journey.mastery[pid]?.status !== "mastered"
  );

  const difficultyCounts: Record<QuestionTier, number> = {
    foundation: activeTopic.questions.filter((q) => q.tier === "foundation").length,
    application: activeTopic.questions.filter((q) => q.tier === "application").length,
    synthesis: activeTopic.questions.filter((q) => q.tier === "synthesis").length,
    challenge: activeTopic.questions.filter((q) => q.tier === "challenge").length,
  };

  const filteredQuestions =
    selectedDifficulty === "all"
      ? activeTopic.questions
      : activeTopic.questions.filter((q) => q.tier === selectedDifficulty);

  const effectiveBatch = batchSize === 0 ? filteredQuestions.length : batchSize;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredQuestions.length / Math.max(1, effectiveBatch))
  );
  const safePage = Math.min(pageIndex, totalPages - 1);
  const visibleQuestions = filteredQuestions.slice(
    safePage * effectiveBatch,
    (safePage + 1) * effectiveBatch
  );

  const currentTierIdx =
    selectedDifficulty === "all" ? -1 : TIER_ORDER.indexOf(selectedDifficulty);
  const canRaiseDifficulty =
    selectedDifficulty === "all" || currentTierIdx < TIER_ORDER.length - 1;

  function resetQuizState() {
    setEvalResult(null);
    setAnswers({});
    setRevealedHints({});
    setPageIndex(0);
  }

  function handleSelectTopic(topicId: string, jumpToStep?: MasteryStep) {
    setSelectedTopicId(topicId);
    setLessonResult(null);
    resetQuizState();
    if (jumpToStep) setActiveStep(jumpToStep);
  }

  function handleDifficultyChange(next: QuestionTier | "all") {
    setSelectedDifficulty(next);
    resetQuizState();
  }

  function handleRaiseDifficulty() {
    if (selectedDifficulty === "all") {
      handleDifficultyChange("application");
      return;
    }
    const nextIdx = Math.min(TIER_ORDER.length - 1, currentTierIdx + 1);
    handleDifficultyChange(TIER_ORDER[nextIdx]);
  }

  async function handleStep1Create(e: React.FormEvent) {
    e.preventDefault();
    if (!newSubject.trim() || !onCreateJourney) return;
    setCreatingSubject(true);
    try {
      const combinedSubject = newSkill.trim()
        ? `${newSubject.trim()} — ${newSkill.trim()}`
        : newSubject.trim();
      const combinedGoal = `${newGoal.trim() || `Master ${combinedSubject}`} (Pace: ${pace})`;
      await onCreateJourney(combinedSubject, newLevel, combinedGoal);
      setAdaptationNotes(`Pace: ${pace}, Level: ${newLevel}`);
      setNewSubject("");
      setNewSkill("");
      setNewGoal("");
      setActiveStep(2);
    } finally {
      setCreatingSubject(false);
    }
  }

  async function startDiagnosticCheck() {
    setLoadingDiag(true);
    setDiagResult(null);
    setDiagAnswers({});
    try {
      const res = await fetch("/api/v1/assessments/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          journeyId: journey.id,
          topicId: activeTopic.id,
          difficulty: "all",
          limit: 5,
        }),
      });
      const data = (await res.json()) as { questions?: AssessmentQuestion[] };
      if (res.ok) {
        setDiagQuestions(data.questions || []);
      }
    } finally {
      setLoadingDiag(false);
    }
  }

  async function submitDiagnosticCheck(e: React.FormEvent) {
    e.preventDefault();
    if (diagQuestions.length === 0) return;
    setSubmittingQuiz(true);
    try {
      const res = await fetch("/api/v1/assessments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          journeyId: journey.id,
          topicId: activeTopic.id,
          answers: diagAnswers,
          hintsUsed: 0,
          questionIds: diagQuestions.map((q) => q.id),
        }),
      });
      const data = (await res.json()) as AssessmentSubmitResponse;
      if (res.ok) {
        setDiagResult(data);
        await onJourneyUpdated();
      }
    } finally {
      setSubmittingQuiz(false);
    }
  }

  async function handleGenerateLesson() {
    setLoadingLesson(true);
    try {
      const res = await fetch("/api/v1/teach/lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          journey_id: journey.id,
          topic_id: activeTopic.id,
          learner_question: learnerQuestion,
          adaptation_notes: adaptationNotes,
        }),
      });
      const data = (await res.json()) as LessonApiResponse;
      if (res.ok) {
        setLessonResult(data);
        await onJourneyUpdated();
      }
    } finally {
      setLoadingLesson(false);
    }
  }

  async function handleSubmitQuiz(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingQuiz(true);
    try {
      const hintsUsed = visibleQuestions.filter((q) => revealedHints[q.id]).length;
      const res = await fetch("/api/v1/assessments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          journeyId: journey.id,
          topicId: activeTopic.id,
          answers,
          hintsUsed,
          questionIds: visibleQuestions.map((q) => q.id),
        }),
      });
      const data = (await res.json()) as AssessmentSubmitResponse;
      if (res.ok) {
        setEvalResult(data);
        await onJourneyUpdated();
      }
    } finally {
      setSubmittingQuiz(false);
    }
  }

  const organizedJourneys = useMemo(() => {
    const classify = (j: LearningJourney): "stem" | "engineering" | "languages" => {
      if (["math", "physics", "chemistry", "computer-science"].includes(j.templateKey)) {
        return "stem";
      }
      if (
        ["engineering-graphics", "mechanical-engineering", "design-thinking", "evs"].includes(
          j.templateKey
        )
      ) {
        return "engineering";
      }
      return "languages";
    };
    const seen = new Set<string>();
    return journeys
      .filter((j) => {
        const key = j.subject.trim().toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        if (subjectCategory === "all") return true;
        return classify(j) === subjectCategory;
      })
      .map((j) => ({ ...j, category: classify(j) }));
  }, [journeys, subjectCategory]);

  function handleSwitchSubject(id: string) {
    onSelectJourney(id);
    setSelectedTopicId("");
    setLessonResult(null);
    setDiagQuestions([]);
    setDiagResult(null);
    resetQuizState();
  }

  return (
    <div className="min-w-0 max-w-full space-y-5">
      {/* Phase 5 Top 5-Step Guided Stepper + Professionally Organized Subject Bar */}
      <section className="master-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#38BDF8]">
              Subject Workspace
            </span>
            <select
              aria-label="Active Subject"
              value={journey.id}
              onChange={(e) => handleSwitchSubject(e.target.value)}
              className="master-input rounded-xl px-3 py-1.5 text-xs font-semibold"
            >
              {journeys.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.subject} ({j.topics.length} Topics)
                </option>
              ))}
            </select>

            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 p-1">
              {(
                [
                  { id: "all", label: "All Subjects" },
                  { id: "stem", label: "Core STEM" },
                  { id: "engineering", label: "Engineering" },
                  { id: "languages", label: "Languages" },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSubjectCategory(cat.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    subjectCategory === cat.id
                      ? "bg-[#2563EB] text-white"
                      : "hover:bg-white/5"
                  }`}
                  style={
                    subjectCategory === cat.id
                      ? undefined
                      : { color: "var(--text-secondary)" }
                  }
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className="font-mono text-xs shrink-0"
            style={{ color: "var(--text-muted)" }}
          >
            {orderedTopics.length} Topics •{" "}
            {orderedTopics.reduce((acc, t) => acc + t.questions.length, 0)} Questions
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {organizedJourneys.map((j) => {
            const mastered = Object.values(j.mastery).filter(
              (m) => m.status === "mastered"
            ).length;
            const active = j.id === journey.id;
            return (
              <button
                key={j.id}
                type="button"
                onClick={() => handleSwitchSubject(j.id)}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${
                  active
                    ? "border-[#2563EB] bg-[#2563EB] text-white shadow-sm"
                    : "master-card-elevated hover:border-[#2563EB]/60"
                }`}
              >
                <span className="font-semibold truncate">{j.subject}</span>
                <span
                  className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-[#2563EB]/15 text-[#38BDF8]"
                  }`}
                >
                  {mastered}/{j.topics.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* 5-Step Bar */}
        <div className="grid gap-2 sm:grid-cols-5">
          {STEPS.map((s) => {
            const active = activeStep === s.step;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => setActiveStep(s.step)}
                className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                  active
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "master-card-elevated hover:border-[#2563EB]"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* STEP 1: Choose Subject or Skill */}
      {activeStep === 1 && (
        <section className="master-card rounded-2xl p-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Compass className="h-5 w-5 text-[#38BDF8]" />
              Step 1: Choose Subject, Skill &amp; Learning Goal
            </h2>
            <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
              Create a new tailored learning roadmap or continue with an existing journey above.
            </p>
          </div>

          <form onSubmit={handleStep1Create} className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1">Subject</label>
              <input
                type="text"
                required
                placeholder="e.g. Linear Algebra, Thermodynamics, Python DSA"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="master-input w-full rounded-xl px-3.5 py-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Specific Skill / Focus</label>
              <input
                type="text"
                placeholder="e.g. Eigenvalues, Graph Algorithms, Exam Problem Solving"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                className="master-input w-full rounded-xl px-3.5 py-2.5 text-xs"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Learning Goal</label>
              <input
                type="text"
                placeholder="e.g. Master fundamentals and solve university/GATE level numericals"
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value)}
                className="master-input w-full rounded-xl px-3.5 py-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Current Knowledge Level</label>
              <select
                aria-label="Current Knowledge Level"
                value={newLevel}
                onChange={(e) =>
                  setNewLevel(e.target.value as "beginner" | "intermediate" | "advanced")
                }
                className="master-input w-full rounded-xl px-3 py-2.5 text-xs"
              >
                <option value="beginner">Beginner (First Principles)</option>
                <option value="intermediate">Intermediate (Structured Review)</option>
                <option value="advanced">Advanced (Rigorous Mastery)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Preferred Learning Pace</label>
              <select
                aria-label="Preferred Learning Pace"
                value={pace}
                onChange={(e) =>
                  setPace(e.target.value as "guided" | "balanced" | "accelerated")
                }
                className="master-input w-full rounded-xl px-3 py-2.5 text-xs"
              >
                <option value="guided">Guided (Step-by-Step Analogies)</option>
                <option value="balanced">Balanced (Intuition + Practice)</option>
                <option value="accelerated">Accelerated (Concise Proofs &amp; Problems)</option>
              </select>
            </div>
            <div className="md:col-span-2 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={creatingSubject}
                className="master-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-50"
              >
                {creatingSubject && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Generate Subject &amp; Go to Diagnostic →
              </button>
              <button
                type="button"
                onClick={() => setActiveStep(2)}
                className="master-card-elevated rounded-xl px-4 py-2.5 text-xs font-semibold hover:border-[#2563EB]"
              >
                Use Current ({journey.subject}) →
              </button>
            </div>
          </form>
        </section>
      )}

      {/* STEP 2: Diagnostic Assessment */}
      {activeStep === 2 && (
        <section className="master-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Target className="h-5 w-5 text-[#38BDF8]" />
                Step 2: Diagnostic Assessment ({activeTopic.title})
              </h2>
              <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                Measure your baseline understanding cleanly before diving into lessons.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={loadingDiag}
                onClick={() => void startDiagnosticCheck()}
                className="master-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {loadingDiag && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {diagQuestions.length > 0 ? "Reload Diagnostic" : "Start Diagnostic Quiz"}
              </button>
              <button
                type="button"
                onClick={() => setActiveStep(3)}
                className="master-card-elevated rounded-xl px-4 py-2 text-xs font-semibold hover:border-[#2563EB]"
              >
                Skip to Roadmap →
              </button>
            </div>
          </div>

          {diagQuestions.length > 0 && (
            <form onSubmit={submitDiagnosticCheck} className="space-y-4">
              <div className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                Answered {Object.keys(diagAnswers).length} of {diagQuestions.length}
              </div>
              <div className="space-y-3">
                {diagQuestions.map((q, idx) => {
                  const fb = diagResult?.feedback.find((f) => f.questionId === q.id);
                  return (
                    <div key={q.id} className="master-card-elevated rounded-xl p-4 space-y-2.5">
                      <div className="text-xs font-bold text-[#38BDF8]">
                        Diagnostic {idx + 1} • {q.tier.toUpperCase()}
                      </div>
                      <p className="text-sm font-medium">{q.prompt}</p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt, optIdx) => (
                          <label
                            key={optIdx}
                            className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                              diagAnswers[q.id] === optIdx
                                ? "border-[#2563EB] bg-[#2563EB]/15 font-semibold"
                                : "border-white/10"
                            }`}
                          >
                            <input
                              type="radio"
                              name={`diag-${q.id}`}
                              checked={diagAnswers[q.id] === optIdx}
                              onChange={() =>
                                setDiagAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                              }
                              className="accent-[#2563EB]"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                      {fb && (
                        <div
                          className={`rounded-lg border p-3 text-xs ${
                            fb.isCorrect
                              ? "border-[#A3E635]/40 bg-[#A3E635]/10 text-[#A3E635]"
                              : "border-rose-500/40 bg-rose-500/10 text-rose-300"
                          }`}
                        >
                          <div className="font-semibold">
                            {fb.isCorrect ? "Correct Baseline" : "Needs Strengthening"}
                          </div>
                          <p className="mt-1">{fb.explanation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submittingQuiz}
                  className="master-btn-primary rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-50"
                >
                  Submit Diagnostic Answers
                </button>
                {diagResult && (
                  <span className="text-xs font-bold text-[#A3E635]">
                    Diagnostic Score: {diagResult.scorePercentage}% ({diagResult.correctCount}/{diagResult.totalQuestions})
                  </span>
                )}
              </div>
            </form>
          )}
        </section>
      )}

      {/* Main Split Workspace for Steps 3, 4 & 5 */}
      {activeStep >= 3 && (
        <div className="grid min-w-0 gap-6 lg:grid-cols-12">
          {/* Expandable Curriculum Tree (Subject → Chapters → Topics → Subtopics) */}
          <aside className="master-card min-w-0 rounded-2xl p-4 lg:col-span-4 space-y-3">
            <div>
              <h2 className="text-sm font-bold flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-[#38BDF8]" />
                {journey.subject} Curriculum Tree
              </h2>
              <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                Backend topological prerequisite order (zero artificial edges).
              </p>
            </div>

            <div className="space-y-3">
              {journey.chapters
                .slice()
                .sort((a, b) => a.order - b.order)
                .map((chapter) => {
                  const chapterTopics = orderedTopics.filter(
                    (t) => t.chapterId === chapter.id
                  );
                  if (chapterTopics.length === 0) return null;
                  const collapsed = Boolean(collapsedChapters[chapter.id]);
                  return (
                    <div
                      key={chapter.id}
                      className="master-card-elevated rounded-xl p-3 space-y-2"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setCollapsedChapters((prev) => ({
                            ...prev,
                            [chapter.id]: !prev[chapter.id],
                          }))
                        }
                        className="flex w-full items-center justify-between text-left"
                      >
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">
                            Chapter {chapter.order}
                          </div>
                          <div className="text-xs font-bold">{chapter.title}</div>
                        </div>
                        {collapsed ? (
                          <ChevronRight className="h-4 w-4 shrink-0" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0" />
                        )}
                      </button>

                      {!collapsed && (
                        <div className="space-y-2 pt-1">
                          {chapterTopics.map((topic) => {
                            const rec = journey.mastery[topic.id];
                            const isSelected = topic.id === activeTopic.id;
                            const isRecommended = topic.id === recommendedNextId;
                            const badgeClass =
                              STATUS_STYLE[rec?.status || "not_started"] ||
                              STATUS_STYLE.not_started;

                            return (
                              <button
                                key={topic.id}
                                type="button"
                                onClick={() => handleSelectTopic(topic.id)}
                                className={`w-full rounded-xl border p-3 text-left transition ${
                                  isSelected
                                    ? "border-[#2563EB] bg-[#2563EB]/15"
                                    : "border-white/10 hover:border-[#2563EB]/60"
                                }`}
                              >
                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                  <span className="text-[10px] font-semibold" style={{ color: "var(--text-muted)" }}>
                                    {topic.estimatedMinutes}m • {topic.questions.length} Qs
                                  </span>
                                  <div className="flex items-center gap-1">
                                    {isRecommended && (
                                      <span className="rounded bg-[#2563EB]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#38BDF8]">
                                        Next
                                      </span>
                                    )}
                                    <span
                                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${badgeClass}`}
                                    >
                                      {(rec?.status || "not_started").replace("_", " ")}
                                    </span>
                                  </div>
                                </div>
                                <div className="mt-1 text-xs font-bold">{topic.title}</div>
                                {topic.objectives.length > 0 && (
                                  <div className="mt-1 text-[10px] line-clamp-2" style={{ color: "var(--text-muted)" }}>
                                    Subtopics: {topic.objectives.slice(0, 2).join(" • ")}
                                  </div>
                                )}
                                {topic.prerequisites.length > 0 && (
                                  <div className="mt-1 text-[10px] text-amber-400">
                                    Requires:{" "}
                                    {topic.prerequisites
                                      .map(
                                        (pid) =>
                                          journey.topics.find((t) => t.id === pid)?.title || pid
                                      )
                                      .join(", ")}
                                  </div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </aside>

          {/* Right Panel: Selected Topic Overview + Teaching (Step 4) + Practice (Step 5) */}
          <div className="space-y-6 lg:col-span-8 min-w-0">
            {/* Topic Header & Verified Evidence Banner */}
            <section className="master-card rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {activeTopic.examTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-[#2563EB]/15 px-2 py-0.5 text-[10px] font-semibold text-[#38BDF8]"
                      >
                        {tag}
                      </span>
                    ))}
                    <span className="rounded-md bg-[#A3E635]/15 px-2 py-0.5 text-[10px] font-semibold text-[#A3E635]">
                      {activeTopic.questions.length} Questions
                    </span>
                  </div>
                  <h2 className="mt-2 text-xl font-bold">{activeTopic.title}</h2>
                  <p className="mt-1 text-xs sm:text-sm" style={{ color: "var(--text-secondary)" }}>
                    {activeTopic.summary}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onAskTutor(activeTopic)}
                    className="master-card-elevated rounded-xl px-3 py-2 text-xs font-semibold hover:border-[#2563EB]"
                  >
                    Ask AI Tutor →
                  </button>
                </div>
              </div>

              {/* Learning Objectives (Subtopics) */}
              {activeTopic.objectives.length > 0 && (
                <div className="master-card-elevated rounded-xl p-3.5 text-xs space-y-1.5">
                  <div className="font-bold uppercase tracking-wider text-[10px] text-[#38BDF8]">
                    Learning Objectives &amp; Subtopics
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {activeTopic.objectives.map((obj, idx) => (
                      <div key={idx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A3E635]" />
                        <span>{obj}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {unmetPrereqs.length > 0 && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-300">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <div>
                    <strong>Prerequisite Warning:</strong> Mastery not yet verified for{" "}
                    {unmetPrereqs
                      .map((pid) => journey.topics.find((t) => t.id === pid)?.title || pid)
                      .join(", ")}
                    . You can still study this lesson or master prerequisites first.
                  </div>
                </div>
              )}

              {/* Evidence-Based Mastery Status Bar (Never fake-mastered by viewing lessons) */}
              <div className="master-card-elevated rounded-xl p-3.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold flex items-center gap-1.5">
                    <Award
                      className={`h-4 w-4 ${
                        activeMastery?.status === "mastered"
                          ? "text-[#A3E635]"
                          : "text-[#38BDF8]"
                      }`}
                    />
                    Verified Mastery Status:{" "}
                    <span
                      className={`capitalize font-bold ${
                        activeMastery?.status === "mastered"
                          ? "text-[#A3E635]"
                          : "text-[#38BDF8]"
                      }`}
                    >
                      {activeMastery?.status.replace("_", " ")}
                    </span>
                  </span>
                  <span style={{ color: "var(--text-muted)" }}>
                    Highest Tier: {activeMastery?.highestTierPassed || "None"} • Attempts:{" "}
                    {activeMastery?.attempts ?? 0} • Last Score:{" "}
                    {activeMastery?.lastScore ?? 0}%
                  </span>
                </div>
                <p className="mt-1" style={{ color: "var(--text-secondary)" }}>
                  {activeMastery?.evidenceSummary}
                </p>
              </div>
            </section>

            {/* STEP 4: AI Teaching Studio (shown cleanly in Step 3 & Step 4) */}
            {(activeStep === 3 || activeStep === 4) && (
              <section className="master-glass-readable rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#38BDF8]" />
                    Step 4: AI Teaching Interface &amp; Structured Notes
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveStep(5)}
                    className="master-btn-primary rounded-lg px-3 py-1.5 text-xs font-semibold"
                  >
                    Go to Practice &amp; Mastery →
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="master-card-elevated rounded-xl p-4 space-y-2.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#38BDF8]">
                      First-Principles Explanation
                    </div>
                    <p className="text-sm leading-relaxed">{activeTopic.lesson.intuition}</p>
                    <ul className="space-y-1.5 text-xs pt-1">
                      {activeTopic.lesson.coreConcepts.map((c, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A3E635]" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="master-card-elevated rounded-xl p-4 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
                      Worked Step-by-Step Example
                    </div>
                    <p className="text-xs font-semibold">
                      {activeTopic.lesson.workedExample.problem}
                    </p>
                    <ol className="list-decimal list-inside space-y-1 text-xs">
                      {activeTopic.lesson.workedExample.steps.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ol>
                    <div className="rounded-lg bg-[#A3E635]/10 px-3 py-1.5 text-xs font-semibold text-[#A3E635]">
                      Result: {activeTopic.lesson.workedExample.answer}
                    </div>
                    <p className="pt-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                      <strong>Common Misconception:</strong> {activeTopic.lesson.commonMistake}
                    </p>
                  </div>
                </div>

                {/* Live AI Follow-up Lesson Generator */}
                <div className="master-card-elevated rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold">
                      Personalized AI Explanation (Beginner → Advanced)
                    </div>
                    {lessonResult && (
                      <span className="rounded-full bg-[#2563EB]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#38BDF8]">
                        Provider: {lessonResult.provider}
                      </span>
                    )}
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      value={learnerQuestion}
                      onChange={(e) => setLearnerQuestion(e.target.value)}
                      placeholder="Ask a follow-up question on this lesson..."
                      className="master-input rounded-lg px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={adaptationNotes}
                      onChange={(e) => setAdaptationNotes(e.target.value)}
                      placeholder="Adaptation style (e.g. visual analogies, rigorous proof)"
                      className="master-input rounded-lg px-3 py-2 text-xs"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleGenerateLesson}
                    disabled={loadingLesson}
                    className="master-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-50"
                  >
                    {loadingLesson && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Generate Personalized Lesson
                  </button>

                  {lessonResult && (
                    <div className="master-card rounded-xl p-4 space-y-3">
                      <FormattedMessage content={lessonResult.explanation} dark={dark} />
                      <div className="rounded-lg bg-[#2563EB]/15 p-3 text-xs font-medium text-[#38BDF8]">
                        Check for Understanding: {lessonResult.checkForUnderstanding}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* STEP 5: Practice & Evidence-Based Mastery */}
            {(activeStep === 3 || activeStep === 5) && (
              <form onSubmit={handleSubmitQuiz} className="master-glass-readable rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold">
                      Step 5: Practice &amp; Mastery Verification ({activeTopic.questions.length} Qs)
                    </h3>
                    <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                      Score ≥ 70% with 0 hints to verify mastery on this difficulty tier.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {canRaiseDifficulty && (
                      <button
                        type="button"
                        onClick={handleRaiseDifficulty}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-500 transition"
                      >
                        <Flame className="h-3.5 w-3.5" />
                        Raise Difficulty Level
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {evalResult && (
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          evalResult.scorePercentage >= 70
                            ? "bg-[#A3E635]/15 text-[#A3E635]"
                            : "bg-rose-500/15 text-rose-400"
                        }`}
                      >
                        Score: {evalResult.scorePercentage}% ({evalResult.correctCount}/
                        {evalResult.totalQuestions})
                      </span>
                    )}
                  </div>
                </div>

                {/* Difficulty Selector Pills */}
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                  {DIFFICULTY_LEVELS.map((lvl) => {
                    const active = selectedDifficulty === lvl.tier;
                    return (
                      <button
                        key={lvl.tier}
                        type="button"
                        onClick={() => handleDifficultyChange(lvl.tier)}
                        title={lvl.description}
                        className={`rounded-xl border px-3 py-2 text-left transition ${
                          active
                            ? "border-[#2563EB] bg-[#2563EB]/20 text-[#38BDF8]"
                            : "master-card-elevated hover:border-[#2563EB]/60"
                        }`}
                      >
                        <div className="text-[11px] font-bold">{lvl.label}</div>
                        <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                          {difficultyCounts[lvl.tier]} questions
                        </div>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => handleDifficultyChange("all")}
                    className={`rounded-xl border px-3 py-2 text-left transition ${
                      selectedDifficulty === "all"
                        ? "border-[#2563EB] bg-[#2563EB]/20 text-[#38BDF8]"
                        : "master-card-elevated hover:border-[#2563EB]/60"
                    }`}
                  >
                    <div className="text-[11px] font-bold">All Levels Mixed</div>
                    <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                      {activeTopic.questions.length} questions
                    </div>
                  </button>
                </div>

                {/* Pagination & Batch Size Controls */}
                <div className="master-card-elevated flex flex-wrap items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span style={{ color: "var(--text-secondary)" }}>Questions per round:</span>
                    {[5, 10, 20, 0].map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setBatchSize(size);
                          setPageIndex(0);
                          setAnswers({});
                          setEvalResult(null);
                        }}
                        className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                          batchSize === size
                            ? "bg-[#2563EB] text-white"
                            : "border border-white/10"
                        }`}
                      >
                        {size === 0 ? "All" : size}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safePage === 0}
                      onClick={() => {
                        setPageIndex((p) => Math.max(0, p - 1));
                        setAnswers({});
                        setEvalResult(null);
                      }}
                      className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] font-semibold disabled:opacity-40"
                    >
                      ← Prev Set
                    </button>
                    <span style={{ color: "var(--text-muted)" }}>
                      Set {safePage + 1} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={safePage >= totalPages - 1}
                      onClick={() => {
                        setPageIndex((p) => Math.min(totalPages - 1, p + 1));
                        setAnswers({});
                        setEvalResult(null);
                      }}
                      className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] font-semibold disabled:opacity-40"
                    >
                      Next Set →
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {visibleQuestions.map((q, qIdx) => {
                    const fb = evalResult?.feedback.find((f) => f.questionId === q.id);
                    const globalNum = safePage * effectiveBatch + qIdx + 1;
                    return (
                      <div key={q.id} className="master-card-elevated rounded-xl p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#38BDF8] uppercase">
                            Q{globalNum} • {q.tier} Tier
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedHints((h) => ({ ...h, [q.id]: true }))
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-white/15 px-2 py-0.5 text-[11px] font-medium"
                          >
                            <Lightbulb className="h-3 w-3 text-amber-400" />
                            {revealedHints[q.id] ? "Hint Used" : "Show Hint"}
                          </button>
                        </div>

                        <p className="text-sm font-medium">{q.prompt}</p>

                        {revealedHints[q.id] && (
                          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-300">
                            Hint: {q.hint}
                          </div>
                        )}

                        <div className="grid gap-2 sm:grid-cols-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = answers[q.id] === optIdx;
                            return (
                              <label
                                key={optIdx}
                                className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs transition ${
                                  selected
                                    ? "border-[#2563EB] bg-[#2563EB]/20 font-semibold"
                                    : "border-white/10 hover:border-[#2563EB]/50"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={q.id}
                                  checked={selected}
                                  onChange={() =>
                                    setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                  }
                                  className="accent-[#2563EB]"
                                />
                                <span>{opt}</span>
                              </label>
                            );
                          })}
                        </div>

                        {fb && (
                          <div
                            className={`rounded-lg border p-3 text-xs ${
                              fb.isCorrect
                                ? "border-[#A3E635]/40 bg-[#A3E635]/10 text-[#A3E635]"
                                : "border-rose-500/40 bg-rose-500/10 text-rose-300"
                            }`}
                          >
                            <div className="font-semibold flex items-center gap-1.5">
                              {fb.isCorrect ? (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              ) : (
                                <HelpCircle className="h-3.5 w-3.5" />
                              )}
                              {fb.isCorrect ? "Verified Correct" : "Needs Review"}
                            </div>
                            <p className="mt-1">{fb.explanation}</p>
                            {!fb.isCorrect && (
                              <p className="mt-1 opacity-90">
                                <strong>Misconception Fix:</strong> {fb.misconceptionNote}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <button
                  type="submit"
                  disabled={submittingQuiz}
                  className="master-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-50"
                >
                  {submittingQuiz && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Submit Practice &amp; Update Mastery Evidence
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
