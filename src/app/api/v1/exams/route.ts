import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { computeExamReadiness } from "@/lib/mastery";
import { readStore, updateStore } from "@/lib/storage";
import { EXAM_PROFILES } from "@/lib/templates";

export async function GET() {
  const store = await readStore();
  const profiles = EXAM_PROFILES.map((exam) => ({
    ...exam,
    readiness: computeExamReadiness(exam, store.journeys),
  }));

  return NextResponse.json({
    exams: profiles,
    attempts: store.examAttempts,
  });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      examId?: string;
      answers?: Record<string, number>;
      questionIds?: string[];
    };

    const exam = EXAM_PROFILES.find((e) => e.id === body.examId);
    if (!exam) {
      return NextResponse.json({ error: "Exam profile not found." }, { status: 404 });
    }

    const answers = body.answers || {};
    const store = await readStore();
    const readinessBefore = computeExamReadiness(exam, store.journeys);

    const activeQuestions =
      body.questionIds && body.questionIds.length > 0
        ? exam.questions.filter((q) => body.questionIds!.includes(q.id))
        : exam.questions;

    let correctCount = 0;
    const weakTopicSet = new Set<string>();
    const results = activeQuestions.map((q) => {
      const selectedIndex = typeof answers[q.id] === "number" ? answers[q.id] : -1;
      const isCorrect = selectedIndex === q.correctIndex;
      if (isCorrect) {
        correctCount += 1;
      } else {
        weakTopicSet.add(q.topicId);
      }
      return {
        questionId: q.id,
        topicId: q.topicId,
        source: q.source,
        isCorrect,
        selectedIndex,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        misconceptionNote: q.misconceptionNote,
      };
    });

    const totalQuestions = activeQuestions.length;
    const scorePercentage =
      totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    const attempt = {
      id: `attempt-${crypto.randomBytes(4).toString("hex")}`,
      examId: exam.id,
      submittedAt: new Date().toISOString(),
      scorePercentage,
      passed: scorePercentage >= exam.passingPercentage,
      totalQuestions,
      correctCount,
      weakTopicIds: Array.from(weakTopicSet),
      sharedMasteryCredits: readinessBefore.sharedMasteredTopicIds,
    };

    await updateStore((state) => {
      state.examAttempts.unshift(attempt);
      state.minutesStudiedToday += 12;
      return state;
    });

    return NextResponse.json({
      attempt,
      results,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
