import { NextResponse } from "next/server";
import { GeminiProviderError, solveAnyProblem, type RuntimeApiKeys } from "@/lib/aiEngine";
import { parseSafeJsonRequest } from "@/lib/securityFirewall";
import type { AcademicLevelId, AiEngineChoice } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const safeBody = await parseSafeJsonRequest<{
      problem?: string;
      level?: AcademicLevelId;
      domain?: string;
      preferredProvider?: AiEngineChoice;
      apiKeys?: RuntimeApiKeys;
    }>(req, "/api/v1/solve");

    if (!safeBody.ok) {
      return NextResponse.json(
        { error: safeBody.error, rule: safeBody.rule },
        { status: safeBody.status }
      );
    }

    const body = safeBody.data;

    const problem = (body.problem || "").trim();
    if (!problem) {
      return NextResponse.json(
        { error: "Please enter a problem or question to solve." },
        { status: 400 }
      );
    }

    const result = await solveAnyProblem({
      problem,
      level: body.level,
      domain: body.domain,
      preferredProvider: body.preferredProvider,
      apiKeys: body.apiKeys,
    });

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof GeminiProviderError) {
      return NextResponse.json(
        { error: err.message, provider: "gemini" },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      { error: "Invalid problem solver payload." },
      { status: 400 }
    );
  }
}
