import { NextResponse } from "next/server";
import { updateStore } from "@/lib/storage";

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as { taskId?: string; completed?: boolean };
    if (!body.taskId) {
      return NextResponse.json({ error: "taskId is required." }, { status: 400 });
    }
    const nextState = await updateStore((state) => {
      const task = state.studyTasks.find((t) => t.id === body.taskId);
      if (task) {
        task.completed = typeof body.completed === "boolean" ? body.completed : !task.completed;
        if (task.completed) {
          state.minutesStudiedToday += task.durationMinutes;
        }
      }
      return state;
    });
    return NextResponse.json({ studyTasks: nextState.studyTasks, minutesStudiedToday: nextState.minutesStudiedToday });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
