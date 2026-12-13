import { MATH_TEMPLATE } from "./math.ts";
import { PHYSICS_TEMPLATE } from "./physics.ts";
import { CHEMISTRY_TEMPLATE } from "./chemistry.ts";
import { COMPUTER_SCIENCE_TEMPLATE } from "./computerScience.ts";
import { ENGINEERING_GRAPHICS_TEMPLATE } from "./engineeringGraphics.ts";
import { MECHANICAL_ENGINEERING_TEMPLATE } from "./mechanicalEngineering.ts";
import { EVS_TEMPLATE } from "./evs.ts";
import { DESIGN_THINKING_TEMPLATE } from "./designThinking.ts";
import { ENGLISH_TEMPLATE } from "./english.ts";
import { KANNADA_TEMPLATE } from "./kannada.ts";
import { AI_ML_TEMPLATE } from "./aiMl.ts";
import { CYBERSECURITY_TEMPLATE } from "./cybersecurity.ts";
import { getExpandedQuestionsForTopic } from "../questionBank/index.ts";
import type { ExamProfile, SubjectKey, SubjectTemplate } from "../types.ts";

function enrichTemplate(tpl: SubjectTemplate): SubjectTemplate {
  return {
    ...tpl,
    topics: tpl.topics.map((topic) => ({
      ...topic,
      questions: getExpandedQuestionsForTopic(topic),
    })),
  };
}

export const PRESET_TEMPLATES: Record<Exclude<SubjectKey, "custom">, SubjectTemplate> = {
  math: enrichTemplate(MATH_TEMPLATE),
  physics: enrichTemplate(PHYSICS_TEMPLATE),
  chemistry: enrichTemplate(CHEMISTRY_TEMPLATE),
  "computer-science": enrichTemplate(COMPUTER_SCIENCE_TEMPLATE),
  "ai-ml": enrichTemplate(AI_ML_TEMPLATE),
  cybersecurity: enrichTemplate(CYBERSECURITY_TEMPLATE),
  "engineering-graphics": enrichTemplate(ENGINEERING_GRAPHICS_TEMPLATE),
  "mechanical-engineering": enrichTemplate(MECHANICAL_ENGINEERING_TEMPLATE),
  evs: enrichTemplate(EVS_TEMPLATE),
  "design-thinking": enrichTemplate(DESIGN_THINKING_TEMPLATE),
  english: enrichTemplate(ENGLISH_TEMPLATE),
  kannada: enrichTemplate(KANNADA_TEMPLATE),
};

export const PRESET_TEMPLATE_LIST: SubjectTemplate[] = [
  PRESET_TEMPLATES.math,
  PRESET_TEMPLATES.physics,
  PRESET_TEMPLATES.chemistry,
  PRESET_TEMPLATES["computer-science"],
  PRESET_TEMPLATES["ai-ml"],
  PRESET_TEMPLATES.cybersecurity,
  PRESET_TEMPLATES["engineering-graphics"],
  PRESET_TEMPLATES["mechanical-engineering"],
  PRESET_TEMPLATES.evs,
  PRESET_TEMPLATES["design-thinking"],
  PRESET_TEMPLATES.english,
  PRESET_TEMPLATES.kannada,
];

function buildExamQuestions(tpl: SubjectTemplate) {
  // Select a balanced 12-question mock across all topics & all 4 difficulty tiers
  return tpl.topics.flatMap((topic) => {
    const curated = topic.questions.slice(0, 1);
    const hard = topic.questions.find((q) => q.tier === "synthesis" || q.tier === "challenge");
    const challenge = topic.questions.find((q) => q.tier === "challenge");
    return [curated[0], hard, challenge].filter(
      (q, idx, arr): q is NonNullable<typeof q> =>
        Boolean(q) && arr.findIndex((x) => x?.id === q?.id) === idx
    );
  });
}

export const EXAM_PROFILES: ExamProfile[] = [
  {
    id: "exam-math-calc",
    title: "STEM Mathematics & Calculus Readiness",
    subtitle: "Covers Algebra, Limits, Differential & Integral Calculus, Linear Algebra, and Probability",
    subjectKey: "math",
    durationMinutes: 25,
    passingPercentage: 70,
    syllabusVersion: "2026.1 (Verified Core Syllabus)",
    sourceLabel: "Verified Syllabus Mapping + Labeled AI Practice",
    mappedTopicIds: PRESET_TEMPLATES.math.topics.map((t) => t.id),
    questions: buildExamQuestions(PRESET_TEMPLATES.math),
  },
  {
    id: "exam-phys-core",
    title: "Physics Foundations & Mechanics/E&M Exam",
    subtitle: "Covers Kinematics, Conservation Laws, Circuits, Waves, and Quantum Basics",
    subjectKey: "physics",
    durationMinutes: 25,
    passingPercentage: 70,
    syllabusVersion: "2026.1 (Verified Core Syllabus)",
    sourceLabel: "Verified Syllabus Mapping + Labeled AI Practice",
    mappedTopicIds: PRESET_TEMPLATES.physics.topics.map((t) => t.id),
    questions: buildExamQuestions(PRESET_TEMPLATES.physics),
  },
  {
    id: "exam-chem-core",
    title: "General & Organic Chemistry Mock Exam",
    subtitle: "Covers Periodicity, Bonding/Stoichiometry, Thermodynamics, Kinetics, and Organic Mechanisms",
    subjectKey: "chemistry",
    durationMinutes: 25,
    passingPercentage: 70,
    syllabusVersion: "2026.1 (Verified Core Syllabus)",
    sourceLabel: "Verified Syllabus Mapping + Labeled AI Practice",
    mappedTopicIds: PRESET_TEMPLATES.chemistry.topics.map((t) => t.id),
    questions: buildExamQuestions(PRESET_TEMPLATES.chemistry),
  },
  {
    id: "exam-cs-core",
    title: "Computer Science Core & Systems Assessment",
    subtitle: "Covers Complexity, Data Structures, Algorithms, OS/Networking, and Distributed Databases",
    subjectKey: "computer-science",
    durationMinutes: 25,
    passingPercentage: 70,
    syllabusVersion: "2026.1 (Verified Core Syllabus)",
    sourceLabel: "Verified Syllabus Mapping + Labeled AI Practice",
    mappedTopicIds: PRESET_TEMPLATES["computer-science"].topics.map((t) => t.id),
    questions: buildExamQuestions(PRESET_TEMPLATES["computer-science"]),
  },
  {
    id: "exam-eg-core",
    title: "Engineering Graphics & CAD (MEF103B)",
    subtitle: "Orthographic Projections of Points/Lines/Planes/Solids, Sections, Development & Isometric Scale",
    subjectKey: "engineering-graphics",
    durationMinutes: 25,
    passingPercentage: 70,
    syllabusVersion: "2026.1 (B.Tech Drive Notes)",
    sourceLabel: "MSRUAS MEF103B Syllabus + Adaptive Practice",
    mappedTopicIds: PRESET_TEMPLATES["engineering-graphics"].topics.map((t) => t.id),
    questions: buildExamQuestions(PRESET_TEMPLATES["engineering-graphics"]),
  },
  {
    id: "exam-mech-core",
    title: "Mechanical Engineering Mock Exam (MED101A)",
    subtitle: "Energy Plants, IC Engines & EVs, Lathe/Drilling/Welding & Belt/Gear Drives",
    subjectKey: "mechanical-engineering",
    durationMinutes: 25,
    passingPercentage: 70,
    syllabusVersion: "2026.1 (B.Tech Drive Notes)",
    sourceLabel: "MSRUAS MED101A Syllabus + Numerical Practice",
    mappedTopicIds: PRESET_TEMPLATES["mechanical-engineering"].topics.map((t) => t.id),
    questions: buildExamQuestions(PRESET_TEMPLATES["mechanical-engineering"]),
  },
  {
    id: "exam-evs-core",
    title: "Environmental Studies Assessment (MCC102A)",
    subtitle: "Natural Resources, Biodiversity Hotspots, Pollution Control & Indian Environmental Acts",
    subjectKey: "evs",
    durationMinutes: 20,
    passingPercentage: 70,
    syllabusVersion: "2026.1 (MCC102A Term Test QB)",
    sourceLabel: "MSRUAS MCC102A Question Bank",
    mappedTopicIds: PRESET_TEMPLATES.evs.topics.map((t) => t.id),
    questions: buildExamQuestions(PRESET_TEMPLATES.evs),
  },
  {
    id: "exam-dt-core",
    title: "Design Thinking & Idea Lab Exam",
    subtitle: "Self-Awareness, Kolb's Learning Styles, 5-Stage HCD, Prototyping & Biomimicry",
    subjectKey: "design-thinking",
    durationMinutes: 20,
    passingPercentage: 70,
    syllabusVersion: "2026.1 (Unit 1 & 2 Question Bank)",
    sourceLabel: "Design Thinking 95-Question Bank",
    mappedTopicIds: PRESET_TEMPLATES["design-thinking"].topics.map((t) => t.id),
    questions: buildExamQuestions(PRESET_TEMPLATES["design-thinking"]),
  },
  {
    id: "exam-eng-core",
    title: "Professional English — Precis Assessment (19TSH120A)",
    subtitle: "5 Cs of Precis Writing, 1/3rd Condensation Rules, Indirect Speech & Passage Comprehension",
    subjectKey: "english",
    durationMinutes: 15,
    passingPercentage: 70,
    syllabusVersion: "2026.1 (19TSH120A Lecture Notes)",
    sourceLabel: "MSRUAS Professional Communication Notes",
    mappedTopicIds: PRESET_TEMPLATES.english.topics.map((t) => t.id),
    questions: buildExamQuestions(PRESET_TEMPLATES.english),
  },
  {
    id: "exam-kan-core",
    title: "Kannada Kali Competency Check",
    subtitle: "49 Varnamale Letters, Numerals 1-100, Vocabulary, Opposites & Conversational Kannada",
    subjectKey: "kannada",
    durationMinutes: 15,
    passingPercentage: 70,
    syllabusVersion: "2026.1 (Kannada Kali Deck)",
    sourceLabel: "MSRUAS Kannada Kali Study Deck",
    mappedTopicIds: PRESET_TEMPLATES.kannada.topics.map((t) => t.id),
    questions: buildExamQuestions(PRESET_TEMPLATES.kannada),
  },
  {
    id: "exam-ai-ml",
    title: "AI, Machine Learning & LLM Foundations Exam",
    subtitle: "Gradient Descent, Neural Nets, Backpropagation & Transformers",
    subjectKey: "ai-ml",
    durationMinutes: 20,
    passingPercentage: 70,
    syllabusVersion: "2026.1 (Verified AI/ML Syllabus)",
    sourceLabel: "Verified Curriculum + Tiered Question Bank",
    mappedTopicIds: PRESET_TEMPLATES["ai-ml"].topics.map((t) => t.id),
    questions: buildExamQuestions(PRESET_TEMPLATES["ai-ml"]),
  },
  {
    id: "exam-cybersecurity",
    title: "Cybersecurity, Cryptography & Zero-Trust Exam",
    subtitle: "AES/scrypt, OWASP AppSec Defense, Firewalls & TLS Architecture",
    subjectKey: "cybersecurity",
    durationMinutes: 20,
    passingPercentage: 70,
    syllabusVersion: "2026.1 (Verified Security Syllabus)",
    sourceLabel: "Verified Curriculum + Tiered Question Bank",
    mappedTopicIds: PRESET_TEMPLATES.cybersecurity.topics.map((t) => t.id),
    questions: buildExamQuestions(PRESET_TEMPLATES.cybersecurity),
  },
];

export function getTemplateByKey(key: SubjectKey): SubjectTemplate | undefined {
  if (key === "custom") return undefined;
  return PRESET_TEMPLATES[key];
}
