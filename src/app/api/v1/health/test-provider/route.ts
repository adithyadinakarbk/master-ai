import { NextResponse } from "next/server";
import { verifyLiveProviderConnection } from "@/lib/aiEngine";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      provider?: "gemini" | "groq" | "chatgpt";
      apiKey?: string;
    };

    if (
      body.provider !== "gemini" &&
      body.provider !== "groq" &&
      body.provider !== "chatgpt"
    ) {
      return NextResponse.json(
        { error: "Specify provider: gemini, groq, or chatgpt." },
        { status: 400 }
      );
    }

    const result = await verifyLiveProviderConnection({
      provider: body.provider,
      apiKey: body.apiKey,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Invalid provider test request." },
      { status: 400 }
    );
  }
}
