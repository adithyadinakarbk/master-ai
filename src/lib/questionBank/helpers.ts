import type { AssessmentQuestion, QuestionSource, QuestionTier } from "../types.ts";

export const TIER_PLAN: Array<{ tier: QuestionTier; count: number }> = [
  { tier: "foundation", count: 30 },
  { tier: "application", count: 30 },
  { tier: "synthesis", count: 25 },
  { tier: "challenge", count: 23 },
]; // 108 generated questions per topic (+ curated core questions = 109-110 per topic)

export function buildChoiceQuestion(params: {
  id: string;
  topicId: string;
  tier: QuestionTier;
  source?: QuestionSource;
  prompt: string;
  correctAnswer: string;
  distractors: string[];
  hint: string;
  explanation: string;
  misconceptionNote: string;
  rotateIndex: number;
}): AssessmentQuestion {
  const uniqueDistractors: string[] = [];
  for (const d of params.distractors) {
    if (d !== params.correctAnswer && !uniqueDistractors.includes(d)) {
      uniqueDistractors.push(d);
    }
  }
  let pad = 1;
  while (uniqueDistractors.length < 3) {
    const candidate = `${params.correctAnswer} (variant ${pad++})`;
    if (candidate !== params.correctAnswer && !uniqueDistractors.includes(candidate)) {
      uniqueDistractors.push(candidate);
    }
  }

  const slot = Math.abs(params.rotateIndex) % 4;
  const options = [...uniqueDistractors.slice(0, 3)];
  options.splice(slot, 0, params.correctAnswer);

  return {
    id: params.id,
    topicId: params.topicId,
    tier: params.tier,
    source: params.source ?? (params.rotateIndex % 3 === 0 ? "official-syllabus" : "ai-generated"),
    prompt: params.prompt,
    options,
    correctIndex: slot,
    hint: params.hint,
    explanation: params.explanation,
    misconceptionNote: params.misconceptionNote,
  };
}

export function numericDistractors(correct: number, unit = "", decimals = 0): string[] {
  const fmt = (n: number) => {
    const val = decimals > 0 ? Number(n.toFixed(decimals)).toString() : String(Math.round(n));
    return unit ? `${val} ${unit}` : val;
  };
  const candidates = [
    correct + (decimals > 0 ? 1 : 1),
    correct - (decimals > 0 ? 1 : 1),
    correct * 2 + (correct === 0 ? 3 : 0),
    correct + 4,
    Math.abs(correct) + 2,
    correct - 2,
  ];
  const correctStr = fmt(correct);
  const out: string[] = [];
  for (const c of candidates) {
    const s = fmt(c);
    if (s !== correctStr && !out.includes(s)) {
      out.push(s);
    }
    if (out.length === 3) break;
  }
  return out;
}
