import { NextResponse } from "next/server";
import { GeminiProviderError, generateAdaptiveLesson } from "@/lib/aiEngine";
import { readStore, updateStore } from "@/lib/storage";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      journey_id?: string;
      journeyId?: string;
      topic_id?: string;
      topicId?: string;
      learner_question?: string;
      learnerQuestion?: string;
      adaptation_notes?: string;
      adaptationNotes?: string;
    };

    const journeyId = body.journeyId || body.journey_id;
    const topicId = body.topicId || body.topic_id;
    const learnerQuestion =
      body.learnerQuestion ||
      body.learner_question ||
      "Explain this topic clearly from first principles with a practical example.";
    const adaptationNotes = body.adaptationNotes || body.adaptation_notes || "";

    if (!journeyId || !topicId) {
      return NextResponse.json(
        { error: "Both journey_id and topic_id are required." },
        { status: 400 }
      );
    }

    const store = await readStore();
    const journey = store.journeys.find((j) => j.id === journeyId);
    if (!journey) {
      return NextResponse.json(
        { error: `Journey '${journeyId}' not found.` },
        { status: 404 }
      );
    }

    const topic = journey.topics.find((t) => t.id === topicId);
    if (!topic) {
      return NextResponse.json(
        { error: `Topic '${topicId}' not found in journey '${journeyId}'.` },
        { status: 404 }
      );
    }

    const lesson = await generateAdaptiveLesson({
      journey,
      topic,
      learnerQuestion,
      adaptationNotes,
    });

    // Record lessonViewed without granting mastery (PDF rule: viewing alone != mastery)
    await updateStore((state) => {
      const target = state.journeys.find((j) => j.id === journeyId);
      if (target && target.mastery[topicId]) {
        const record = target.mastery[topicId];
        record.lessonViewed = true;
        if (record.status === "not_started") {
          record.status = "in_progress";
          record.evidenceSummary =
            "Lesson viewed. Complete assessment questions without hints to prove mastery.";
        }
        target.updatedAt = new Date().toISOString();
        state.minutesStudiedToday += 5;
      }
      return state;
    });

    return NextResponse.json(lesson);
  } catch (err) {
    if (err instanceof GeminiProviderError) {
      return NextResponse.json(
        { error: err.message, provider: "gemini" },
        { status: err.statusCode }
      );
    }
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
