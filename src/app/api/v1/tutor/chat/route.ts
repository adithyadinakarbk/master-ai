import { NextResponse } from "next/server";
import { GeminiProviderError, generateTutorReply, type RuntimeApiKeys } from "@/lib/aiEngine";
import { parseSafeJsonRequest } from "@/lib/securityFirewall";
import { readStore } from "@/lib/storage";
import type { AiEngineChoice } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const safeBody = await parseSafeJsonRequest<{
      message?: string;
      history?: Array<{ role: "user" | "assistant"; content: string }>;
      previousInteractionId?: string;
      journeyId?: string;
      topicId?: string;
      adaptationNotes?: string;
      preferredProvider?: AiEngineChoice;
      apiKeys?: RuntimeApiKeys;
      language?: string;
      depth?: "concise" | "advanced";
    }>(req, "/api/v1/tutor/chat");

    if (!safeBody.ok) {
      return NextResponse.json(
        { error: safeBody.error, rule: safeBody.rule },
        { status: safeBody.status }
      );
    }

    const body = safeBody.data;

    if (!body.message || !body.message.trim()) {
      return NextResponse.json(
        { error: "A non-empty message is required." },
        { status: 400 }
      );
    }

    const store = await readStore();
    const journey = body.journeyId
      ? store.journeys.find((j) => j.id === body.journeyId)
      : undefined;
    const topic =
      journey && body.topicId
        ? journey.topics.find((t) => t.id === body.topicId)
        : undefined;

    const result = await generateTutorReply({
      message: body.message.trim(),
      history: Array.isArray(body.history) ? body.history : [],
      previousInteractionId: body.previousInteractionId,
      subject: journey?.subject,
      topic,
      adaptationNotes: body.adaptationNotes,
      preferredProvider: body.preferredProvider,
      apiKeys: body.apiKeys,
      language: body.language,
      depth: body.depth === "concise" ? "concise" : "advanced",
    });

    return NextResponse.json(result);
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
