import { NextResponse } from "next/server";
import { parseSafeJsonRequest } from "@/lib/securityFirewall";
import { readStore, updateStore } from "@/lib/storage";

export async function GET() {
  const store = await readStore();
  return NextResponse.json({
    learnerName: store.learnerName,
    dailyGoalMinutes: store.dailyGoalMinutes,
    streakDays: store.streakDays,
    minutesStudiedToday: store.minutesStudiedToday,
  });
}

export async function PATCH(req: Request) {
  try {
    const safeBody = await parseSafeJsonRequest<{
      learnerName?: string;
      dailyGoalMinutes?: number;
    }>(req, "/api/v1/profile");

    if (!safeBody.ok) {
      return NextResponse.json(
        { error: safeBody.error, rule: safeBody.rule },
        { status: safeBody.status }
      );
    }

    const body = safeBody.data;

    const nextName =
      typeof body.learnerName === "string" && body.learnerName.trim()
        ? body.learnerName.trim().slice(0, 60)
        : undefined;
    const nextGoal =
      typeof body.dailyGoalMinutes === "number" &&
      Number.isFinite(body.dailyGoalMinutes)
        ? Math.max(10, Math.min(480, Math.round(body.dailyGoalMinutes)))
        : undefined;

    const updated = await updateStore((state) => {
      if (nextName !== undefined) state.learnerName = nextName;
      if (nextGoal !== undefined) state.dailyGoalMinutes = nextGoal;
      return state;
    });

    return NextResponse.json({
      learnerName: updated.learnerName,
      dailyGoalMinutes: updated.dailyGoalMinutes,
      streakDays: updated.streakDays,
      minutesStudiedToday: updated.minutesStudiedToday,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid profile settings payload." },
      { status: 400 }
    );
  }
}
