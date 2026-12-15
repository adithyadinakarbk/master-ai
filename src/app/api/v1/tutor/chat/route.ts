import { NextResponse } from "next/server";
import {
  GeminiProviderError,
  generateTutorReply,
  generateTutorReplyStream,
  type RuntimeApiKeys,
} from "@/lib/aiEngine";
import { parseSafeJsonRequest } from "@/lib/securityFirewall";
import { readStore } from "@/lib/storage";
import type { AiEngineChoice } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const safeBody = await parseSafeJsonRequest<{
      message?: string;
      notes?: string;
      history?: Array<{ role: "user" | "assistant"; content: string }>;
      previousInteractionId?: string;
      journeyId?: string;
      topicId?: string;
      adaptationNotes?: string;
      preferredProvider?: AiEngineChoice;
      apiKeys?: RuntimeApiKeys;
      language?: string;
      depth?: "concise" | "advanced";
      speedMode?: "fast" | "consensus";
      stream?: boolean;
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
    if (body.message.trim().length > 4000) {
      return NextResponse.json(
        { error: "Question is too long (max 4,000 characters)." },
        { status: 413 }
      );
    }
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";
    if (notes.length > 60_000) {
      return NextResponse.json(
        { error: "Attached student notes exceed the 60,000 character limit." },
        { status: 413 }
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

    const speedMode = body.speedMode === "consensus" ? "consensus" : "fast";
    const depth = body.depth === "concise" ? "concise" : "advanced";

    if (body.stream) {
      const encoder = new TextEncoder();
      const abortCtrl = new AbortController();
      const readable = new ReadableStream({
        async start(controller) {
          const sendEvent = (payload: unknown) => {
            try {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
              );
            } catch {
              // stream closed
            }
          };

          try {
            const result = await generateTutorReplyStream({
              message: body.message!.trim(),
              notes: notes || undefined,
              history: Array.isArray(body.history) ? body.history : [],
              previousInteractionId: body.previousInteractionId,
              subject: journey?.subject,
              topic,
              adaptationNotes: body.adaptationNotes,
              preferredProvider: body.preferredProvider,
              apiKeys: body.apiKeys,
              language: body.language,
              depth,
              speedMode,
              signal: abortCtrl.signal,
              onMeta: (meta) => sendEvent({ type: "meta", ...meta }),
              onDelta: (delta) => sendEvent({ type: "delta", delta }),
            });
            sendEvent({ type: "done", ...result });
          } catch (err) {
            const msg =
              err instanceof Error ? err.message : "Tutor stream interrupted.";
            sendEvent({ type: "error", error: msg });
          } finally {
            try {
              controller.close();
            } catch {
              // ignore close race
            }
          }
        },
        cancel() {
          abortCtrl.abort();
        },
      });

      return new Response(readable, {
        status: 200,
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
        },
      });
    }

    const result = await generateTutorReply({
      message: body.message.trim(),
      notes: notes || undefined,
      history: Array.isArray(body.history) ? body.history : [],
      previousInteractionId: body.previousInteractionId,
      subject: journey?.subject,
      topic,
      adaptationNotes: body.adaptationNotes,
      preferredProvider: body.preferredProvider,
      apiKeys: body.apiKeys,
      language: body.language,
      depth,
      speedMode,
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
