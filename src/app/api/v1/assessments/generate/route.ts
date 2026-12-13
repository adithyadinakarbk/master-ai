import { NextResponse } from "next/server";
import { getDifficultyCounts } from "@/lib/questionBank/index.ts";
import { readStore } from "@/lib/storage";
import type { QuestionTier } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      journeyId?: string;
      topicId?: string;
      difficulty?: QuestionTier | "all";
      limit?: number;
      offset?: number;
    };

    if (!body.journeyId || !body.topicId) {
      return NextResponse.json(
        { error: "journeyId and topicId are required." },
        { status: 400 }
      );
    }

    const store = await readStore();
    const journey = store.journeys.find((j) => j.id === body.journeyId);
    if (!journey) {
      return NextResponse.json({ error: "Journey not found." }, { status: 404 });
    }

    const topic = journey.topics.find((t) => t.id === body.topicId);
    if (!topic) {
      return NextResponse.json({ error: "Topic not found." }, { status: 404 });
    }

    const difficulty = body.difficulty || "all";
    const pool =
      difficulty === "all"
        ? topic.questions
        : topic.questions.filter((q) => q.tier === difficulty);

    const offset = Math.max(0, body.offset ?? 0);
    const limit = Math.min(50, Math.max(1, body.limit ?? 5));
    const slice = pool.slice(offset, offset + limit);

    return NextResponse.json({
      topicId: topic.id,
      totalInTopic: topic.questions.length,
      countsByDifficulty: getDifficultyCounts(topic.questions),
      filteredTotal: pool.length,
      difficulty,
      offset,
      limit,
      questions: slice,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
