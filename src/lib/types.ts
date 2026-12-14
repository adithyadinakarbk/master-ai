export type SubjectKey =
  | "math"
  | "physics"
  | "chemistry"
  | "computer-science"
  | "ai-ml"
  | "cybersecurity"
  | "engineering-graphics"
  | "mechanical-engineering"
  | "evs"
  | "design-thinking"
  | "english"
  | "kannada"
  | "custom";

export type SubjectIconName =
  | "Calculator"
  | "Atom"
  | "FlaskConical"
  | "Cpu"
  | "Compass"
  | "Cog"
  | "Leaf"
  | "Lightbulb"
  | "BookText"
  | "Languages"
  | "Sparkles";

export type MasteryStatus =
  | "not_started"
  | "in_progress"
  | "practising"
  | "mastered"
  | "needs_revision";

export type QuestionTier = "foundation" | "application" | "synthesis" | "challenge";

export const DIFFICULTY_LEVELS: Array<{
  tier: QuestionTier;
  level: number;
  label: string;
  description: string;
}> = [
  {
    tier: "foundation",
    level: 1,
    label: "Level 1: Foundation",
    description: "Core definitions, single-step intuition, and baseline checks",
  },
  {
    tier: "application",
    level: 2,
    label: "Level 2: Application",
    description: "Multi-step calculations, formulas, and standard exam problems",
  },
  {
    tier: "synthesis",
    level: 3,
    label: "Level 3: Synthesis",
    description: "Combined concepts, edge cases, and misconception traps",
  },
  {
    tier: "challenge",
    level: 4,
    label: "Level 4: Expert Challenge",
    description: "Olympiad / competitive-exam rigor and deep transfer problems",
  },
];

export type QuestionSource = "official-syllabus" | "ai-generated";

export interface AssessmentQuestion {
  id: string;
  topicId: string;
  tier: QuestionTier;
  source: QuestionSource;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
  misconceptionNote: string;
}

export interface Flashcard {
  id: string;
  topicId: string;
  front: string;
  back: string;
  tag: string;
}

export interface TopicLessonContent {
  intuition: string;
  coreConcepts: string[];
  workedExample: {
    problem: string;
    steps: string[];
    answer: string;
  };
  realWorldLink: string;
  commonMistake: string;
  checkQuestion: string;
}

export interface TopicNode {
  id: string;
  chapterId: string;
  title: string;
  summary: string;
  estimatedMinutes: number;
  prerequisites: string[];
  objectives: string[];
  lesson: TopicLessonContent;
  questions: AssessmentQuestion[];
  flashcards: Flashcard[];
  examTags: string[];
}

export interface ChapterNode {
  id: string;
  title: string;
  description: string;
  order: number;
}

export interface SubjectTemplate {
  key: SubjectKey;
  title: string;
  subtitle: string;
  badge: string;
  accentColor: string;
  iconName: SubjectIconName;
  defaultGoal: string;
  recommendedExamId: string;
  chapters: ChapterNode[];
  topics: TopicNode[];
}

export interface MasteryEvidenceRecord {
  topicId: string;
  status: MasteryStatus;
  attempts: number;
  correctAttempts: number;
  highestTierPassed: QuestionTier | null;
  hintsUsed: number;
  lastScore: number;
  lessonViewed: boolean;
  lastReviewedAt: string;
  evidenceSummary: string;
}

export interface LearningJourney {
  id: string;
  templateKey: SubjectKey;
  subject: string;
  learnerLevel: "beginner" | "intermediate" | "advanced";
  goal: string;
  createdAt: string;
  updatedAt: string;
  chapters: ChapterNode[];
  topics: TopicNode[];
  recommendedOrder: string[];
  mastery: Record<string, MasteryEvidenceRecord>;
}

export interface ExamProfile {
  id: string;
  title: string;
  subtitle: string;
  subjectKey: SubjectKey;
  durationMinutes: number;
  passingPercentage: number;
  syllabusVersion: string;
  sourceLabel: string;
  mappedTopicIds: string[];
  questions: AssessmentQuestion[];
}

export interface MockExamAttempt {
  id: string;
  examId: string;
  submittedAt: string;
  scorePercentage: number;
  passed: boolean;
  totalQuestions: number;
  correctCount: number;
  weakTopicIds: string[];
  sharedMasteryCredits: string[];
}

export interface StudyTask {
  id: string;
  title: string;
  subjectKey: SubjectKey;
  topicId?: string;
  durationMinutes: number;
  completed: boolean;
  dueLabel: string;
}

export type AcademicLevelId =
  | "class-6"
  | "class-7-8"
  | "class-9-10"
  | "class-11-12"
  | "btech"
  | "mtech"
  | "phd";

export type AiEngineChoice = "auto" | "gemini" | "groq" | "chatgpt";

export type TutorProviderTag =
  | "gemini"
  | "groq"
  | "chatgpt"
  | "adaptive-local";

export interface ProviderAvailability {
  id: "gemini" | "groq" | "chatgpt";
  name: string;
  configured: boolean;
  model: string;
}

export interface TutorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  provider?: TutorProviderTag;
  model?: string;
  enginesUsed?: string[];
  exactValue?: string;
  verifiedExact?: boolean;
  keyMissing?: boolean;
  requestedProvider?: "gemini" | "groq" | "chatgpt";
  latencyMs?: number;
  speedMode?: "fast" | "consensus";
  suggestedFollowUps?: string[];
  timestamp: string;
}

export interface StoreState {
  learnerName: string;
  streakDays: number;
  dailyGoalMinutes: number;
  minutesStudiedToday: number;
  journeys: LearningJourney[];
  examAttempts: MockExamAttempt[];
  studyTasks: StudyTask[];
}
