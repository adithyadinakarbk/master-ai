import type {
  AssessmentQuestion,
  ExamProfile,
  LearningJourney,
  MasteryEvidenceRecord,
  QuestionTier,
} from "./types.ts";

const TIER_RANK: Record<QuestionTier, number> = {
  foundation: 1,
  application: 2,
  synthesis: 3,
  challenge: 4,
};

/**
 * Evaluates submitted answers against a topic's active question batch and computes
 * updated mastery evidence. Viewing a lesson alone never grants mastery; independent
 * accuracy without excessive hints is required.
 */
export function evaluateAssessmentSubmission(params: {
  existing: MasteryEvidenceRecord;
  questions: AssessmentQuestion[];
  answers: Record<string, number>;
  hintsUsed: number;
  questionIds?: string[];
}): {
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
  updatedRecord: MasteryEvidenceRecord;
} {
  const { existing, questions, answers, hintsUsed, questionIds } = params;
  const scopedQuestions =
    questionIds && questionIds.length > 0
      ? questions.filter((q) => questionIds.includes(q.id))
      : Object.keys(answers).length > 0
      ? questions.filter((q) => q.id in answers)
      : questions;
  const evalQuestions = scopedQuestions.length > 0 ? scopedQuestions : questions;

  let correctCount = 0;
  let highestPassed: QuestionTier | null = existing.highestTierPassed;

  const feedback = evalQuestions.map((q) => {
    const selectedIndex = typeof answers[q.id] === "number" ? answers[q.id] : -1;
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) {
      correctCount += 1;
      if (!highestPassed || TIER_RANK[q.tier] > TIER_RANK[highestPassed]) {
        highestPassed = q.tier;
      }
    }
    return {
      questionId: q.id,
      isCorrect,
      selectedIndex,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      misconceptionNote: q.misconceptionNote,
    };
  });

  const totalQuestions = evalQuestions.length;
  const scorePercentage =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const totalAttempts = existing.attempts + totalQuestions;
  const totalCorrect = existing.correctAttempts + correctCount;
  const totalHints = existing.hintsUsed + Math.max(0, hintsUsed);

  let status = existing.status;
  let evidenceSummary = "";

  if (scorePercentage >= 80 && hintsUsed === 0) {
    status = "mastered";
    evidenceSummary = `Mastered with ${scorePercentage}% independent accuracy (0 hints, highest tier: ${highestPassed ?? "foundation"}).`;
  } else if (scorePercentage >= 70) {
    status = hintsUsed > 0 ? "practising" : "mastered";
    evidenceSummary =
      hintsUsed > 0
        ? `Scored ${scorePercentage}% using ${hintsUsed} hint(s). Retry without hints to verify independent mastery.`
        : `Mastered with ${scorePercentage}% accuracy across ${totalQuestions} verified question(s).`;
  } else if (existing.status === "mastered" && scorePercentage < 60) {
    status = "needs_revision";
    evidenceSummary = `Retention check scored ${scorePercentage}%. Flagged for spaced revision.`;
  } else {
    status = scorePercentage < 50 && existing.attempts > 0 ? "needs_revision" : "practising";
    evidenceSummary = `Scored ${scorePercentage}% (${correctCount}/${totalQuestions}). Review misconception notes and retry.`;
  }

  return {
    scorePercentage,
    correctCount,
    totalQuestions,
    feedback,
    updatedRecord: {
      ...existing,
      status,
      attempts: totalAttempts,
      correctAttempts: totalCorrect,
      highestTierPassed: highestPassed,
      hintsUsed: totalHints,
      lastScore: scorePercentage,
      lastReviewedAt: new Date().toISOString(),
      evidenceSummary,
    },
  };
}

/**
 * Computes shared intelligence credit from Mastery Mode into Exam Mode:
 * topics already mastered in any matching subject journey count toward exam readiness.
 */
export function computeExamReadiness(
  exam: ExamProfile,
  journeys: LearningJourney[]
): {
  sharedMasteredTopicIds: string[];
  unmasteredTopicIds: string[];
  readinessPercentage: number;
} {
  const masteredSet = new Set<string>();
  for (const journey of journeys) {
    for (const [topicId, record] of Object.entries(journey.mastery)) {
      if (record.status === "mastered") {
        masteredSet.add(topicId);
      }
    }
  }

  const sharedMasteredTopicIds = exam.mappedTopicIds.filter((id) => masteredSet.has(id));
  const unmasteredTopicIds = exam.mappedTopicIds.filter((id) => !masteredSet.has(id));
  const readinessPercentage =
    exam.mappedTopicIds.length > 0
      ? Math.round((sharedMasteredTopicIds.length / exam.mappedTopicIds.length) * 100)
      : 0;

  return {
    sharedMasteredTopicIds,
    unmasteredTopicIds,
    readinessPercentage,
  };
}
