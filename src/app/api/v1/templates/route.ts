import { NextResponse } from "next/server";
import { PRESET_TEMPLATE_LIST } from "@/lib/templates";

export async function GET() {
  return NextResponse.json({
    templates: PRESET_TEMPLATE_LIST.map((tpl) => ({
      key: tpl.key,
      title: tpl.title,
      subtitle: tpl.subtitle,
      badge: tpl.badge,
      accentColor: tpl.accentColor,
      iconName: tpl.iconName,
      defaultGoal: tpl.defaultGoal,
      recommendedExamId: tpl.recommendedExamId,
      topicCount: tpl.topics.length,
      chapterCount: tpl.chapters.length,
    })),
  });
}
