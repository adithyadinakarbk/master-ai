import { NextResponse } from "next/server";
import { getActiveAiMode } from "@/lib/aiEngine";
import { readStore } from "@/lib/storage";

export async function GET() {
  const aiMode = getActiveAiMode();
  const store = await readStore();
  return NextResponse.json({
    status: "ok",
    service: "MASTER AI",
    version: "1.0.0",
    aiMode,
    journeysCount: store.journeys.length,
    persistence: "json-file-with-memory-fallback",
  });
}
