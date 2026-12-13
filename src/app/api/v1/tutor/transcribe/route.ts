import { NextResponse } from "next/server";
import { transcribeTutorAudio, type RuntimeApiKeys } from "@/lib/aiEngine";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const contentType = (req.headers.get("content-type") || "").toLowerCase();
    let audioBuffer: Buffer | null = null;
    let mimeType = "audio/webm";
    let apiKeys: RuntimeApiKeys | undefined;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("audio");
      const rawMime = form.get("mimeType");
      const rawGeminiKey = form.get("geminiKey");
      const rawGroqKey = form.get("groqKey");
      const rawOpenAiKey = form.get("chatgptKey");

      if (typeof rawMime === "string" && rawMime.trim()) {
        mimeType = rawMime;
      }
      if (
        typeof rawGeminiKey === "string" ||
        typeof rawGroqKey === "string" ||
        typeof rawOpenAiKey === "string"
      ) {
        apiKeys = {
          gemini: typeof rawGeminiKey === "string" ? rawGeminiKey : undefined,
          groq: typeof rawGroqKey === "string" ? rawGroqKey : undefined,
          chatgpt: typeof rawOpenAiKey === "string" ? rawOpenAiKey : undefined,
        };
      }

      if (file instanceof Blob) {
        const arr = await file.arrayBuffer();
        audioBuffer = Buffer.from(arr);
        if (file.type) {
          mimeType = file.type;
        }
      }
    } else {
      const body = (await req.json()) as {
        audioBase64?: string;
        mimeType?: string;
        apiKeys?: RuntimeApiKeys;
      };
      if (body.audioBase64) {
        audioBuffer = Buffer.from(body.audioBase64, "base64");
      }
      if (body.mimeType) mimeType = body.mimeType;
      apiKeys = body.apiKeys;
    }

    if (!audioBuffer || audioBuffer.length === 0) {
      return NextResponse.json(
        { error: "Empty audio recording received." },
        { status: 400 }
      );
    }

    const result = await transcribeTutorAudio({
      audioBuffer,
      mimeType,
      apiKeys,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Unable to process voice audio input." },
      { status: 400 }
    );
  }
}
