import { NextResponse } from "next/server";
import { generateTutorSpeechAudio } from "@/lib/aiEngine";
import { prepareTextForTts, resolveMasterAiVoice } from "@/lib/maleVoice";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      text?: string;
      voice?: string;
      rate?: number;
    };

    const spokenText = prepareTextForTts(body.text || "");
    if (!spokenText) {
      return NextResponse.json(
        { error: "A non-empty text field is required for speech synthesis." },
        { status: 400 }
      );
    }

    const voiceOption = resolveMasterAiVoice(body.voice);
    const rate =
      typeof body.rate === "number" && Number.isFinite(body.rate)
        ? Math.max(0.75, Math.min(1.5, body.rate))
        : 1.0;

    const result = await generateTutorSpeechAudio({
      text: spokenText,
      voice: voiceOption.id,
      rate,
    });

    if (!result) {
      return NextResponse.json({
        fallback: "browser-speech",
        voice: voiceOption.id,
      });
    }

    return new NextResponse(new Uint8Array(result.audioBuffer), {
      status: 200,
      headers: {
        "Content-Type": result.mimeType,
        "Cache-Control": "no-store",
        "X-TTS-Provider": result.provider,
        "X-TTS-Voice": result.voice,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid speech synthesis request." },
      { status: 400 }
    );
  }
}
