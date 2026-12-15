"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  Calculator,
  CalendarCheck,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  ExternalLink,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Layers,
  Library,
  Loader2,
  Lock,
  LockOpen,
  Moon,
  Palette,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  Volume2,
} from "lucide-react";
import { ACADEMIC_BANDS, getAcademicBand } from "@/lib/academicLadder";
import { DRIVE_SUBJECT_NOTES, GEMINI_FREE_NOTES, VAULT_SUBJECT_NOTES, type SubjectNoteEntry } from "@/lib/subjectNotesKB";
import {
  ALL_MASTER_AI_VOICES,
  isFemaleVoiceId,
  selectBestFemaleVoice,
  selectBestMaleVoice,
  type MasterAiVoiceId,
} from "@/lib/maleVoice";
import {
  SPEECH_LANGUAGES,
  UI_PALETTES,
  readTutorPrefs,
  readUserKeys,
  writeTutorPrefs,
  writeUserKeys,
  type SpeechLanguage,
  type UiPaletteId,
} from "@/lib/tutorPrefs";
import {
  DIFFICULTY_LEVELS,
  type AcademicLevelId,
  type AiEngineChoice,
  type AssessmentQuestion,
  type ExamProfile,
  type LearningJourney,
  type MockExamAttempt,
  type ProviderAvailability,
  type QuestionTier,
  type StudyTask,
  type SubjectKey,
} from "@/lib/types";
import type { TemplateSummary } from "./DashboardView";

const DRIVE_FOLDER_URL =
  "https://drive.google.com/drive/u/0/mobile/folders/1z0XOzIMNnNle8DgwU3SfiUeEKCiNpjge?usp=sharing";

/* ------------------------------------------------------------------ */
/* 1. MY LEARNING VIEW                                                */
/* ------------------------------------------------------------------ */
export function MyLearningView({
  journeys,
  templates,
  onSelectJourney,
  onStartTemplate,
  onOpenSolver,
}: {
  journeys: LearningJourney[];
  templates: TemplateSummary[];
  onSelectJourney: (journeyId: string) => void;
  onStartTemplate: (key: SubjectKey) => Promise<void>;
  onOpenSolver: () => void;
}) {
  const [startingKey, setStartingKey] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <section className="master-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#38BDF8]" />
              My Learning Paths ({journeys.length})
            </h1>
            <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
              Resume any enrolled subject roadmap or start a fresh verified preset track.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSolver}
            className="master-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition"
          >
            <Calculator className="h-4 w-4" />
            Open Universal Problem Solver
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {journeys.map((j) => {
            const mastered = Object.values(j.mastery).filter(
              (m) => m.status === "mastered"
            ).length;
            const total = Math.max(1, j.topics.length);
            const pct = Math.round((mastered / total) * 100);
            const nextTopicId =
              j.recommendedOrder.find(
                (id) => j.mastery[id]?.status !== "mastered"
              ) || j.recommendedOrder[0];
            const nextTopic = j.topics.find((t) => t.id === nextTopicId);

            return (
              <div key={j.id} className="master-card-elevated flex flex-col justify-between rounded-xl p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold">{j.subject}</span>
                    <span className="rounded-md bg-[#2563EB]/15 px-2 py-0.5 text-[10px] font-semibold capitalize text-[#38BDF8]">
                      {j.learnerLevel}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs" style={{ color: "var(--text-secondary)" }}>
                    {j.goal}
                  </p>
                  {nextTopic && (
                    <div className="mt-3 rounded-lg border border-white/5 bg-black/15 px-3 py-2 text-[11px]">
                      <span style={{ color: "var(--text-muted)" }}>Next Recommended: </span>
                      <span className="font-semibold">{nextTopic.title}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 space-y-2.5">
                  <div className="flex justify-between text-xs">
                    <span style={{ color: "var(--text-secondary)" }}>Evidence Mastery</span>
                    <span className="font-semibold text-[#A3E635]">
                      {mastered}/{j.topics.length} topics ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700/40">
                    <div
                      className="h-full rounded-full bg-[#A3E635] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectJourney(j.id)}
                    className="master-btn-primary w-full rounded-lg py-2 text-xs font-semibold transition"
                  >
                    Continue in AI Mastery →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="master-card rounded-2xl p-6">
        <h2 className="text-base font-bold">Launch a Pre-Set Subject Roadmap</h2>
        <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
          All 10 structured STEM &amp; B.Tech curricula with topological prerequisite ordering and 100+ tiered questions per topic.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {templates.map((tpl) => (
            <button
              key={tpl.key}
              type="button"
              disabled={startingKey === tpl.key}
              onClick={async () => {
                setStartingKey(tpl.key);
                try {
                  await onStartTemplate(tpl.key);
                } finally {
                  setStartingKey(null);
                }
              }}
              className="master-card-elevated rounded-xl p-3.5 text-left transition hover:border-[#2563EB] disabled:opacity-50"
            >
              <div className="text-xs font-bold">{tpl.title}</div>
              <div className="mt-0.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
                {tpl.topicCount} topics • {tpl.badge}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. ASSESSMENTS VIEW (Quick Topic Diagnostic & Practice Launcher)   */
/* ------------------------------------------------------------------ */
export function AssessmentsView({
  journeys,
  onJourneyUpdated,
  onOpenMastery,
}: {
  journeys: LearningJourney[];
  onJourneyUpdated: () => Promise<void>;
  onOpenMastery: (journeyId: string) => void;
}) {
  const [journeyId, setJourneyId] = useState(journeys[0]?.id || "");
  const activeJourney = journeys.find((j) => j.id === journeyId) || journeys[0];
  const [topicId, setTopicId] = useState(activeJourney?.topics[0]?.id || "");
  const activeTopic =
    activeJourney?.topics.find((t) => t.id === topicId) || activeJourney?.topics[0];
  const [difficulty, setDifficulty] = useState<QuestionTier | "all">("foundation");
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loadingQs, setLoadingQs] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    scorePercentage: number;
    correctCount: number;
    totalQuestions: number;
    feedback: Array<{
      questionId: string;
      isCorrect: boolean;
      explanation: string;
      misconceptionNote: string;
    }>;
  } | null>(null);

  async function generateBatch() {
    if (!activeJourney || !activeTopic) return;
    setLoadingQs(true);
    setFeedback(null);
    setAnswers({});
    try {
      const res = await fetch("/api/v1/assessments/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          journeyId: activeJourney.id,
          topicId: activeTopic.id,
          difficulty,
          limit: 5,
        }),
      });
      const data = (await res.json()) as { questions?: AssessmentQuestion[] };
      if (res.ok) {
        setQuestions(data.questions || []);
      }
    } finally {
      setLoadingQs(false);
    }
  }

  async function submitBatch(e: React.FormEvent) {
    e.preventDefault();
    if (!activeJourney || !activeTopic || questions.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/assessments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          journeyId: activeJourney.id,
          topicId: activeTopic.id,
          answers,
          hintsUsed: 0,
          questionIds: questions.map((q) => q.id),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setFeedback(data);
        await onJourneyUpdated();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="master-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-[#38BDF8]" />
              Evidence-Based Assessments
            </h1>
            <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
              Launch focused 5-question independent checks. Results update real topic mastery evidence.
            </p>
          </div>
          {activeJourney && (
            <button
              type="button"
              onClick={() => onOpenMastery(activeJourney.id)}
              className="rounded-xl border border-[#2563EB]/40 bg-[#2563EB]/10 px-3 py-1.5 text-xs font-semibold text-[#38BDF8]"
            >
              Open Full Topic in AI Mastery →
            </button>
          )}
        </div>

        <div className="grid gap-3 md:grid-cols-4">
          <select
            aria-label="Assessment subject"
            value={activeJourney?.id || ""}
            onChange={(e) => {
              const nextJ = journeys.find((j) => j.id === e.target.value);
              setJourneyId(e.target.value);
              setTopicId(nextJ?.topics[0]?.id || "");
              setQuestions([]);
              setFeedback(null);
            }}
            className="master-input rounded-xl px-3 py-2 text-xs"
          >
            {journeys.map((j) => (
              <option key={j.id} value={j.id}>
                {j.subject}
              </option>
            ))}
          </select>

          <select
            aria-label="Assessment topic"
            value={activeTopic?.id || ""}
            onChange={(e) => {
              setTopicId(e.target.value);
              setQuestions([]);
              setFeedback(null);
            }}
            className="master-input rounded-xl px-3 py-2 text-xs"
          >
            {(activeJourney?.topics || []).map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Assessment difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as QuestionTier | "all")}
            className="master-input rounded-xl px-3 py-2 text-xs"
          >
            {DIFFICULTY_LEVELS.map((d) => (
              <option key={d.tier} value={d.tier}>
                {d.label}
              </option>
            ))}
            <option value="all">All Levels Mixed</option>
          </select>

          <button
            type="button"
            disabled={loadingQs || !activeTopic}
            onClick={() => void generateBatch()}
            className="master-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
          >
            {loadingQs && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Start Assessment
          </button>
        </div>
      </section>

      {questions.length > 0 && (
        <form onSubmit={submitBatch} className="master-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold">
              {activeTopic?.title} — {questions.length} Independent Questions
            </h2>
            {feedback && (
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  feedback.scorePercentage >= 70
                    ? "bg-[#A3E635]/15 text-[#A3E635]"
                    : "bg-amber-500/15 text-amber-400"
                }`}
              >
                {feedback.scorePercentage}% ({feedback.correctCount}/{feedback.totalQuestions})
              </span>
            )}
          </div>

          <div className="space-y-3">
            {questions.map((q, idx) => {
              const fb = feedback?.feedback.find((f) => f.questionId === q.id);
              return (
                <div key={q.id} className="master-card-elevated rounded-xl p-4 space-y-2.5">
                  <div className="text-xs font-bold text-[#38BDF8]">
                    Question {idx + 1} • {q.tier.toUpperCase()}
                  </div>
                  <p className="text-sm font-medium">{q.prompt}</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => (
                      <label
                        key={optIdx}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                          answers[q.id] === optIdx
                            ? "border-[#2563EB] bg-[#2563EB]/15 font-semibold"
                            : "border-white/10"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`assess-${q.id}`}
                          checked={answers[q.id] === optIdx}
                          onChange={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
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
                        {fb.isCorrect ? "Verified Correct" : "Misconception Check"}
                      </div>
                      <p className="mt-1">{fb.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="master-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-50"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Submit Independent Answers
          </button>
        </form>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. STUDY PLANNER VIEW                                              */
/* ------------------------------------------------------------------ */
export function StudyPlannerView({
  studyTasks,
  dailyGoalMinutes,
  minutesStudiedToday,
  journeys,
  onToggleTask,
  onOpenTopicInMastery,
}: {
  studyTasks: StudyTask[];
  dailyGoalMinutes: number;
  minutesStudiedToday: number;
  journeys: LearningJourney[];
  onToggleTask: (taskId: string) => Promise<void>;
  onOpenTopicInMastery: (journeyId: string) => void;
}) {
  const pct = Math.min(100, Math.round((minutesStudiedToday / Math.max(1, dailyGoalMinutes)) * 100));
  const weakTopics = journeys.flatMap((j) =>
    j.topics
      .filter((t) => {
        const rec = j.mastery[t.id];
        return rec?.status === "needs_revision" || (rec?.attempts > 0 && rec.lastScore < 70);
      })
      .map((t) => ({ journey: j, topic: t, rec: j.mastery[t.id] }))
  );

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <section className="master-card rounded-2xl p-6 lg:col-span-7 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-[#38BDF8]" />
            Daily Study Schedule ({studyTasks.filter((t) => t.completed).length}/{studyTasks.length})
          </h1>
          <span className="text-xs font-semibold text-[#A3E635]">
            {minutesStudiedToday} / {dailyGoalMinutes} min ({pct}%)
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-700/40">
          <div
            className="h-full rounded-full bg-[#A3E635] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="space-y-2.5">
          {studyTasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => void onToggleTask(task.id)}
              className="master-card-elevated flex w-full items-start gap-3 rounded-xl p-3.5 text-left transition hover:border-[#2563EB]"
            >
              {task.completed ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#A3E635]" />
              ) : (
                <Circle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--text-muted)" }} />
              )}
              <div className="flex-1">
                <div className={`text-xs font-semibold ${task.completed ? "line-through opacity-60" : ""}`}>
                  {task.title}
                </div>
                <div className="mt-0.5 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                  {task.dueLabel} • {task.durationMinutes} min
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="master-card rounded-2xl p-6 lg:col-span-5 space-y-4">
        <h2 className="text-base font-bold flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-400" />
          Priority Revision Queue
        </h2>
        {weakTopics.length === 0 ? (
          <div className="master-card-elevated rounded-xl p-4 text-xs" style={{ color: "var(--text-secondary)" }}>
            No weak topics flagged yet from your verified assessments. Complete diagnostic checks in AI Mastery to populate targeted revision blocks.
          </div>
        ) : (
          <div className="space-y-2.5">
            {weakTopics.map(({ journey, topic, rec }) => (
              <div key={`${journey.id}-${topic.id}`} className="master-card-elevated rounded-xl p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>{topic.title}</span>
                  <span className="text-amber-400">{rec.lastScore}%</span>
                </div>
                <div className="mt-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                  {journey.subject} • {rec.attempts} attempt(s)
                </div>
                <button
                  type="button"
                  onClick={() => onOpenTopicInMastery(journey.id)}
                  className="mt-2 text-[11px] font-semibold text-[#38BDF8] hover:underline"
                >
                  Review in AI Mastery →
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. MY PROGRESS VIEW                                                */
/* ------------------------------------------------------------------ */
export function MyProgressView({
  journeys,
  examAttempts,
  streakDays,
}: {
  journeys: LearningJourney[];
  examAttempts: MockExamAttempt[];
  streakDays: number;
}) {
  const allRecords = journeys.flatMap((j) =>
    j.topics.map((t) => ({
      journeySubject: j.subject,
      topicTitle: t.title,
      rec: j.mastery[t.id],
    }))
  );
  const masteredCount = allRecords.filter((r) => r.rec?.status === "mastered").length;
  const assessedCount = allRecords.filter((r) => (r.rec?.attempts ?? 0) > 0).length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="master-card rounded-2xl p-5">
          <div className="text-xs" style={{ color: "var(--text-secondary)" }}>Verified Topics Mastered</div>
          <div className="mt-1 text-2xl font-bold text-[#A3E635]">
            {masteredCount} / {allRecords.length}
          </div>
        </div>
        <div className="master-card rounded-2xl p-5">
          <div className="text-xs" style={{ color: "var(--text-secondary)" }}>Topics Assessed Independently</div>
          <div className="mt-1 text-2xl font-bold text-[#38BDF8]">
            {assessedCount}
          </div>
        </div>
        <div className="master-card rounded-2xl p-5">
          <div className="text-xs" style={{ color: "var(--text-secondary)" }}>Recorded Mock Attempts &amp; Streak</div>
          <div className="mt-1 text-2xl font-bold">
            {examAttempts.length} mocks • {streakDays}d streak
          </div>
        </div>
      </div>

      <section className="master-card rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-[#38BDF8]" />
          Subject Mastery Telemetry (Backend Verified)
        </h2>
        <div className="space-y-3">
          {journeys.map((j) => {
            const mastered = Object.values(j.mastery).filter((m) => m.status === "mastered").length;
            const total = Math.max(1, j.topics.length);
            const pct = Math.round((mastered / total) * 100);
            return (
              <div key={j.id} className="master-card-elevated rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>{j.subject}</span>
                  <span className="text-[#A3E635]">
                    {mastered}/{j.topics.length} mastered ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-700/40">
                  <div className="h-full rounded-full bg-[#2563EB]" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="master-card rounded-2xl p-6 space-y-3">
        <h2 className="text-base font-bold flex items-center gap-2">
          <Award className="h-4 w-4 text-[#A3E635]" />
          Mock Exam History ({examAttempts.length})
        </h2>
        {examAttempts.length === 0 ? (
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            No mock examinations submitted yet. Visit Exam Preparation to take a timed mock test.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {examAttempts.map((a) => (
              <div key={a.id} className="master-card-elevated rounded-xl p-4 text-xs">
                <div className="flex justify-between font-bold">
                  <span>{a.examId}</span>
                  <span className={a.passed ? "text-[#A3E635]" : "text-amber-400"}>
                    {a.scorePercentage}% ({a.correctCount}/{a.totalQuestions})
                  </span>
                </div>
                <div className="mt-1" style={{ color: "var(--text-secondary)" }}>
                  Weak topics: {a.weakTopicIds.length} • Shared Mastery Credits: {a.sharedMasteryCredits.length}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. MY LIBRARY VIEW (B.Tech Drive Notes + Class 6–Ph.D Explorer)    */
/* ------------------------------------------------------------------ */
export function MyLibraryView({
  onStartTemplate,
  onStartAcademicCourse,
  onCreateCustomJourney,
  onSolveProblem,
  onOpenTutor,
}: {
  onStartTemplate: (key: SubjectKey) => Promise<void>;
  onStartAcademicCourse?: (
    bandId: AcademicLevelId,
    subjectId: string
  ) => Promise<void>;
  onCreateCustomJourney: (
    subject: string,
    level: "beginner" | "intermediate" | "advanced",
    goal: string
  ) => Promise<void>;
  onSolveProblem: (level: AcademicLevelId, domain: string, problem: string) => void;
  onOpenTutor?: () => void;
}) {
  const [bandId, setBandId] = useState<AcademicLevelId>("btech");
  const [courseSearch, setCourseSearch] = useState("");
  const [showDriveNotes, setShowDriveNotes] = useState(false);
  const [selectedDriveNoteId, setSelectedDriveNoteId] = useState<string>(
    VAULT_SUBJECT_NOTES[0]?.id || ""
  );
  const [startingId, setStartingId] = useState<string | null>(null);
  const band = getAcademicBand(bandId);

  const normalizedSearch = courseSearch.trim().toLowerCase();
  const visibleSubjects = band.subjects.filter((sub) => {
    if (!normalizedSearch) return true;
    return (
      sub.name.toLowerCase().includes(normalizedSearch) ||
      sub.domain.toLowerCase().includes(normalizedSearch) ||
      sub.goal.toLowerCase().includes(normalizedSearch) ||
      sub.concepts.some((c) => c.toLowerCase().includes(normalizedSearch))
    );
  });

  const activeDriveNote: SubjectNoteEntry | undefined =
    VAULT_SUBJECT_NOTES.find((n) => n.id === selectedDriveNoteId) ||
    VAULT_SUBJECT_NOTES[0];

  async function launchSubjectRoadmap(sub: (typeof band.subjects)[number]) {
    setStartingId(sub.id);
    try {
      if (onStartAcademicCourse) {
        await onStartAcademicCourse(band.id, sub.id);
      } else if (sub.linkedTemplateKey) {
        await onStartTemplate(sub.linkedTemplateKey);
      } else {
        await onCreateCustomJourney(sub.name, sub.recommendedLevel, sub.goal);
      }
    } finally {
      setStartingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="master-card relative overflow-hidden rounded-3xl p-5 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1"
          style={{
            background:
              "linear-gradient(90deg, var(--accent-mint), var(--accent-blue), var(--accent-neon-blue))",
          }}
        />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[rgba(var(--accent-rgb),0.12)] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-mint)]">
              <Sparkles className="h-3 w-3" />
              Complete Curriculum Studio • Class 6 → UG → PG → Ph.D
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold flex items-center gap-2.5">
              <Library className="h-5 w-5 text-[var(--accent-mint)] shrink-0" />
              Academic Degrees, Drive Notes &amp; 108+ MCQ Banks
            </h1>
            <p className="text-xs sm:text-[13px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Every degree track opens a full multi-topic roadmap with synced Google Drive notes, AI Tutor grounding, and 108+ tiered MCQs per topic across Foundation, Application, Synthesis &amp; Challenge modes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowDriveNotes((v) => !v)}
              className="master-card-elevated inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-mint)] hover:brightness-110"
            >
              <BookOpen className="h-3.5 w-3.5" />
              {showDriveNotes
                ? "Hide Notes Vault"
                : `Drive + Gemini Free Notes (${VAULT_SUBJECT_NOTES.length})`}
            </button>
            <a
              href={DRIVE_FOLDER_URL}
              target="_blank"
              rel="noreferrer"
              className="master-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              Open Google Drive
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="master-card-elevated rounded-xl px-3.5 py-2.5">
            <div className="font-mono text-base font-bold text-[var(--accent-mint)]">28</div>
            <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
              Full Curated Subjects
            </div>
          </div>
          <div className="master-card-elevated rounded-xl px-3.5 py-2.5">
            <div className="font-mono text-base font-bold text-[var(--accent-neon-blue)]">108+</div>
            <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
              MCQs Per Every Topic
            </div>
          </div>
          <div className="master-card-elevated rounded-xl px-3.5 py-2.5">
            <div className="font-mono text-base font-bold text-[var(--accent-lime)]">
              {DRIVE_SUBJECT_NOTES.length} + {GEMINI_FREE_NOTES.length}
            </div>
            <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
              Drive + Gemini Free Notes
            </div>
          </div>
          <div className="master-card-elevated rounded-xl px-3.5 py-2.5">
            <div className="font-mono text-base font-bold">Class 6 → Ph.D</div>
            <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
              Adaptive Difficulty Ladder
            </div>
          </div>
        </div>
      </section>

      {showDriveNotes && activeDriveNote && (
        <section className="master-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[var(--accent-mint)]">
                Google Drive + Gemini Free-Tier Study Notes Vault
              </h2>
              <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                Browse synced Google Drive subject packs and Free-Tier Google Gemini notes — indexed live inside AI Tutor.
              </p>
            </div>
            {onOpenTutor && (
              <button
                type="button"
                onClick={onOpenTutor}
                className="master-btn-primary rounded-xl px-3.5 py-2 text-xs font-semibold"
              >
                Ask AI Tutor About These Notes →
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {VAULT_SUBJECT_NOTES.map((note) => {
              const selected = note.id === activeDriveNote.id;
              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => setSelectedDriveNoteId(note.id)}
                  className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
                    selected
                      ? "master-btn-primary border-transparent"
                      : "border-white/15 hover:border-[var(--border-strong)]"
                  }`}
                >
                  {note.courseCode || note.subject.split("(")[0].trim()}
                </button>
              );
            })}
          </div>

          <div className="master-card-elevated rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold">{activeDriveNote.subject}</div>
              <span className="rounded-full border border-[var(--border-strong)] bg-[rgba(var(--accent-rgb),0.1)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--accent-mint)]">
                {activeDriveNote.driveFolder || `Google Gemini Free Tier (${activeDriveNote.geminiModel || "gemini-3.5-flash-lite"})`}
              </span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {activeDriveNote.summary}
            </p>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1.5">
                <div className="font-mono text-[10px] font-bold uppercase text-[var(--accent-mint)]">
                  Core Syllabus Points
                </div>
                <ul className="space-y-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                  {activeDriveNote.keyPoints.map((pt, i) => (
                    <li key={i} className="leading-relaxed">• {pt}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-1.5">
                <div className="font-mono text-[10px] font-bold uppercase text-[var(--accent-neon-blue)]">
                  Key Formulas &amp; Theorems
                </div>
                <ul className="space-y-1 font-mono text-[11px]" style={{ color: "var(--text-primary)" }}>
                  {activeDriveNote.formulasAndTheorems.map((fm, i) => (
                    <li key={i} className="rounded-lg bg-black/25 px-2.5 py-1.5">{fm}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-strong)] bg-[rgba(var(--accent-rgb),0.08)] px-3.5 py-2.5 text-xs">
              <span className="font-bold text-[var(--accent-mint)] mr-1.5">Worked Example:</span>
              {activeDriveNote.workedExample}
            </div>
          </div>
        </section>
      )}

      <section className="master-card rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {ACADEMIC_BANDS.map((b) => {
              const active = b.id === bandId;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBandId(b.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "master-btn-primary border-transparent shadow-[var(--shadow-blue-glow)]"
                      : "border-white/15 hover:border-[var(--border-strong)]"
                  }`}
                >
                  {b.shortLabel}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={courseSearch}
            onChange={(e) => setCourseSearch(e.target.value)}
            placeholder={`Filter ${band.shortLabel} courses or concepts...`}
            aria-label="Filter courses or concepts"
            className="master-input w-full lg:w-64 rounded-xl px-3.5 py-2 text-base sm:text-xs"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {visibleSubjects.map((sub) => {
            const totalSubMcqs = sub.concepts.length * 108;
            const busy = startingId === sub.id;
            return (
              <div
                key={sub.id}
                className="master-card-elevated relative overflow-hidden rounded-2xl p-4 sm:p-5 space-y-3.5 transition hover:border-[var(--border-strong)]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-80"
                  style={{
                    background:
                      "linear-gradient(90deg, var(--accent-mint), var(--accent-blue))",
                  }}
                />
                <div className="flex items-start justify-between gap-2">
                  <span className="font-display text-sm sm:text-[15px] font-bold leading-snug">
                    {sub.name}
                  </span>
                  <span className="shrink-0 rounded-full border border-[var(--border-strong)] bg-[rgba(var(--accent-rgb),0.1)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--accent-mint)]">
                    {sub.domain}
                  </span>
                </div>

                <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {sub.goal}
                </p>

                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-[var(--accent-neon-blue)]">
                  <span className="rounded-md bg-white/5 px-2 py-0.5">
                    {sub.concepts.length} Topic Modules
                  </span>
                  <span className="rounded-md bg-white/5 px-2 py-0.5">
                    {totalSubMcqs}+ Verified MCQs
                  </span>
                  <span className="rounded-md bg-white/5 px-2 py-0.5 uppercase">
                    {sub.recommendedLevel}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {sub.concepts.map((c) => (
                    <span
                      key={c}
                      className="rounded-lg border border-white/12 bg-black/15 px-2.5 py-1 text-[10px] leading-tight"
                    >
                      {c}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void launchSubjectRoadmap(sub)}
                    className="master-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-[11px] font-semibold disabled:opacity-60"
                  >
                    {busy && <Loader2 className="h-3 w-3 animate-spin" />}
                    Open Full Roadmap
                  </button>
                  <button
                    type="button"
                    onClick={() => onSolveProblem(band.id, sub.domain, sub.sampleProblem)}
                    className="min-h-[38px] rounded-xl border border-white/15 px-3.5 py-1.5 text-[11px] font-semibold transition hover:border-[var(--border-strong)]"
                  >
                    Solve Sample Problem
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. PROFILE, VOICE, AI ENGINES, FIREWALL & SETTINGS VIEW            */
/* ------------------------------------------------------------------ */
interface FirewallTelemetrySummary {
  active: boolean;
  mode: string;
  totalInspected: number;
  blockedRequests: number;
  rateLimitedRequests: number;
  protections: Array<{ id: string; label: string; detail: string }>;
}

export function ProfileSettingsView({
  learnerName,
  dailyGoalMinutes,
  dark,
  geminiConfigured = false,
  geminiModel,
  providers,
  pinProtected = false,
  onToggleTheme,
  onProfileSaved,
  onOpenUserAccess,
}: {
  learnerName: string;
  dailyGoalMinutes: number;
  dark: boolean;
  geminiConfigured?: boolean;
  geminiModel?: string;
  providers: ProviderAvailability[];
  pinProtected?: boolean;
  onToggleTheme: () => void;
  onProfileSaved: () => Promise<void>;
  onOpenUserAccess?: () => void;
}) {
  const [nameInput, setNameInput] = useState(learnerName);
  const [goalInput, setGoalInput] = useState(dailyGoalMinutes);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [accessPinDraft, setAccessPinDraft] = useState("");
  const [accessLockStatus, setAccessLockStatus] = useState<string | null>(null);
  const [accessLockBusy, setAccessLockBusy] = useState(false);

  // Voice & AI Engine Preferences (moved from AI Tutor panel into Settings)
  const [masterVoiceId, setMasterVoiceId] = useState<MasterAiVoiceId>("Kore");
  const [speechRate, setSpeechRate] = useState(1.0);
  const [voiceLang, setVoiceLang] = useState<SpeechLanguage>("en-IN");
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [handsFree, setHandsFree] = useState(true);
  const [preferredProvider, setPreferredProvider] = useState<AiEngineChoice>("auto");
  const [uiPalette, setUiPalette] = useState<UiPaletteId>("aether-sapphire");
  const [testingVoice, setTestingVoice] = useState(false);
  const [voiceStatusNote, setVoiceStatusNote] = useState<string | null>(null);

  // BYOK Groq & ChatGPT Keys + Passkey Vault Gate + Live Provider Verification
  const [showKeyPanel, setShowKeyPanel] = useState(false);
  const [vaultPasskeySet, setVaultPasskeySet] = useState<boolean>(false);
  const [vaultResetMode, setVaultResetMode] = useState<boolean>(false);
  const [vaultUnlocked, setVaultUnlocked] = useState<boolean>(false);
  const [vaultPasskeyInput, setVaultPasskeyInput] = useState("");
  const [vaultConfirmInput, setVaultConfirmInput] = useState("");
  const [vaultBusy, setVaultBusy] = useState(false);
  const [vaultError, setVaultError] = useState<string | null>(null);
  const [showRevealKeys, setShowRevealKeys] = useState(false);
  const [serverFingerprints, setServerFingerprints] = useState<
    Array<{ id: string; label: string; masked: string; configured: boolean }>
  >([]);
  const [groqKey, setGroqKey] = useState("");
  const [draftGroqKey, setDraftGroqKey] = useState("");
  const [chatgptKey, setChatgptKey] = useState("");
  const [draftChatGptKey, setDraftChatGptKey] = useState("");
  const [verifyingKeys, setVerifyingKeys] = useState(false);
  const [keyVerifyNote, setKeyVerifyNote] = useState<string | null>(null);

  // Live Firewall Shield Telemetry
  const [firewallInfo, setFirewallInfo] = useState<FirewallTelemetrySummary | null>(
    null
  );

  useEffect(() => {
    const prefs = readTutorPrefs();
    setMasterVoiceId(prefs.masterVoiceId);
    setSpeechRate(prefs.speechRate);
    setVoiceLang(prefs.voiceLang);
    setAutoSpeak(prefs.autoSpeak);
    setHandsFree(prefs.handsFree);
    setPreferredProvider(prefs.preferredProvider);
    setUiPalette(prefs.uiPalette);
    const keys = readUserKeys();
    setGroqKey(keys.groq);
    setDraftGroqKey(keys.groq);
    setChatgptKey(keys.chatgpt);
    setDraftChatGptKey(keys.chatgpt);

    fetch("/api/v1/security")
      .then((r) => (r.ok ? (r.json() as Promise<FirewallTelemetrySummary>) : null))
      .then((data) => {
        if (data) setFirewallInfo(data);
      })
      .catch(() => {});

    fetch("/api/v1/security/vault")
      .then((r) => (r.ok ? (r.json() as Promise<{ passkeySet?: boolean }>) : null))
      .then((data) => {
        if (data && typeof data.passkeySet === "boolean") {
          setVaultPasskeySet(data.passkeySet);
        }
      })
      .catch(() => {});
  }, []);

  async function handleVaultSetup() {
    if (vaultPasskeyInput.trim().length < 6) {
      setVaultError("Passkey must be at least 6 characters.");
      return;
    }
    if (vaultPasskeyInput !== vaultConfirmInput) {
      setVaultError("Passkeys do not match.");
      return;
    }
    setVaultBusy(true);
    setVaultError(null);
    try {
      const res = await fetch("/api/v1/security/vault", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "setup", passkey: vaultPasskeyInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVaultError(data.error || "Unable to create passkey.");
        return;
      }
      setVaultPasskeySet(true);
      setVaultUnlocked(true);
      setServerFingerprints(Array.isArray(data.fingerprints) ? data.fingerprints : []);
      setVaultPasskeyInput("");
      setVaultConfirmInput("");
    } catch {
      setVaultError("Network error while configuring passkey vault.");
    } finally {
      setVaultBusy(false);
    }
  }

  async function handleVaultUnlock() {
    if (!vaultPasskeyInput.trim()) {
      setVaultError("Enter your vault passkey to reveal API keys.");
      return;
    }
    setVaultBusy(true);
    setVaultError(null);
    try {
      const res = await fetch("/api/v1/security/vault", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", passkey: vaultPasskeyInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVaultError(data.error || "Invalid passkey.");
        return;
      }
      setVaultUnlocked(true);
      setServerFingerprints(Array.isArray(data.fingerprints) ? data.fingerprints : []);
      setVaultPasskeyInput("");
    } catch {
      setVaultError("Network error while verifying passkey.");
    } finally {
      setVaultBusy(false);
    }
  }

  function handleLockVault() {
    setVaultUnlocked(false);
    setVaultResetMode(false);
    setShowRevealKeys(false);
    setServerFingerprints([]);
    setVaultPasskeyInput("");
    setVaultConfirmInput("");
    setVaultError(null);
  }

  async function handleVaultReset() {
    if (vaultPasskeyInput.trim().length < 6) {
      setVaultError("New passkey must be at least 6 characters.");
      return;
    }
    if (vaultPasskeyInput !== vaultConfirmInput) {
      setVaultError("New passkeys do not match.");
      return;
    }
    setVaultBusy(true);
    setVaultError(null);
    try {
      const res = await fetch("/api/v1/security/vault", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-masterai-client": "masterai-studio",
        },
        body: JSON.stringify({ action: "reset", passkey: vaultPasskeyInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVaultError(data.error || "Unable to reset vault passkey.");
        return;
      }
      setVaultPasskeySet(true);
      setVaultResetMode(false);
      setVaultUnlocked(true);
      setServerFingerprints(Array.isArray(data.fingerprints) ? data.fingerprints : []);
      setVaultPasskeyInput("");
      setVaultConfirmInput("");
    } catch {
      setVaultError("Network error while resetting passkey vault.");
    } finally {
      setVaultBusy(false);
    }
  }

  const groqConfigured =
    Boolean(groqKey.trim()) ||
    Boolean(providers.find((p) => p.id === "groq")?.configured);

  const chatgptConfigured =
    Boolean(chatgptKey.trim()) ||
    Boolean(providers.find((p) => p.id === "chatgpt")?.configured);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedBanner(null);
    try {
      const res = await fetch("/api/v1/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          learnerName: nameInput.trim(),
          dailyGoalMinutes: Number(goalInput),
        }),
      });
      if (res.ok) {
        await onProfileSaved();
        setSavedBanner("Profile and daily goal saved to backend store.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleTestVoiceInSettings() {
    setTestingVoice(true);
    setVoiceStatusNote("Testing MASTER AI studio voice...");
    const sample =
      "Hi, I am your MASTER AI tutor. Your voice, language, and speed settings are active.";
    try {
      const res = await fetch("/api/v1/tutor/speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sample,
          voice: masterVoiceId,
          rate: speechRate,
        }),
      });
      const contentType = (res.headers.get("content-type") || "").toLowerCase();
      if (res.ok && contentType.startsWith("audio/")) {
        const blob = await res.blob();
        if (blob.size > 44) {
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          audio.playbackRate = speechRate;
          audio.onended = () => {
            URL.revokeObjectURL(url);
            setTestingVoice(false);
            setVoiceStatusNote("Studio voice check completed.");
          };
          audio.onerror = () => {
            URL.revokeObjectURL(url);
            setTestingVoice(false);
          };
          await audio.play();
          return;
        }
      }
    } catch {
      // fall through cleanly to browser speech fallback
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        const synth = window.speechSynthesis;
        synth.cancel();
        const voices = synth.getVoices();
        const selected = isFemaleVoiceId(masterVoiceId)
          ? selectBestFemaleVoice(voices, undefined, speechRate)
          : selectBestMaleVoice(voices, undefined, speechRate);
        const utter = new SpeechSynthesisUtterance(sample);
        if (voiceLang.toLowerCase().startsWith("en") && selected.voice) {
          utter.voice = selected.voice;
        }
        utter.lang = voiceLang;
        utter.pitch = selected.pitch;
        utter.rate = speechRate;
        utter.onend = () => {
          setTestingVoice(false);
          setVoiceStatusNote("Browser voice preview completed.");
        };
        synth.speak(utter);
        return;
      } catch {
        // ignore
      }
    }
    setTestingVoice(false);
    setVoiceStatusNote("Voice preview triggered.");
  }

  function saveRuntimeKeys() {
    const nextChat = draftChatGptKey.trim();
    const nextGroq = draftGroqKey.trim();
    setChatgptKey(nextChat);
    setGroqKey(nextGroq);
    writeUserKeys({ chatgpt: nextChat, groq: nextGroq });
    setShowKeyPanel(false);
    setKeyVerifyNote("API keys saved to browser storage.");
  }

  function clearRuntimeKeys() {
    setDraftGroqKey("");
    setGroqKey("");
    setDraftChatGptKey("");
    setChatgptKey("");
    writeUserKeys({ chatgpt: "", groq: "" });
    setKeyVerifyNote("Custom API keys cleared.");
  }

  async function testAllProvidersLive() {
    setVerifyingKeys(true);
    setKeyVerifyNote("Verifying Gemini, Groq AI, and ChatGPT endpoints...");
    try {
      const [gRes, grRes, oRes] = await Promise.all([
        fetch("/api/v1/health/test-provider", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ provider: "gemini" }),
        }).then((r) => r.json() as Promise<{ ok: boolean }>),
        fetch("/api/v1/health/test-provider", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider: "groq",
            apiKey: draftGroqKey.trim() || undefined,
          }),
        }).then((r) => r.json() as Promise<{ ok: boolean }>),
        fetch("/api/v1/health/test-provider", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider: "chatgpt",
            apiKey: draftChatGptKey.trim() || undefined,
          }),
        }).then((r) => r.json() as Promise<{ ok: boolean }>),
      ]);
      setKeyVerifyNote(
        `Gemini: ${gRes.ok ? "LIVE" : "Off"} | Groq AI: ${grRes.ok ? "LIVE" : "Needs gsk_ key"} | ChatGPT: ${oRes.ok ? "LIVE" : "Key/Credits needed"}`
      );
    } catch {
      setKeyVerifyNote("Could not verify provider endpoints.");
    } finally {
      setVerifyingKeys(false);
    }
  }

  async function handleSetWorkspacePin() {
    if (accessPinDraft.trim().length < 4) {
      setAccessLockStatus("Access PIN must be at least 4 characters.");
      return;
    }
    setAccessLockBusy(true);
    setAccessLockStatus(null);
    try {
      const res = await fetch("/api/v1/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "set-pin", pin: accessPinDraft.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAccessLockStatus(data.error || "Unable to enable workspace PIN lock.");
        return;
      }
      setAccessPinDraft("");
      setAccessLockStatus("Workspace Access PIN enabled cleanly.");
      await onProfileSaved();
    } finally {
      setAccessLockBusy(false);
    }
  }

  async function handleClearWorkspacePin() {
    setAccessLockBusy(true);
    setAccessLockStatus(null);
    try {
      const res = await fetch("/api/v1/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear-pin" }),
      });
      if (res.ok) {
        setAccessLockStatus("Workspace opened for direct learner & guest access.");
        await onProfileSaved();
      }
    } finally {
      setAccessLockBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Learner Profile + Voice & Language Settings */}
        <div className="space-y-6 lg:col-span-6">
          <form onSubmit={handleSave} className="master-card rounded-2xl p-6 space-y-4">
            <h1 className="text-lg font-bold flex items-center gap-2">
              <Settings className="h-5 w-5 text-[#38BDF8]" />
              Profile &amp; Study Settings
            </h1>

            <div>
              <label
                className="block text-xs font-semibold mb-1.5"
                style={{ color: "var(--text-secondary)" }}
              >
                Learner Display Name
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                required
                className="master-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label
                className="block text-xs font-semibold mb-1.5"
                style={{ color: "var(--text-secondary)" }}
              >
                Daily Study Goal (Minutes)
              </label>
              <input
                type="number"
                min={10}
                max={480}
                value={goalInput}
                onChange={(e) => setGoalInput(Number(e.target.value))}
                required
                className="master-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="master-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-50"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save Profile Settings
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                className="master-card-elevated inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
              >
                {dark ? (
                  <Sun className="h-4 w-4 text-amber-400" />
                ) : (
                  <Moon className="h-4 w-4 text-[#2563EB]" />
                )}
                {dark ? "Switch to Light Mode" : "Switch to Midnight Dark"}
              </button>
            </div>

            {/* Curated Color Palette Studio */}
            <div className="pt-2 border-t border-white/10 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Palette className="h-3.5 w-3.5 text-[#56E2C5]" />
                <span>UI Color Palette Combination</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                      className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left transition ${
                        active
                          ? "border-[var(--border-strong)] bg-[rgba(var(--accent-rgb),0.14)]"
                          : "master-card-elevated hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">{pal.name}</div>
                        <div
                          className="text-[10px] truncate"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {pal.tagline}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {pal.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="h-3 w-3 rounded-full border border-white/25"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {savedBanner && (
              <div className="rounded-xl border border-[#A3E635]/40 bg-[#A3E635]/10 px-3.5 py-2.5 text-xs text-[#A3E635]">
                {savedBanner}
              </div>
            )}
          </form>

          {/* Voice, Pace, Speaking Language & Hands-free Settings (Moved from Image 2) */}
          <section className="master-card rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-[#38BDF8]" />
              MASTER AI Voice &amp; Language Controls
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  className="block text-[11px] font-semibold mb-1"
                  style={{ color: "var(--text-secondary)" }}
                >
                  MASTER AI Voice
                </label>
                <select
                  aria-label="MASTER AI Voice"
                  value={masterVoiceId}
                  onChange={(e) => {
                    const next = e.target.value as MasterAiVoiceId;
                    setMasterVoiceId(next);
                    writeTutorPrefs({ masterVoiceId: next });
                  }}
                  className="master-input w-full rounded-xl px-3 py-2 text-xs"
                >
                  {ALL_MASTER_AI_VOICES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  className="block text-[11px] font-semibold mb-1"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Pace ({speechRate.toFixed(2)}x)
                </label>
                <select
                  aria-label="Speech Pace"
                  value={String(speechRate)}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setSpeechRate(next);
                    writeTutorPrefs({ speechRate: next });
                  }}
                  className="master-input w-full rounded-xl px-3 py-2 text-xs"
                >
                  <option value="0.9">0.90x Calm</option>
                  <option value="1">1.00x Natural</option>
                  <option value="1.15">1.15x Brisk</option>
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  className="block text-[11px] font-semibold mb-1"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Speaking language
                </label>
                <select
                  aria-label="Speaking language"
                  value={voiceLang}
                  onChange={(e) => {
                    const next = e.target.value as SpeechLanguage;
                    setVoiceLang(next);
                    writeTutorPrefs({ voiceLang: next });
                  }}
                  className="master-input w-full rounded-xl px-3 py-2 text-xs"
                >
                  {SPEECH_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  disabled={testingVoice}
                  onClick={() => void handleTestVoiceInSettings()}
                  className="master-card-elevated inline-flex w-full items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold hover:border-[#38BDF8] disabled:opacity-50"
                >
                  {testingVoice ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#38BDF8]" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5 text-[#38BDF8]" />
                  )}
                  Test Voice
                </button>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <label className="master-card-elevated flex cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={autoSpeak}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setAutoSpeak(next);
                    writeTutorPrefs({ autoSpeak: next });
                  }}
                  aria-label="Auto-Voice responses"
                  className="h-3.5 w-3.5 rounded accent-[#2563EB]"
                />
                Auto-Voice responses
              </label>

              <label className="master-card-elevated flex cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={handsFree}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setHandsFree(next);
                    writeTutorPrefs({ handsFree: next });
                  }}
                  aria-label="Hands-free conversation"
                  className="h-3.5 w-3.5 rounded accent-[#2563EB]"
                />
                Hands-free conversation
              </label>
            </div>

            {voiceStatusNote && (
              <p className="text-[11px] text-[#A3E635]">{voiceStatusNote}</p>
            )}
          </section>
        </div>

        {/* Right Column: AI Engines & Keys + Security Firewall Shield */}
        <div className="space-y-6 lg:col-span-6">
          {/* AI ENGINES (GEMINI • GROQ • CHATGPT) & AI Keys */}
          <section className="master-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#38BDF8]" />
                AI Engines (Gemini • Groq • ChatGPT)
              </h2>
              <button
                type="button"
                onClick={() => setShowKeyPanel((v) => !v)}
                className="master-card-elevated inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold hover:border-[#38BDF8]"
              >
                {vaultUnlocked ? (
                  <LockOpen className="h-3 w-3 text-[#A3E635]" />
                ) : (
                  <Lock className="h-3 w-3 text-[#38BDF8]" />
                )}
                {vaultUnlocked ? "AI Keys (Unlocked)" : "AI Keys (Passkey Vault)"}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  {
                    id: "auto" as AiEngineChoice,
                    title: "Auto (All 3 AI Consensus)",
                    live: geminiConfigured || groqConfigured || chatgptConfigured,
                    spanFull: false,
                  },
                  {
                    id: "gemini" as AiEngineChoice,
                    title: "Google Gemini",
                    live: geminiConfigured,
                    spanFull: false,
                  },
                  {
                    id: "groq" as AiEngineChoice,
                    title: "Groq AI (Fast LPU)",
                    live: groqConfigured,
                    spanFull: false,
                  },
                  {
                    id: "chatgpt" as AiEngineChoice,
                    title: "ChatGPT (OpenAI)",
                    live: chatgptConfigured,
                    spanFull: false,
                  },
                ]
              ).map((eng) => {
                const selected = preferredProvider === eng.id;
                return (
                  <button
                    key={eng.id}
                    type="button"
                    onClick={() => {
                      setPreferredProvider(eng.id);
                      writeTutorPrefs({ preferredProvider: eng.id });
                    }}
                    className={`${eng.spanFull ? "col-span-2" : ""} flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                      selected
                        ? "border-[#2563EB] bg-[#2563EB]/20 text-[#38BDF8]"
                        : "master-card-elevated hover:border-[#38BDF8]"
                    }`}
                  >
                    <span className="truncate">{eng.title}</span>
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        eng.live ? "bg-[#A3E635]" : "bg-amber-400"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {showKeyPanel && (
              <div className="master-card-elevated space-y-3 rounded-xl p-3.5 text-xs">
                {!vaultUnlocked ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold flex items-center gap-1.5 text-[#38BDF8]">
                        <Lock className="h-3.5 w-3.5" />
                        {vaultResetMode
                          ? "Reset Forgotten Vault Passkey"
                          : vaultPasskeySet
                          ? "Passkey Vault Locked"
                          : "Create Passkey to Secure API Keys"}
                      </span>
                      <span className="text-[10px] font-mono text-[#94A3B8]">
                        scrypt SHA-512 Protected
                      </span>
                    </div>
                    <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                      {vaultResetMode
                        ? "Set a new passkey (min 6 characters) to regain access to API key fingerprints."
                        : vaultPasskeySet
                        ? "Enter your vault passkey to reveal masked server key fingerprints and manage BYOK keys."
                        : "Set a passkey (minimum 6 characters) before showing or revealing API keys."}
                    </p>

                    <div className="space-y-2">
                      <input
                        type="password"
                        value={vaultPasskeyInput}
                        onChange={(e) => setVaultPasskeyInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            if (vaultPasskeySet && !vaultResetMode) void handleVaultUnlock();
                          }
                        }}
                        placeholder={
                          vaultResetMode
                            ? "New passkey (min 6 chars)"
                            : vaultPasskeySet
                            ? "Enter passkey to unlock"
                            : "Create passkey (min 6 chars)"
                        }
                        className="master-input w-full rounded-lg px-3 py-2 text-xs"
                      />
                      {(!vaultPasskeySet || vaultResetMode) && (
                        <input
                          type="password"
                          value={vaultConfirmInput}
                          onChange={(e) => setVaultConfirmInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              if (vaultResetMode) void handleVaultReset();
                              else void handleVaultSetup();
                            }
                          }}
                          placeholder="Confirm passkey"
                          className="master-input w-full rounded-lg px-3 py-2 text-xs"
                        />
                      )}
                    </div>

                    {vaultError && (
                      <p className="text-[11px] text-rose-400 font-medium">{vaultError}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={vaultBusy}
                        onClick={() =>
                          void (vaultResetMode
                            ? handleVaultReset()
                            : vaultPasskeySet
                            ? handleVaultUnlock()
                            : handleVaultSetup())
                        }
                        className="master-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold disabled:opacity-50"
                      >
                        <KeyRound className="h-3 w-3" />
                        {vaultBusy
                          ? "Verifying..."
                          : vaultResetMode
                          ? "Save New Passkey & Unlock"
                          : vaultPasskeySet
                          ? "Unlock API Vault"
                          : "Set Passkey & Unlock"}
                      </button>
                      {vaultPasskeySet && (
                        <button
                          type="button"
                          onClick={() => {
                            setVaultResetMode((r) => !r);
                            setVaultError(null);
                            setVaultPasskeyInput("");
                            setVaultConfirmInput("");
                          }}
                          className="text-[11px] font-medium text-[#38BDF8] hover:underline"
                        >
                          {vaultResetMode ? "Back to Unlock" : "Forgot Passkey? Reset"}
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                      <span className="font-bold text-[#A3E635] flex items-center gap-1.5">
                        <LockOpen className="h-3.5 w-3.5" /> API Vault Unlocked
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setShowRevealKeys((v) => !v)}
                          className="master-card-elevated inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold hover:border-[#38BDF8]"
                        >
                          {showRevealKeys ? (
                            <>
                              <EyeOff className="h-3 w-3" /> Hide Key
                            </>
                          ) : (
                            <>
                              <Eye className="h-3 w-3" /> Show Key
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={handleLockVault}
                          className="rounded-lg border border-amber-400/35 bg-amber-400/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300 inline-flex items-center gap-1"
                        >
                          <Lock className="h-3 w-3" /> Lock Vault
                        </button>
                      </div>
                    </div>

                    {serverFingerprints.length > 0 && (
                      <div className="rounded-lg border border-[#38BDF8]/25 bg-black/30 p-2.5 space-y-1">
                        <p className="text-[10px] font-mono uppercase tracking-wider text-[#38BDF8]">
                          Server Environment Key Fingerprints (.env.local)
                        </p>
                        {serverFingerprints.map((fp) => (
                          <div
                            key={fp.id}
                            className="flex items-center justify-between text-[11px] font-mono"
                          >
                            <span>{fp.label}</span>
                            <span className={fp.configured ? "text-[#A3E635]" : "text-amber-300"}>
                              {showRevealKeys ? fp.masked : "•••••••••••• (hidden)"}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">Connect Groq AI API Key</span>
                        <a
                          href="https://console.groq.com/keys"
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#A3E635] underline text-[11px]"
                        >
                          Get Groq Key ↗
                        </a>
                      </div>
                      <input
                        type={showRevealKeys ? "text" : "password"}
                        value={draftGroqKey}
                        onChange={(e) => setDraftGroqKey(e.target.value)}
                        placeholder="Groq AI Key (gsk_...)"
                        className="master-input w-full rounded-lg px-3 py-2 text-xs font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">Connect OpenAI ChatGPT Key</span>
                        <a
                          href="https://platform.openai.com/api-keys"
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#38BDF8] underline text-[11px]"
                        >
                          Get OpenAI Key ↗
                        </a>
                      </div>
                      <input
                        type={showRevealKeys ? "text" : "password"}
                        value={draftChatGptKey}
                        onChange={(e) => setDraftChatGptKey(e.target.value)}
                        placeholder="OpenAI ChatGPT Key (sk-...)"
                        className="master-input w-full rounded-lg px-3 py-2 text-xs font-mono"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={saveRuntimeKeys}
                        className="master-btn-primary rounded-lg px-3 py-1.5 text-[11px] font-semibold"
                      >
                        Save Keys
                      </button>
                      <button
                        type="button"
                        disabled={verifyingKeys}
                        onClick={() => void testAllProvidersLive()}
                        className="rounded-lg border border-[#A3E635]/40 bg-[#A3E635]/10 px-3 py-1.5 text-[11px] font-semibold text-[#A3E635] disabled:opacity-50"
                      >
                        {verifyingKeys ? "Testing..." : "Verify Live"}
                      </button>
                      <button
                        type="button"
                        onClick={clearRuntimeKeys}
                        className="master-card-elevated rounded-lg px-3 py-1.5 text-[11px] font-medium hover:border-rose-400"
                      >
                        Clear
                      </button>
                    </div>
                    {keyVerifyNote && (
                      <p className="text-[11px] text-[#A3E635]">{keyVerifyNote}</p>
                    )}
                  </div>
                )}
              </div>
            )}

            <div
              className={`rounded-xl border p-3 text-xs space-y-1 ${
                geminiConfigured || groqConfigured
                  ? "border-[#A3E635]/35 bg-[#A3E635]/10 text-[#A3E635]"
                  : "border-amber-500/35 bg-amber-500/10 text-amber-300"
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                {geminiConfigured || groqConfigured ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>
                  {geminiConfigured
                    ? `Google Gemini Live (${geminiModel || "gemini-4-hydrogen"})`
                    : "Google Gemini Offline"}
                </span>
              </div>
              <div className="text-[11px] opacity-85">
                Groq AI: {groqConfigured ? "LIVE (openai/gpt-oss-120b)" : "Needs GROQ_API_KEY"} • ChatGPT:{" "}
                {chatgptConfigured ? "LIVE" : "Needs OPENAI_API_KEY"}
              </div>
            </div>
          </section>

          {/* Application Security & Firewall Shield */}
          <section className="master-card rounded-2xl p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#A3E635]" />
                Security &amp; Application Firewall
              </h2>
              <span className="rounded-full border border-[#A3E635]/40 bg-[#A3E635]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#A3E635]">
                WAF ENFORCING
              </span>
            </div>

            {firewallInfo ? (
              <>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="master-card-elevated rounded-xl p-2.5">
                    <div className="font-mono text-sm font-bold text-[#38BDF8]">
                      {firewallInfo.totalInspected}
                    </div>
                    <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                      Inspected
                    </div>
                  </div>
                  <div className="master-card-elevated rounded-xl p-2.5">
                    <div className="font-mono text-sm font-bold text-[#A3E635]">
                      {firewallInfo.blockedRequests}
                    </div>
                    <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                      Threats Blocked
                    </div>
                  </div>
                  <div className="master-card-elevated rounded-xl p-2.5">
                    <div className="font-mono text-sm font-bold text-amber-400">
                      {firewallInfo.rateLimitedRequests}
                    </div>
                    <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                      Rate Limited
                    </div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  {firewallInfo.protections.map((rule) => (
                    <div
                      key={rule.id}
                      className="master-card-elevated rounded-xl px-3 py-2 text-[11px]"
                    >
                      <div className="font-semibold">{rule.label}</div>
                      <div style={{ color: "var(--text-muted)" }}>{rule.detail}</div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                Active WAF inspecting URIs, payloads, CSRF origins, CSP headers, and API rate limits.
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
              <div>
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <KeyRound className="h-3.5 w-3.5 text-[#56E2C5]" />
                  User Access Control ({pinProtected ? "PIN Protected" : "Open Multi-User Access"})
                </div>
                <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                  Share access with learners directly or set an optional workspace PIN.
                </p>
              </div>
              {onOpenUserAccess && (
                <button
                  type="button"
                  onClick={onOpenUserAccess}
                  className="master-card-elevated rounded-lg px-2.5 py-1 text-[11px] font-semibold hover:border-[#56E2C5]"
                >
                  Open Access Card
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="password"
                value={accessPinDraft}
                onChange={(e) => setAccessPinDraft(e.target.value)}
                placeholder="Optional Workspace PIN (4+ chars)"
                className="master-input min-w-[160px] flex-1 rounded-lg px-3 py-1.5 text-base sm:text-xs"
              />
              <button
                type="button"
                disabled={accessLockBusy}
                onClick={() => void handleSetWorkspacePin()}
                className="master-btn-primary rounded-lg px-3 py-1.5 text-[11px] font-semibold disabled:opacity-50"
              >
                Enable PIN Lock
              </button>
              {pinProtected && (
                <button
                  type="button"
                  disabled={accessLockBusy}
                  onClick={() => void handleClearWorkspacePin()}
                  className="master-card-elevated rounded-lg px-3 py-1.5 text-[11px] font-semibold text-amber-300"
                >
                  Open Access
                </button>
              )}
            </div>

            {accessLockStatus && (
              <p className="text-[11px] text-[#56E2C5]">{accessLockStatus}</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
