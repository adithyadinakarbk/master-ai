import type { AssessmentQuestion, QuestionTier, TopicNode } from "../types.ts";
import { buildChoiceQuestion, TIER_PLAN } from "./helpers.ts";
import { generateMathQuestions } from "./mathQuestions.ts";
import { generatePhysicsQuestions } from "./physicsQuestions.ts";
import { generateChemistryQuestions } from "./chemistryQuestions.ts";
import { generateCsQuestions } from "./csQuestions.ts";
import { generateDriveQuestions, hasDriveQuestionBank } from "./driveQuestions.ts";
import { generateAiMlQuestions } from "./aiMlQuestions.ts";
import { generateCybersecurityQuestions } from "./cybersecurityQuestions.ts";
import { generateEnglishQuestions } from "./englishQuestions.ts";
import {
  generateAcademicTopicQuestions,
  isAcademicLadderTopicId,
} from "./academicQuestions.ts";

function generateCustomTopicQuestions(topic: TopicNode): AssessmentQuestion[] {
  const out: AssessmentQuestion[] = [];
  let seq = 0;
  for (const { tier, count } of TIER_PLAN) {
    for (let k = 0; k < count; k++) {
      seq += 1;
      const id = `${topic.id}-bank-${tier}-${k + 1}`;
      const concept =
        topic.lesson.coreConcepts[seq % Math.max(1, topic.lesson.coreConcepts.length)] ||
        topic.summary;
      out.push(
        buildChoiceQuestion({
          id,
          topicId: topic.id,
          tier,
          rotateIndex: seq,
          prompt: `[${tier.toUpperCase()} #${k + 1}] In "${topic.title}", which principle best supports independent problem solving?`,
          correctAnswer: concept,
          distractors: [
            "Skip prerequisite checks and memorize final answers only",
            "Assume lesson viewing alone guarantees long-term mastery",
            "Ignore edge cases and boundary verification",
          ],
          hint: topic.lesson.intuition || `Review core objectives of ${topic.title}.`,
          explanation: `Verified principle for ${topic.title}: ${concept}`,
          misconceptionNote: topic.lesson.commonMistake || "Verify assumptions before concluding.",
        })
      );
    }
  }
  return out;
}

const bankCache = new Map<string, AssessmentQuestion[]>();

/**
 * Returns the full 108+ question bank for any topic across all 4 difficulty levels
 * (foundation, application, synthesis, challenge), combining curated core items
 * with domain-verified parametric problems.
 */
export function getExpandedQuestionsForTopic(topic: TopicNode): AssessmentQuestion[] {
  if (topic.questions.length >= 100) {
    return topic.questions;
  }
  const cached = bankCache.get(topic.id);
  if (cached) {
    return cached;
  }

  let generated: AssessmentQuestion[];
  if (topic.id.startsWith("aiml-")) {
    generated = generateAiMlQuestions(topic.id);
  } else if (topic.id.startsWith("sec-")) {
    generated = generateCybersecurityQuestions(topic.id);
  } else if (topic.id.startsWith("eng-")) {
    generated = generateEnglishQuestions(topic.id);
  } else if (hasDriveQuestionBank(topic.id)) {
    generated = generateDriveQuestions(topic.id);
  } else if (isAcademicLadderTopicId(topic.id)) {
    generated = generateAcademicTopicQuestions(topic);
  } else if (topic.id.startsWith("math-")) {
    generated = generateMathQuestions(topic.id);
  } else if (topic.id.startsWith("phys-")) {
    generated = generatePhysicsQuestions(topic.id);
  } else if (topic.id.startsWith("chem-")) {
    generated = generateChemistryQuestions(topic.id);
  } else if (topic.id.startsWith("cs-")) {
    generated = generateCsQuestions(topic.id);
  } else {
    generated = generateCustomTopicQuestions(topic);
  }

  const combined = [...topic.questions, ...generated];
  bankCache.set(topic.id, combined);
  return combined;
}

export function getDifficultyCounts(questions: AssessmentQuestion[]): Record<QuestionTier, number> {
  const counts: Record<QuestionTier, number> = {
    foundation: 0,
    application: 0,
    synthesis: 0,
    challenge: 0,
  };
  for (const q of questions) {
    counts[q.tier] += 1;
  }
  return counts;
}
