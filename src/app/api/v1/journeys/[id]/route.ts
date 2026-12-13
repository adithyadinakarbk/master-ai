import { NextResponse } from "next/server";
import { readStore } from "@/lib/storage";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const store = await readStore();
  const journey = store.journeys.find((j) => j.id === id);

  if (!journey) {
    return NextResponse.json({ error: `Journey '${id}' not found.` }, { status: 404 });
  }

  const totalTopics = journey.topics.length;
  const masteredCount = Object.values(journey.mastery).filter(
    (m) => m.status === "mastered"
  ).length;
  const nextTopicId =
    journey.recommendedOrder.find(
      (topicId) => journey.mastery[topicId]?.status !== "mastered"
    ) || journey.recommendedOrder[0];

  return NextResponse.json({
    ...journey,
    progress: {
      masteredCount,
      totalTopics,
      completionPercentage:
        totalTopics > 0 ? Math.round((masteredCount / totalTopics) * 100) : 0,
      nextRecommendedTopicId: nextTopicId,
    },
  });
}
