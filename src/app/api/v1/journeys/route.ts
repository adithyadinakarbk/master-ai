import { NextResponse } from "next/server";
import { parseSafeJsonRequest } from "@/lib/securityFirewall";
import {
  buildCustomJourney,
  buildJourneyFromAcademicSubject,
  buildJourneyFromTemplate,
  getPresetTemplate,
  readStore,
  updateStore,
} from "@/lib/storage";
import type { AcademicLevelId, SubjectKey } from "@/lib/types";

export async function GET() {
  const store = await readStore();
  return NextResponse.json({
    learnerName: store.learnerName,
    streakDays: store.streakDays,
    dailyGoalMinutes: store.dailyGoalMinutes,
    minutesStudiedToday: store.minutesStudiedToday,
    studyTasks: store.studyTasks,
    journeys: store.journeys,
  });
}

export async function POST(req: Request) {
  try {
    const safeBody = await parseSafeJsonRequest<{
      templateKey?: SubjectKey;
      academicBandId?: AcademicLevelId;
      academicSubjectId?: string;
      subject?: string;
      learner_level?: "beginner" | "intermediate" | "advanced";
      learnerLevel?: "beginner" | "intermediate" | "advanced";
      goal?: string;
    }>(req, "/api/v1/journeys");

    if (!safeBody.ok) {
      return NextResponse.json(
        { error: safeBody.error, rule: safeBody.rule },
        { status: safeBody.status }
      );
    }

    const body = safeBody.data;

    const level = body.learnerLevel || body.learner_level || "beginner";
    const templateKey = body.templateKey;
    const tpl = templateKey ? getPresetTemplate(templateKey) : undefined;
    const academicJourney =
      body.academicBandId && body.academicSubjectId
        ? buildJourneyFromAcademicSubject(
            body.academicBandId,
            body.academicSubjectId,
            body.goal
          )
        : undefined;

    if (!academicJourney && !tpl && (!body.subject || !body.subject.trim())) {
      return NextResponse.json(
        { error: "Provide either a valid preset templateKey, academic course ID, or a non-empty subject." },
        { status: 400 }
      );
    }

    const journey =
      academicJourney ||
      (tpl
        ? buildJourneyFromTemplate(tpl, level, body.goal)
        : buildCustomJourney(body.subject!.trim(), level, body.goal));

    await updateStore((state) => {
      state.journeys.unshift(journey);
      return state;
    });

    return NextResponse.json(journey, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }
}
