import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { PRESET_TEMPLATES, PRESET_TEMPLATE_LIST } from "./templates/index.ts";
import { getExpandedQuestionsForTopic } from "./questionBank/index.ts";
import { getAcademicBand } from "./academicLadder.ts";
import { retrieveSubjectNotesContext } from "./subjectNotesKB.ts";
import { topologicalSortTopics } from "./toposort.ts";
import type {
  AcademicLevelId,
  ChapterNode,
  LearningJourney,
  MasteryEvidenceRecord,
  StoreState,
  SubjectKey,
  SubjectTemplate,
  TopicNode,
} from "./types.ts";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "master-ai-store.json");

let memoryFallbackStore: StoreState | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function createInitialMastery(topics: TopicNode[]): Record<string, MasteryEvidenceRecord> {
  const now = new Date().toISOString();
  const map: Record<string, MasteryEvidenceRecord> = {};
  for (const topic of topics) {
    map[topic.id] = {
      topicId: topic.id,
      status: "not_started",
      attempts: 0,
      correctAttempts: 0,
      highestTierPassed: null,
      hintsUsed: 0,
      lastScore: 0,
      lessonViewed: false,
      lastReviewedAt: now,
      evidenceSummary: "Not yet assessed. Complete adaptive practice to establish mastery evidence.",
    };
  }
  return map;
}

export function buildJourneyFromTemplate(
  template: SubjectTemplate,
  learnerLevel: "beginner" | "intermediate" | "advanced" = "beginner",
  goal?: string
): LearningJourney {
  const now = new Date().toISOString();
  const { orderedIds } = topologicalSortTopics(template.topics);
  const shortId = crypto.randomBytes(4).toString("hex");
  return {
    id: `journey-${template.key}-${shortId}`,
    templateKey: template.key,
    subject: template.title,
    learnerLevel,
    goal: goal?.trim() || template.defaultGoal,
    createdAt: now,
    updatedAt: now,
    chapters: template.chapters,
    topics: template.topics,
    recommendedOrder: orderedIds,
    mastery: createInitialMastery(template.topics),
  };
}

export function buildCustomJourney(
  subject: string,
  learnerLevel: "beginner" | "intermediate" | "advanced" = "beginner",
  goal?: string
): LearningJourney {
  const now = new Date().toISOString();
  const slug = subject
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "subject";
  const shortId = crypto.randomBytes(4).toString("hex");
  const chapters: ChapterNode[] = [
    {
      id: `${slug}-ch-1`,
      title: `${subject} Foundations`,
      description: `Core vocabulary, mental models, and prerequisite concepts for ${subject}.`,
      order: 1,
    },
    {
      id: `${slug}-ch-2`,
      title: `Applied ${subject} & Mastery`,
      description: `Problem solving, synthesis, and independent verification in ${subject}.`,
      order: 2,
    },
  ];
  const topics: TopicNode[] = [
    {
      id: `${slug}-top-1`,
      chapterId: `${slug}-ch-1`,
      title: `Core Concepts of ${subject}`,
      summary: `First-principles introduction to ${subject} at ${learnerLevel} level.`,
      estimatedMinutes: 25,
      prerequisites: [],
      objectives: [
        `Understand the foundational principles of ${subject}.`,
        `Connect core terminology to practical examples.`,
      ],
      examTags: [subject, "Diagnostic"],
      lesson: {
        intuition: `Learning ${subject} effectively starts by building a clear mental map of its core ideas before memorizing isolated procedures.`,
        coreConcepts: [
          `Identify the primary building blocks and invariants in ${subject}.`,
          `Contrast novice heuristics with expert mental models.`,
          `Verify understanding with concrete worked examples.`,
        ],
        workedExample: {
          problem: `Apply foundational ${subject} reasoning to a starter scenario.`,
          steps: [
            "Define known inputs and desired outcome clearly.",
            `Select the core ${subject} principle that links inputs to output.`,
            "Check boundary conditions and sanity-check the result.",
          ],
          answer: `Structured ${subject} solution verified against core principles.`,
        },
        realWorldLink: `${subject} principles power real-world analysis, decision making, and system design.`,
        commonMistake: `Skipping foundational definitions in ${subject} and jumping straight to complex applications.`,
        checkQuestion: `In your own words, what problem does ${subject} primarily help solve?`,
      },
      questions: [
        {
          id: `${slug}-q1`,
          topicId: `${slug}-top-1`,
          tier: "foundation",
          source: "ai-generated",
          prompt: `When starting ${subject} at the ${learnerLevel} level, what is the strongest first step?`,
          options: [
            "Memorize advanced edge cases before basics",
            "Establish core mental models and verify with a simple example",
            "Skip diagnostics and assume mastery",
            "Ignore prerequisite dependencies",
          ],
          correctIndex: 1,
          hint: "MASTER AI emphasizes prerequisite-aware, evidence-based progression.",
          explanation: "Building core mental models and testing them on concrete examples establishes durable understanding.",
          misconceptionNote: "Viewing material without independent checks does not demonstrate mastery.",
        },
      ],
      flashcards: [
        {
          id: `fc-${slug}-1`,
          topicId: `${slug}-top-1`,
          front: `${subject} First Principle`,
          back: `Anchor every ${subject} problem in its foundational definitions and boundary checks.`,
          tag: subject,
        },
      ],
    },
    {
      id: `${slug}-top-2`,
      chapterId: `${slug}-ch-2`,
      title: `Applied Problem Solving in ${subject}`,
      summary: `Multi-step application and misconception checks for ${subject}.`,
      estimatedMinutes: 30,
      prerequisites: [`${slug}-top-1`],
      objectives: [
        `Apply ${subject} independently to unfamiliar scenarios.`,
        `Diagnose and correct common misconceptions.`,
      ],
      examTags: [subject, "Application"],
      lesson: {
        intuition: `Once foundational ${subject} concepts are solid, real mastery comes from transferring them to new problems without hints.`,
        coreConcepts: [
          "Decompose multi-step problems into prerequisite sub-goals.",
          "Explain why incorrect approaches fail.",
        ],
        workedExample: {
          problem: `Solve an applied ${subject} challenge combining two concepts.`,
          steps: [
            "Identify which foundational rule applies first.",
            "Combine intermediate results and verify units/assumptions.",
          ],
          answer: "Verified multi-step solution.",
        },
        realWorldLink: `Independent problem solving is the core standard for mastery and exam readiness in ${subject}.`,
        commonMistake: "Confusing passive recognition with active recall.",
        checkQuestion: `How would you test whether someone genuinely understands ${subject}?`,
      },
      questions: [
        {
          id: `${slug}-q2`,
          topicId: `${slug}-top-2`,
          tier: "application",
          source: "ai-generated",
          prompt: `Which condition best proves mastery of ${subject}?`,
          options: [
            "Reading the lesson summary once",
            "Passing multi-tier problems independently and retaining concepts over time",
            "Using hints on every question",
            "Skipping prerequisite topics",
          ],
          correctIndex: 1,
          hint: "Mastery requires independent evidence across tiers and retention.",
          explanation: "True mastery combines independent problem solving across difficulty tiers with spaced retention.",
          misconceptionNote: "Lesson viewing alone is never sufficient for mastery.",
        },
      ],
      flashcards: [
        {
          id: `fc-${slug}-2`,
          topicId: `${slug}-top-2`,
          front: `${subject} Mastery Standard`,
          back: "Independent application + misconception avoidance + retention over time.",
          tag: subject,
        },
      ],
    },
  ];

  const expandedTopics = topics.map((t) => ({
    ...t,
    questions: getExpandedQuestionsForTopic(t),
  }));

  const { orderedIds } = topologicalSortTopics(expandedTopics);
  return {
    id: `journey-${slug}-${shortId}`,
    templateKey: "custom",
    subject,
    learnerLevel,
    goal: goal?.trim() || `Master ${subject} from ${learnerLevel} foundations to independent application.`,
    createdAt: now,
    updatedAt: now,
    chapters,
    topics: expandedTopics,
    recommendedOrder: orderedIds,
    mastery: createInitialMastery(expandedTopics),
  };
}

/**
 * Builds a complete multi-topic LearningJourney for any Class 6–12, UG, PG, or Ph.D
 * subject in ACADEMIC_BANDS, mapping every listed concept into its own TopicNode
 * grounded in curated lecture notes and 108+ topic-specific MCQs per topic.
 */
export function buildJourneyFromAcademicSubject(
  bandId: AcademicLevelId,
  subjectId: string,
  goalOverride?: string
): LearningJourney | undefined {
  const band = getAcademicBand(bandId);
  const spec = band.subjects.find((s) => s.id === subjectId);
  if (!spec) return undefined;

  if (spec.linkedTemplateKey && PRESET_TEMPLATES[spec.linkedTemplateKey]) {
    const linked = PRESET_TEMPLATES[spec.linkedTemplateKey];
    const journey = buildJourneyFromTemplate(
      linked,
      spec.recommendedLevel,
      goalOverride || spec.goal
    );
    return {
      ...journey,
      subject: `${spec.name} (${band.shortLabel})`,
    };
  }

  const now = new Date().toISOString();
  const shortId = crypto.randomBytes(4).toString("hex");
  const splitAt = Math.ceil(spec.concepts.length / 2);
  const chapters: ChapterNode[] = [
    {
      id: `${spec.id}-ch-1`,
      title: `${band.shortLabel} Core Foundations`,
      description: `Primary theory, equations, and mental models in ${spec.name}.`,
      order: 1,
    },
    {
      id: `${spec.id}-ch-2`,
      title: `Applied Mastery & Frontier Synthesis`,
      description: `Problem solving, derivations, and exam-level synthesis in ${spec.name}.`,
      order: 2,
    },
  ];

  const kbMatch = retrieveSubjectNotesContext(
    `${spec.name} ${spec.concepts.join(" ")}`,
    spec.domain,
    1
  )[0];

  const rawTopics: TopicNode[] = spec.concepts.map((concept, idx) => {
    const topicId = `${spec.id}-top-${idx + 1}`;
    const prevId = idx > 0 ? `${spec.id}-top-${idx}` : null;
    const kbPoints = kbMatch?.keyPoints || [];
    const kbFormulas = kbMatch?.formulasAndTheorems || [];
    const focusPoint = kbPoints[idx % Math.max(1, kbPoints.length)] || spec.goal;
    const formulaPoint = kbFormulas[idx % Math.max(1, kbFormulas.length)] || spec.sampleProblem;

    return {
      id: topicId,
      chapterId: idx < splitAt ? `${spec.id}-ch-1` : `${spec.id}-ch-2`,
      title: concept,
      summary: `${spec.domain} (${band.shortLabel}) mastery module covering ${concept}.`,
      estimatedMinutes: 30,
      prerequisites: prevId ? [prevId] : [],
      objectives: [
        `Master core definitions and invariants of ${concept}.`,
        `Apply ${concept} to quantitative ${spec.domain} problems cleanly.`,
      ],
      examTags: [band.shortLabel, spec.domain, concept],
      lesson: {
        intuition:
          kbMatch?.summary ||
          `${concept} is a foundational pillar of ${spec.name}. Build intuition from governing invariants before computing formulas.`,
        coreConcepts: [
          focusPoint,
          formulaPoint,
          `Verify assumptions, boundary conditions, and units when solving ${concept} problems.`,
        ],
        workedExample: {
          problem: idx === 0 ? spec.sampleProblem : `Analyze a core ${concept} problem in ${spec.name}.`,
          steps: [
            `Identify the governing theorem or physical law for ${concept}.`,
            `Reference verified note: ${formulaPoint}.`,
            `Check edge cases and verify consistency with ${spec.domain} principles.`,
          ],
          answer: kbMatch?.workedExample || `Verified ${concept} solution grounded in ${spec.domain} theory.`,
        },
        realWorldLink: kbMatch?.driveFolder
          ? `Grounded in synced notes (${kbMatch.driveFolder}) and ${spec.domain} applications.`
          : `${concept} underpins production engineering and research across ${spec.domain}.`,
        commonMistake: `Applying ${concept} formulas blindly without checking boundary hypotheses or domain validity.`,
        checkQuestion: `What key condition or invariant governs ${concept}?`,
      },
      questions: [],
      flashcards: [
        {
          id: `fc-${spec.id}-${idx + 1}`,
          topicId,
          front: concept,
          back: focusPoint,
          tag: spec.domain,
        },
      ],
    };
  });

  const expandedTopics = rawTopics.map((t) => ({
    ...t,
    questions: getExpandedQuestionsForTopic(t),
  }));

  const { orderedIds } = topologicalSortTopics(expandedTopics);
  return {
    id: `journey-${spec.id}-${shortId}`,
    templateKey: "custom",
    subject: spec.name,
    learnerLevel: spec.recommendedLevel,
    goal: goalOverride?.trim() || spec.goal,
    createdAt: now,
    updatedAt: now,
    chapters,
    topics: expandedTopics,
    recommendedOrder: orderedIds,
    mastery: createInitialMastery(expandedTopics),
  };
}

function createSeedStore(): StoreState {
  // Seed all 4 requested preset templates so users can start Math, Physics, Chemistry, or CS immediately
  const seededJourneys = PRESET_TEMPLATE_LIST.map((tpl) =>
    buildJourneyFromTemplate(tpl, "beginner")
  );
  // Pre-seed one realistic partial progress sample on Mathematics Algebra so shared Mastery -> Exam credit is visible out of the box
  const mathJourney = seededJourneys.find((j) => j.templateKey === "math");
  if (mathJourney && mathJourney.mastery["math-alg"]) {
    mathJourney.mastery["math-alg"] = {
      topicId: "math-alg",
      status: "mastered",
      attempts: 2,
      correctAttempts: 2,
      highestTierPassed: "application",
      hintsUsed: 0,
      lastScore: 100,
      lessonViewed: true,
      lastReviewedAt: new Date().toISOString(),
      evidenceSummary: "Demonstrated 100% accuracy across foundation and application tiers with 0 hints.",
    };
  }

  return {
    learnerName: "Explorer",
    streakDays: 3,
    dailyGoalMinutes: 45,
    minutesStudiedToday: 15,
    journeys: seededJourneys,
    examAttempts: [],
    studyTasks: [
      {
        id: "task-1",
        title: "Master Limits & Continuity (Math)",
        subjectKey: "math",
        topicId: "math-lim",
        durationMinutes: 25,
        completed: false,
        dueLabel: "Today",
      },
      {
        id: "task-2",
        title: "Review Kinematics Free-Body Diagrams (Physics)",
        subjectKey: "physics",
        topicId: "phys-kin",
        durationMinutes: 20,
        completed: false,
        dueLabel: "Today",
      },
      {
        id: "task-3",
        title: "Practice Electron Configurations (Chemistry)",
        subjectKey: "chemistry",
        topicId: "chem-atom",
        durationMinutes: 20,
        completed: false,
        dueLabel: "Tomorrow",
      },
      {
        id: "task-4",
        title: "Complete Big-O Complexity Check (Computer Science)",
        subjectKey: "computer-science",
        topicId: "cs-found",
        durationMinutes: 25,
        completed: false,
        dueLabel: "Tomorrow",
      },
    ],
  };
}

const SUBJECT_DISPLAY_ORDER = [
  "math",
  "physics",
  "chemistry",
  "computer-science",
  "engineering-graphics",
  "mechanical-engineering",
  "design-thinking",
  "evs",
  "english",
  "kannada",
];

function deduplicateAndSortJourneys(list: LearningJourney[]): LearningJourney[] {
  const bySubject = new Map<string, LearningJourney>();
  for (const j of list) {
    const key = j.subject.trim().toLowerCase();
    const existing = bySubject.get(key);
    if (!existing) {
      bySubject.set(key, j);
      continue;
    }
    // Prefer preset template over duplicate custom journeys, or keep whichever has more mastery activity
    const existingAttempts = Object.values(existing.mastery).reduce(
      (sum, m) => sum + m.attempts,
      0
    );
    const nextAttempts = Object.values(j.mastery).reduce(
      (sum, m) => sum + m.attempts,
      0
    );
    const nextIsPreset = j.templateKey !== "custom" && existing.templateKey === "custom";
    if (nextIsPreset || (j.templateKey === existing.templateKey && nextAttempts > existingAttempts)) {
      bySubject.set(key, j);
    }
  }

  return Array.from(bySubject.values()).sort((a, b) => {
    const idxA = SUBJECT_DISPLAY_ORDER.indexOf(a.templateKey);
    const idxB = SUBJECT_DISPLAY_ORDER.indexOf(b.templateKey);
    const rankA = idxA >= 0 ? idxA : 100;
    const rankB = idxB >= 0 ? idxB : 100;
    if (rankA !== rankB) return rankA - rankB;
    return a.subject.localeCompare(b.subject);
  });
}

export async function readStore(): Promise<StoreState> {
  const hydrateJourneys = (state: StoreState): StoreState => {
    state.journeys = deduplicateAndSortJourneys(state.journeys).map((j) => {
      const preset = j.templateKey !== "custom" ? PRESET_TEMPLATES[j.templateKey] : undefined;
      if (preset) {
        // Merge any new B.Tech Drive chapters/topics into existing persisted preset journeys while keeping user mastery intact
        const existingById = new Map(j.topics.map((t) => [t.id, t]));
        const mergedTopics = preset.topics.map((tplTopic) => {
          const prev = existingById.get(tplTopic.id);
          return prev
            ? { ...tplTopic, questions: getExpandedQuestionsForTopic(tplTopic) }
            : { ...tplTopic, questions: getExpandedQuestionsForTopic(tplTopic) };
        });
        const mergedMastery = { ...j.mastery };
        const now = new Date().toISOString();
        for (const t of mergedTopics) {
          if (!mergedMastery[t.id]) {
            mergedMastery[t.id] = {
              topicId: t.id,
              status: "not_started",
              attempts: 0,
              correctAttempts: 0,
              highestTierPassed: null,
              hintsUsed: 0,
              lastScore: 0,
              lessonViewed: false,
              lastReviewedAt: now,
              evidenceSummary: "Not yet assessed. Complete adaptive practice to establish mastery evidence.",
            };
          }
        }
        const { orderedIds } = topologicalSortTopics(mergedTopics);
        return {
          ...j,
          chapters: preset.chapters,
          topics: mergedTopics,
          recommendedOrder: orderedIds,
          mastery: mergedMastery,
        };
      }
      return {
        ...j,
        topics: j.topics.map((t) => ({
          ...t,
          questions: getExpandedQuestionsForTopic(t),
        })),
      };
    });
    return state;
  };

  if (memoryFallbackStore) {
    return hydrateJourneys(structuredClone(memoryFallbackStore));
  }
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as StoreState;
    return hydrateJourneys(parsed);
  } catch {
    const seed = createSeedStore();
    await writeStore(seed);
    return seed;
  }
}

export async function writeStore(state: StoreState): Promise<void> {
  const runWrite = async () => {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(STORE_PATH, JSON.stringify(state, null, 2), "utf-8");
    } catch {
      // Read-only serverless platforms (e.g. Vercel/Netlify functions) fall back cleanly to memory
      memoryFallbackStore = structuredClone(state);
    }
  };
  writeQueue = writeQueue.then(runWrite, runWrite);
  await writeQueue;
}

export async function updateStore(
  updater: (current: StoreState) => StoreState
): Promise<StoreState> {
  const current = await readStore();
  const next = updater(structuredClone(current));
  await writeStore(next);
  return next;
}

export function getPresetTemplate(key: SubjectKey): SubjectTemplate | undefined {
  if (key === "custom") return undefined;
  return PRESET_TEMPLATES[key];
}
