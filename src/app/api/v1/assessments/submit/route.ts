import { NextResponse } from "next/server";
import { evaluateAssessmentSubmission } from "@/lib/mastery";
import { readStore, updateStore } from "@/lib/storage";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      journeyId?: string;
      journey_id?: string;
      topicId?: string;
      topic_id?: string;
      answers?: Record<string, number>;
      hintsUsed?: number;
      questionIds?: string[];
    };

    const journeyId = body.journeyId || body.journey_id;
    const topicId = body.topicId || body.topic_id;
    const answers = body.answers || {};
    const hintsUsed = body.hintsUsed ?? 0;
    const questionIds = body.questionIds;

    if (!journeyId || !topicId) {
      return NextResponse.json(
        { error: "journeyId and topicId are required." },
        { status: 400 }
      );
    }

    const store = await readStore();
    const journey = store.journeys.find((j) => j.id === journeyId);
    if (!journey) {
      return NextResponse.json({ error: "Journey not found." }, { status: 404 });
    }

    const topic = journey.topics.find((t) => t.id === topicId);
    if (!topic) {
      return NextResponse.json({ error: "Topic not found." }, { status: 404 });
    }

    const existingRecord = journey.mastery[topicId];
    const evaluation = evaluateAssessmentSubmission({
      existing: existingRecord,
      questions: topic.questions,
      answers,
      hintsUsed,
      questionIds,
    });

    const nextState = await updateStore((state) => {
      const target = state.journeys.find((j) => j.id === journeyId);
      if (target) {
        target.mastery[topicId] = evaluation.updatedRecord;
        target.updatedAt = new Date().toISOString();
        state.minutesStudiedToday += 8;
      }
      return state;
    });

    const updatedJourney = nextState.journeys.find((j) => j.id === journeyId);

    return NextResponse.json({
      ...evaluation,
      journeyMastery: updatedJourney?.mastery ?? {},
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
