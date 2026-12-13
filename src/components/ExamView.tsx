"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Flag,
  Flame,
  Loader2,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  DIFFICULTY_LEVELS,
  type ExamProfile,
  type LearningJourney,
  type MockExamAttempt,
  type QuestionTier,
} from "@/lib/types";

interface ExamWithReadiness extends ExamProfile {
  readiness: {
    sharedMasteredTopicIds: string[];
    unmasteredTopicIds: string[];
    readinessPercentage: number;
  };
}

interface MockSubmitResponse {
  attempt: MockExamAttempt;
  results: Array<{
    questionId: string;
    topicId: string;
    source: string;
    isCorrect: boolean;
    selectedIndex: number;
    correctIndex: number;
    explanation: string;
    misconceptionNote: string;
  }>;
}

export function ExamView({
  journeys,
  dark,
  refreshToken,
  onJumpToMastery,
}: {
  journeys: LearningJourney[];
  dark: boolean;
  refreshToken: number;
  onJumpToMastery: (subjectKey: string) => void;
}) {
  const [exams, setExams] = useState<ExamWithReadiness[]>([]);
  const [attempts, setAttempts] = useState<MockExamAttempt[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string>("");
  const [difficultyFilter, setDifficultyFilter] = useState<QuestionTier | "all">("all");
  const [mode, setMode] = useState<"overview" | "mock">("overview");

  // Distraction-free Mock Test Runner state
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<MockSubmitResponse | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadExams() {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/exams");
      const data = (await res.json()) as {
        exams: ExamWithReadiness[];
        attempts: MockExamAttempt[];
      };
      setExams(data.exams || []);
      setAttempts(data.attempts || []);
      if (!selectedExamId && data.exams?.length) {
        setSelectedExamId(data.exams[0].id);
        setSecondsLeft((data.exams[0].durationMinutes || 25) * 60);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadExams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshToken]);

  useEffect(() => {
    if (mode !== "mock" || !timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, timerRunning]);

  const activeExam = exams.find((e) => e.id === selectedExamId) || exams[0];
  const filteredExamQuestions = activeExam
    ? difficultyFilter === "all"
      ? activeExam.questions
      : activeExam.questions.filter((q) => q.tier === difficultyFilter)
    : [];

  const matchedJourney = activeExam
    ? journeys.find((j) => j.templateKey === activeExam.subjectKey)
    : undefined;

  function resetRunner(exam?: ExamWithReadiness) {
    setAnswers({});
    setMarkedForReview({});
    setActiveQuestionIdx(0);
    setConfirmSubmit(false);
    setResult(null);
    setSecondsLeft(((exam || activeExam)?.durationMinutes || 25) * 60);
  }

  function startTimedMock() {
    resetRunner(activeExam);
    setTimerRunning(true);
    setMode("mock");
  }

  async function submitMockConfirmed() {
    if (!activeExam || submitting) return;
    setSubmitting(true);
    setTimerRunning(false);
    setConfirmSubmit(false);
    try {
      const res = await fetch("/api/v1/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examId: activeExam.id,
          answers,
          questionIds: filteredExamQuestions.map((q) => q.id),
        }),
      });
      const data = (await res.json()) as MockSubmitResponse;
      if (res.ok) {
        setResult(data);
        setMode("overview");
        await loadExams();
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading && exams.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" />
      </div>
    );
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  /* ------------------------------------------------------------------ */
  /* DISTRACTION-FREE MOCK TEST INTERFACE                               */
  /* ------------------------------------------------------------------ */
  if (mode === "mock" && activeExam && filteredExamQuestions.length > 0) {
    const safeIdx = Math.min(activeQuestionIdx, filteredExamQuestions.length - 1);
    const currentQ = filteredExamQuestions[safeIdx];
    const answeredCount = filteredExamQuestions.filter(
      (q) => typeof answers[q.id] === "number"
    ).length;

    return (
      <div className="min-w-0 max-w-full space-y-5">
        {/* Top Mock Runner Bar */}
        <div className="master-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#38BDF8]">
              Distraction-Free Mock Environment
            </div>
            <h1 className="text-base font-bold">{activeExam.title}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="master-card-elevated inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold">
              <Clock className="h-4 w-4 text-[#38BDF8]" />
              <span>{mm}:{ss}</span>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                aria-label={timerRunning ? "Pause timer" : "Resume timer"}
                className="ml-1 rounded p-1 hover:bg-white/10"
              >
                {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setMode("overview");
              }}
              className="rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold hover:border-rose-400"
            >
              Exit Mock
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Active Question Card */}
          <div className="master-glass-readable rounded-2xl p-6 lg:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#38BDF8]">
                Question {safeIdx + 1} of {filteredExamQuestions.length} •{" "}
                {currentQ.tier.toUpperCase()}
              </span>
              <button
                type="button"
                onClick={() =>
                  setMarkedForReview((prev) => ({
                    ...prev,
                    [currentQ.id]: !prev[currentQ.id],
                  }))
                }
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                  markedForReview[currentQ.id]
                    ? "border-amber-400 bg-amber-500/15 text-amber-300"
                    : "border-white/15"
                }`}
              >
                <Flag className="h-3 w-3" />
                {markedForReview[currentQ.id] ? "Marked for Review" : "Mark for Review"}
              </button>
            </div>

            <p className="text-base font-semibold leading-relaxed">{currentQ.prompt}</p>

            <div className="space-y-2.5">
              {currentQ.options.map((opt, optIdx) => {
                const selected = answers[currentQ.id] === optIdx;
                return (
                  <label
                    key={optIdx}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                      selected
                        ? "border-[#2563EB] bg-[#2563EB]/20 font-semibold"
                        : "master-card-elevated hover:border-[#2563EB]/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`runner-${currentQ.id}`}
                      checked={selected}
                      onChange={() =>
                        setAnswers((prev) => ({ ...prev, [currentQ.id]: optIdx }))
                      }
                      className="accent-[#2563EB]"
                    />
                    <span>{opt}</span>
                  </label>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <button
                type="button"
                disabled={safeIdx === 0}
                onClick={() => setActiveQuestionIdx((i) => Math.max(0, i - 1))}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold disabled:opacity-40"
              >
                ← Previous
              </button>

              <div className="flex items-center gap-2">
                {safeIdx < filteredExamQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveQuestionIdx((i) =>
                        Math.min(filteredExamQuestions.length - 1, i + 1)
                      )
                    }
                    className="master-btn-primary rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    Next →
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setConfirmSubmit(true)}
                  className="rounded-xl bg-[#A3E635] px-4 py-2 text-xs font-bold text-slate-950 hover:bg-[#B6F542]"
                >
                  Finish &amp; Submit
                </button>
              </div>
            </div>

            {confirmSubmit && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs space-y-3">
                <div className="font-bold text-amber-300">
                  Confirm Mock Exam Submission
                </div>
                <p>
                  You have answered <strong>{answeredCount}</strong> of{" "}
                  <strong>{filteredExamQuestions.length}</strong> questions. Submit now to grade and update exam analytics?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void submitMockConfirmed()}
                    className="master-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-semibold"
                  >
                    {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Confirm &amp; Grade Mock
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmSubmit(false)}
                    className="rounded-lg border border-white/15 px-3 py-2 font-semibold"
                  >
                    Continue Reviewing
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Question Navigator Palette */}
          <aside className="master-card rounded-2xl p-5 lg:col-span-4 space-y-4">
            <h2 className="text-sm font-bold">Question Palette</h2>
            <div className="grid grid-cols-5 gap-2">
              {filteredExamQuestions.map((q, idx) => {
                const isCurrent = idx === safeIdx;
                const isAnswered = typeof answers[q.id] === "number";
                const isReview = Boolean(markedForReview[q.id]);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setActiveQuestionIdx(idx)}
                    className={`rounded-lg border py-2 text-xs font-bold transition ${
                      isCurrent
                        ? "border-[#2563EB] bg-[#2563EB] text-white"
                        : isReview
                        ? "border-amber-400 bg-amber-500/20 text-amber-300"
                        : isAnswered
                        ? "border-[#A3E635]/50 bg-[#A3E635]/15 text-[#A3E635]"
                        : "border-white/10"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="space-y-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
              <div>Blue: Current • Lime: Answered • Amber: Marked for Review</div>
              <div>
                Answered: {answeredCount} / {filteredExamQuestions.length}
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------ */
  /* EXAM OVERVIEW, SYLLABUS & ANALYTICS                                */
  /* ------------------------------------------------------------------ */
  return (
    <div className="min-w-0 max-w-full space-y-6">
      {/* Examination Selection & Goals */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {exams.map((exam) => {
          const isSelected = exam.id === activeExam?.id;
          return (
            <button
              key={exam.id}
              type="button"
              onClick={() => {
                setSelectedExamId(exam.id);
                resetRunner(exam);
              }}
              className={`rounded-2xl border p-4 text-left transition ${
                isSelected
                  ? "border-[#2563EB] bg-[#2563EB]/15"
                  : "master-card hover:border-[#2563EB]/50"
              }`}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold uppercase text-[#38BDF8]">
                  {exam.subjectKey}
                </span>
                <span style={{ color: "var(--text-muted)" }}>{exam.durationMinutes} min</span>
              </div>
              <div className="mt-1.5 text-xs font-bold line-clamp-2">{exam.title}</div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span style={{ color: "var(--text-secondary)" }}>Readiness</span>
                <span className="font-bold text-[#A3E635]">
                  {exam.readiness.readinessPercentage}%
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {activeExam && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Syllabus + Shared Intelligence + Weak Topics */}
          <div className="space-y-5 lg:col-span-5">
            <section className="master-card rounded-2xl p-5 space-y-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#A3E635]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#A3E635]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {activeExam.syllabusVersion}
                </span>
                <h1 className="mt-2 text-lg font-bold">{activeExam.title}</h1>
                <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                  {activeExam.subtitle}
                </p>
              </div>

              <div className="master-card-elevated rounded-xl p-4 text-xs space-y-1.5">
                <div className="font-bold flex items-center gap-1.5 text-[#38BDF8]">
                  <Sparkles className="h-4 w-4" />
                  Shared Mastery Readiness: {activeExam.readiness.readinessPercentage}%
                </div>
                <p style={{ color: "var(--text-secondary)" }}>
                  <strong>{activeExam.readiness.sharedMasteredTopicIds.length}</strong> of{" "}
                  <strong>{activeExam.mappedTopicIds.length}</strong> mapped syllabus topics credited from Mastery Mode (Target: {activeExam.passingPercentage}%).
                </p>
                <button
                  type="button"
                  onClick={() => onJumpToMastery(activeExam.subjectKey)}
                  className="pt-1 text-xs font-semibold text-[#38BDF8] hover:underline"
                >
                  Practice Weak Topics in AI Mastery →
                </button>
              </div>

              {/* Syllabus Explorer */}
              {matchedJourney && (
                <div className="space-y-2.5">
                  <h2 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-[#38BDF8]" />
                    Organized Exam Syllabus
                  </h2>
                  <div className="space-y-2">
                    {matchedJourney.topics.map((topic) => {
                      const rec = matchedJourney.mastery[topic.id];
                      const mastered = rec?.status === "mastered";
                      return (
                        <div
                          key={topic.id}
                          className="master-card-elevated flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold truncate">{topic.title}</div>
                            <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                              {topic.questions.length} available Qs • Last: {rec?.lastScore ?? 0}%
                            </div>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              mastered
                                ? "bg-[#A3E635]/15 text-[#A3E635]"
                                : "bg-amber-500/15 text-amber-400"
                            }`}
                          >
                            {mastered ? "Ready" : "Practice Needed"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right: Mock Launchpad + Exam Analytics Dashboard */}
          <div className="space-y-5 lg:col-span-7">
            <section className="master-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold flex items-center gap-2">
                    <ClipboardCheck className="h-4 w-4 text-[#38BDF8]" />
                    Timed Mock Test &amp; Difficulty Controls
                  </h2>
                  <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                    {filteredExamQuestions.length} selected questions • {activeExam.durationMinutes} min timed runner
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startTimedMock}
                  className="master-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold shadow-sm"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Launch Distraction-Free Timed Mock
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setDifficultyFilter("all");
                    resetRunner();
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                    difficultyFilter === "all"
                      ? "bg-[#2563EB] text-white"
                      : dark
                      ? "bg-slate-800 text-slate-300"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  All Tiers ({activeExam.questions.length})
                </button>
                {DIFFICULTY_LEVELS.map((lvl) => {
                  const count = activeExam.questions.filter((q) => q.tier === lvl.tier).length;
                  if (count === 0) return null;
                  return (
                    <button
                      key={lvl.tier}
                      type="button"
                      onClick={() => {
                        setDifficultyFilter(lvl.tier);
                        resetRunner();
                      }}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                        difficultyFilter === lvl.tier
                          ? "bg-[#2563EB] text-white"
                          : dark
                          ? "bg-slate-800 text-slate-300"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {lvl.label} ({count})
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Exam Analytics & Latest Graded Breakdown */}
            {result && (
              <section className="master-card rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold flex items-center gap-2">
                    <Award className="h-5 w-5 text-[#A3E635]" />
                    Exam Analytics Report
                  </h3>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      result.attempt.passed
                        ? "bg-[#A3E635]/15 text-[#A3E635]"
                        : "bg-amber-500/15 text-amber-400"
                    }`}
                  >
                    {result.attempt.passed ? "Exam Ready" : "Targeted Revision Needed"}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="master-card-elevated rounded-xl p-3 text-center">
                    <div className="text-lg font-bold text-[#A3E635]">
                      {result.attempt.correctCount}
                    </div>
                    <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      Correct Answers
                    </div>
                  </div>
                  <div className="master-card-elevated rounded-xl p-3 text-center">
                    <div className="text-lg font-bold text-[#38BDF8]">
                      {result.attempt.scorePercentage}%
                    </div>
                    <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      Accuracy
                    </div>
                  </div>
                  <div className="master-card-elevated rounded-xl p-3 text-center">
                    <div className="text-lg font-bold text-amber-400">
                      {result.attempt.weakTopicIds.length}
                    </div>
                    <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      Weak Topics Flagged
                    </div>
                  </div>
                </div>

                {result.attempt.weakTopicIds.length > 0 && (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-300">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <strong>Recommended Weak Topics to Study:</strong>{" "}
                      {result.attempt.weakTopicIds.join(", ")}
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  {result.results.map((r, i) => (
                    <div
                      key={r.questionId}
                      className={`rounded-xl border p-3.5 text-xs ${
                        r.isCorrect
                          ? "border-[#A3E635]/35 bg-[#A3E635]/10"
                          : "border-rose-500/35 bg-rose-500/10"
                      }`}
                    >
                      <div className="font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Q{i + 1}: {r.isCorrect ? "Correct" : "Incorrect"} ({r.source})
                      </div>
                      <p className="mt-1">{r.explanation}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Past Attempt History */}
            <section className="master-card rounded-2xl p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider">
                Previous Mock Attempts ({attempts.filter((a) => a.examId === activeExam.id).length})
              </h3>
              {attempts.filter((a) => a.examId === activeExam.id).length === 0 ? (
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  No mock exams submitted for this track yet. Launch the timed mock above to establish exam score analytics.
                </p>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {attempts
                    .filter((a) => a.examId === activeExam.id)
                    .slice(0, 6)
                    .map((a) => (
                      <div key={a.id} className="master-card-elevated rounded-xl p-3 text-xs">
                        <div className="flex justify-between font-bold">
                          <span>
                            {a.scorePercentage}% ({a.correctCount}/{a.totalQuestions})
                          </span>
                          <span className={a.passed ? "text-[#A3E635]" : "text-amber-400"}>
                            {a.passed ? "Ready" : "Revise"}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>
                          Weak topics: {a.weakTopicIds.length}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
