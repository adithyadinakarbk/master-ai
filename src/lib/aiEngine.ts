import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { GoogleGenAI } from "@google/genai";
import { getAcademicBand } from "./academicLadder.ts";
import {
  solveLocallyWithSteps,
  tryComputeExactGroundTruth,
} from "./localSolver.ts";
import { resolveMasterAiVoice } from "./maleVoice.ts";
import { getUnmetPrerequisites } from "./toposort.ts";
import { normalizeAudioMimeType } from "./voiceCommands.ts";
import type {
  AcademicLevelId,
  AiEngineChoice,
  LearningJourney,
  ProviderAvailability,
  TopicNode,
  TutorProviderTag,
} from "./types.ts";

const execFileAsync = promisify(execFile);

export interface RuntimeApiKeys {
  gemini?: string;
  groq?: string;
  chatgpt?: string;
}

export interface LessonGenerationResult {
  provider: "gemini" | "adaptive-local";
  journeyId: string;
  topicId: string;
  topicTitle: string;
  prerequisiteWarnings: string[];
  explanation: string;
  tailoredExamples: string[];
  checkForUnderstanding: string;
}

export interface TutorReplyResult {
  provider: TutorProviderTag;
  geminiConfigured: boolean;
  enginesUsed?: string[];
  exactValue?: string;
  verifiedExact?: boolean;
  keyMissing?: boolean;
  requestedProvider?: "gemini" | "groq" | "chatgpt";
  model?: string;
  interactionId?: string;
  reply: string;
  followUpQuestion: string;
}

export class GeminiProviderError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 502) {
    super(message);
    this.name = "GeminiProviderError";
    this.statusCode = statusCode;
  }
}

const DEFAULT_MODEL = "gemini-4-hydrogen";

function normalizeModel(raw?: string): string {
  const value = (raw || "").trim();
  if (!value) return DEFAULT_MODEL;
  if (/^gemini-(1\.5|2\.0|2\.5|4-argon)/i.test(value)) {
    return DEFAULT_MODEL;
  }
  return value;
}

function getGeminiConfig(apiKeyOverride?: string): {
  enabled: boolean;
  apiKey: string;
  model: string;
} {
  const provider = (process.env.LLM_PROVIDER || "").toLowerCase();
  const apiKey = (
    apiKeyOverride ||
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    ""
  ).trim();
  const model = normalizeModel(process.env.GEMINI_MODEL);
  return {
    enabled:
      Boolean(apiKey) &&
      (Boolean(apiKeyOverride) || provider === "" || provider === "gemini"),
    apiKey,
    model,
  };
}

function getGroqConfig(apiKeyOverride?: string): {
  enabled: boolean;
  apiKey: string;
  model: string;
} {
  const apiKey = (apiKeyOverride || process.env.GROQ_API_KEY || "").trim();
  const model = (process.env.GROQ_MODEL || "openai/gpt-oss-120b").trim();
  return {
    enabled: Boolean(apiKey),
    apiKey,
    model,
  };
}

export function getChatGptConfig(apiKeyOverride?: string): {
  enabled: boolean;
  apiKey: string;
  model: string;
} {
  const apiKey = (apiKeyOverride || process.env.OPENAI_API_KEY || "").trim();
  const model = (process.env.OPENAI_MODEL || "gpt-4o").trim();
  return {
    enabled: Boolean(apiKey),
    apiKey,
    model,
  };
}

export function getMultiProviderStatus(
  apiKeys?: RuntimeApiKeys
): ProviderAvailability[] {
  const gemini = getGeminiConfig(apiKeys?.gemini);
  const groq = getGroqConfig(apiKeys?.groq);
  const chatgpt = getChatGptConfig(apiKeys?.chatgpt);
  return [
    {
      id: "gemini",
      name: "Google Gemini",
      configured: gemini.enabled,
      model: gemini.model,
    },
    {
      id: "groq",
      name: "Groq AI (GPT-OSS 120B)",
      configured: groq.enabled,
      model: groq.model,
    },
    {
      id: "chatgpt",
      name: "ChatGPT (OpenAI)",
      configured: chatgpt.enabled,
      model: chatgpt.model,
    },
  ];
}

export function getActiveAiMode(): {
  provider: "gemini" | "adaptive-local";
  geminiConfigured: boolean;
  model: string;
  label: string;
  providers: ProviderAvailability[];
} {
  const cfg = getGeminiConfig();
  const providers = getMultiProviderStatus();
  if (cfg.enabled) {
    return {
      provider: "gemini",
      geminiConfigured: true,
      model: cfg.model,
      label: `Live Google Gemini (${cfg.model})`,
      providers,
    };
  }
  return {
    provider: "adaptive-local",
    geminiConfigured: false,
    model: cfg.model,
    label: "Offline Concept Engine (Set GEMINI_API_KEY in .env.local to link Google Gemini)",
    providers,
  };
}

const GEMINI_FALLBACK_CHAIN = ["gemini-3.5-flash", "gemini-3.5-flash-lite"] as const;

async function callGeminiInteraction(params: {
  systemInstruction: string;
  input: string;
  previousInteractionId?: string;
  apiKeyOverride?: string;
  temperature?: number;
  timeoutMs?: number;
  maxModels?: number;
}): Promise<{ text: string; model: string; interactionId?: string } | null> {
  const cfg = getGeminiConfig(params.apiKeyOverride);
  if (!cfg.enabled) return null;

  const client = new GoogleGenAI({ apiKey: cfg.apiKey });
  const models = Array.from(new Set([cfg.model, ...GEMINI_FALLBACK_CHAIN])).slice(
    0,
    params.maxModels ?? 2
  );
  const perCallTimeout = params.timeoutMs ?? 7000;
  let lastError: unknown = null;

  for (let i = 0; i < models.length; i += 1) {
    const model = models[i];
    try {
      const interaction = await Promise.race([
        client.interactions.create({
          model,
          input: params.input,
          system_instruction: params.systemInstruction,
          previous_interaction_id:
            i === 0 && params.previousInteractionId
              ? params.previousInteractionId
              : undefined,
          generation_config: {
            max_output_tokens: 2048,
            temperature: params.temperature ?? 0.1,
          },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error(`Timeout waiting for ${model}`)), perCallTimeout)
        ),
      ]);

      const text = interaction.output_text?.trim();
      if (text) {
        return {
          text,
          model,
          interactionId: interaction.id,
        };
      }
      lastError = new Error(`Google Gemini (${model}) returned an empty response.`);
    } catch (err) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : String(err || "");
      if (/429|rate limit|quota/i.test(errMsg)) break;
    }
  }

  const message =
    lastError instanceof Error ? lastError.message : "Failed to reach Google Gemini API.";
  const statusCode = /429|rate limit|quota/i.test(message) ? 429 : 502;
  throw new GeminiProviderError(`Google Gemini error: ${message}`, statusCode);
}

async function callOpenAiCompatibleChat(params: {
  endpoint: string;
  providerLabel: string;
  apiKey: string;
  model: string;
  systemInstruction: string;
  message: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  temperature?: number;
  timeoutMs?: number;
}): Promise<{ text: string; model: string }> {
  const formattedHistory = params.history
    .slice(-8)
    .map((m) => ({ role: m.role, content: m.content }));

  try {
    const res = await fetch(params.endpoint, {
      method: "POST",
      signal: AbortSignal.timeout(params.timeoutMs ?? 7500),
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${params.apiKey}`,
      },
      body: JSON.stringify({
        model: params.model,
        max_tokens: 2048,
        temperature: params.temperature ?? 0.1,
        messages: [
          { role: "system", content: params.systemInstruction },
          ...formattedHistory,
          { role: "user", content: params.message },
        ],
      }),
    });

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      error?: { message?: string };
    };

    if (!res.ok) {
      throw new GeminiProviderError(
        data.error?.message || `${params.providerLabel} returned HTTP ${res.status}`,
        res.status >= 400 && res.status < 500 ? res.status : 502
      );
    }

    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) {
      throw new GeminiProviderError(
        `${params.providerLabel} returned an empty response.`,
        502
      );
    }
    return { text, model: params.model };
  } catch (err) {
    if (err instanceof GeminiProviderError) throw err;
    const msg =
      err instanceof Error ? err.message : `Failed to reach ${params.providerLabel}.`;
    throw new GeminiProviderError(`${params.providerLabel} error: ${msg}`, 502);
  }
}

async function callOpenAiChat(params: {
  systemInstruction: string;
  message: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  apiKeyOverride?: string;
  temperature?: number;
  timeoutMs?: number;
}): Promise<{ text: string; model: string } | null> {
  const cfg = getChatGptConfig(params.apiKeyOverride);
  if (!cfg.enabled) return null;
  return callOpenAiCompatibleChat({
    endpoint: "https://api.openai.com/v1/chat/completions",
    providerLabel: "OpenAI ChatGPT API",
    apiKey: cfg.apiKey,
    model: cfg.model,
    systemInstruction: params.systemInstruction,
    message: params.message,
    history: params.history,
    temperature: params.temperature,
    timeoutMs: params.timeoutMs,
  });
}

const GROQ_FALLBACK_MODELS = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
] as const;

async function callGroqChat(params: {
  systemInstruction: string;
  message: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  apiKeyOverride?: string;
  temperature?: number;
  timeoutMs?: number;
  maxModels?: number;
}): Promise<{ text: string; model: string } | null> {
  const cfg = getGroqConfig(params.apiKeyOverride);
  if (!cfg.enabled) return null;

  const candidates = Array.from(new Set([cfg.model, ...GROQ_FALLBACK_MODELS])).slice(
    0,
    params.maxModels ?? 2
  );
  let lastErr: unknown = null;

  for (const model of candidates) {
    try {
      return await callOpenAiCompatibleChat({
        endpoint: "https://api.groq.com/openai/v1/chat/completions",
        providerLabel: "Groq AI API",
        apiKey: cfg.apiKey,
        model,
        systemInstruction: params.systemInstruction,
        message: params.message,
        history: params.history,
        temperature: params.temperature,
        timeoutMs: params.timeoutMs,
      });
    } catch (err) {
      lastErr = err;
    }
  }

  if (lastErr instanceof GeminiProviderError) throw lastErr;
  throw new GeminiProviderError(
    lastErr instanceof Error ? lastErr.message : "Groq AI request failed.",
    502
  );
}

interface OfflineConceptEntry {
  keywords: string[];
  title: string;
  reply: string;
  followUp: string;
}

const OFFLINE_CONCEPT_KB: OfflineConceptEntry[] = [
  {
    keywords: ["conditional", "if else", "if-else", "if statement", "branching", "switch"],
    title: "Conditional Statements (Branching Logic)",
    reply: [
      "**Conditional Statements** let a program make decisions and run different code blocks depending on whether a boolean condition evaluates to `true` or `false`.",
      "",
      "- `if` runs a block when the condition is true.",
      "- `else if` / `elif` checks alternative conditions in order.",
      "- `else` provides a fallback when none of the conditions match.",
      "",
      "```python",
      "score = 82",
      "if score >= 90:",
      '    print("Grade: A")',
      "elif score >= 75:",
      '    print("Grade: B")',
      "else:",
      '    print("Keep practising!")',
      "```",
      "",
      "Because `82 >= 75` is true (and `82 >= 90` was false), Python prints `Grade: B` and skips the remaining branches.",
    ].join("\n"),
    followUp: "What happens if you use two separate `if` statements instead of `if / elif` when `score = 95`?",
  },
  {
    keywords: ["loop", "for loop", "while loop", "iteration"],
    title: "Loops (Iteration)",
    reply: [
      "**Loops** repeat a block of code while a condition holds or across items in a sequence.",
      "",
      "- Use a `for` loop when you know the collection or number of steps.",
      "- Use a `while` loop when repeating until a condition changes.",
      "",
      "```python",
      "for i in range(1, 4):",
      '    print(f"Step {i}")',
      "```",
    ].join("\n"),
    followUp: "What causes an infinite `while` loop, and how do you prevent it?",
  },
  {
    keywords: ["function", "method", "parameter", "return"],
    title: "Functions & Return Values",
    reply: [
      "A **function** packages reusable logic under a name. Inputs go in as **parameters**, and the result comes back via `return`.",
      "",
      "```python",
      "def area_rectangle(width, height):",
      "    return width * height",
      "",
      "print(area_rectangle(5, 3))  # 15",
      "```",
    ].join("\n"),
    followUp: "What is the difference between `print()` inside a function and `return`?",
  },
  {
    keywords: ["recursion", "recursive", "base case"],
    title: "Recursion",
    reply: [
      "**Recursion** solves a problem by having a function call itself on a smaller subproblem until it hits a **base case**.",
      "",
      "```python",
      "def factorial(n):",
      "    if n <= 1:",
      "        return 1  # base case",
      "    return n * factorial(n - 1)",
      "```",
    ].join("\n"),
    followUp: "What happens to the call stack if you omit the base case?",
  },
];

function buildOfflineTutorAnswer(params: {
  message: string;
  subject?: string;
  topic?: TopicNode;
}): {
  reply: string;
  followUpQuestion: string;
  exactValue?: string;
  verifiedExact?: boolean;
} {
  // 1. Always compute exact mathematical/scientific values deterministically first
  const computed = tryComputeExactGroundTruth(
    params.message,
    params.subject || "Deterministic Exact Solver"
  );
  if (computed) {
    return {
      reply: computed.stepsMarkdown,
      followUpQuestion:
        "Would you like to inspect an alternate method or solve a variation of this problem?",
      exactValue: computed.exactAnswer,
      verifiedExact: true,
    };
  }

  const lower = params.message.toLowerCase();

  for (const entry of OFFLINE_CONCEPT_KB) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return {
        reply: `${entry.reply}\n\n*Note: Answered by Offline Reference Mode. Add \`GEMINI_API_KEY\` to \`.env.local\` for live Google Gemini AI responses.*`,
        followUpQuestion: entry.followUp,
      };
    }
  }

  if (params.topic) {
    const topicTokens = `${params.topic.title} ${params.topic.summary}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 3);
    const matchesTopic = topicTokens.some((tok) => lower.includes(tok));

    if (
      matchesTopic ||
      lower.includes("misconception") ||
      lower.includes("intuition") ||
      lower.includes("example")
    ) {
      const reply = [
        `**${params.topic.title}** (${params.subject || "STEM"})`,
        "",
        `**Core Mental Model:** ${params.topic.lesson.intuition}`,
        "",
        `- ${params.topic.lesson.coreConcepts[0]}`,
        `- **Worked Example:** ${params.topic.lesson.workedExample.problem} → **${params.topic.lesson.workedExample.answer}**`,
        "",
        `**Common Pitfall:** ${params.topic.lesson.commonMistake}`,
        "",
        "*Note: Answered by Offline Reference Mode. Add `GEMINI_API_KEY` to `.env.local` for live Google Gemini AI responses.*",
      ].join("\n");

      return {
        reply,
        followUpQuestion: params.topic.lesson.checkQuestion,
      };
    }
  }

  return {
    reply: [
      `Google Gemini is not linked yet on the server, so I cannot generate a live custom AI answer for "${params.message}".`,
      "",
      "**How to link Google Gemini in 30 seconds:**",
      "- Create `.env.local` in the project root with `GEMINI_API_KEY=your-key-from-aistudio.google.com`",
      "- Restart the server (`npm run start`) — the header badge will turn green (`Google Gemini Live`).",
    ].join("\n"),
    followUpQuestion: params.topic
      ? `While offline, you can ask about "${params.topic.title}" or switch topics in the left panel.`
      : "Once GEMINI_API_KEY is configured, ask any follow-up question across any subject.",
  };
}

export async function generateAdaptiveLesson(params: {
  journey: LearningJourney;
  topic: TopicNode;
  learnerQuestion: string;
  adaptationNotes: string;
}): Promise<LessonGenerationResult> {
  const { journey, topic, learnerQuestion, adaptationNotes } = params;
  const unmetIds = getUnmetPrerequisites(topic, journey.mastery);
  const unmetTitles = unmetIds.map(
    (id) => journey.topics.find((t) => t.id === id)?.title || id
  );
  const prerequisiteWarnings =
    unmetTitles.length > 0
      ? [
          `Unmastered prerequisite(s): ${unmetTitles.join(", ")}. Review these first if steps feel abrupt.`,
        ]
      : [];

  const systemInstruction = `You are MASTER AI's adaptive tutor for ${journey.subject} (${journey.learnerLevel} level). Teach clearly with step-by-step intuition, a concise worked example, common misconception warning, and end with one check-for-understanding question.`;
  const userPrompt = [
    `Topic: ${topic.title} — ${topic.summary}`,
    `Learner question: ${learnerQuestion}`,
    `Adaptation notes: ${adaptationNotes || "Beginner-friendly step-by-step explanation."}`,
    `Prerequisite warnings: ${prerequisiteWarnings.join(" ") || "None"}`,
  ].join("\n");

  const geminiResult = await callGeminiInteraction({
    systemInstruction,
    input: userPrompt,
  });

  if (geminiResult) {
    return {
      provider: "gemini",
      journeyId: journey.id,
      topicId: topic.id,
      topicTitle: topic.title,
      prerequisiteWarnings,
      explanation: geminiResult.text,
      tailoredExamples: [topic.lesson.workedExample.problem, ...topic.lesson.workedExample.steps],
      checkForUnderstanding: topic.lesson.checkQuestion,
    };
  }

  const levelPrefix =
    journey.learnerLevel === "beginner"
      ? "Let's build this from absolute first principles without skipping steps."
      : `Building on your ${journey.learnerLevel} background:`;

  const adaptationLine = adaptationNotes
    ? `**Adapted approach (${adaptationNotes}):**`
    : "**Step-by-step adaptive guide:**";

  const explanation = [
    `${levelPrefix} ${topic.lesson.intuition}`,
    "",
    adaptationLine,
    ...topic.lesson.coreConcepts.map((c, idx) => `${idx + 1}. ${c}`),
    "",
    `**Worked example:** ${topic.lesson.workedExample.problem}`,
    ...topic.lesson.workedExample.steps.map((s) => `- ${s}`),
    `**Result:** ${topic.lesson.workedExample.answer}`,
    "",
    `**Common pitfall:** ${topic.lesson.commonMistake}`,
  ].join("\n");

  return {
    provider: "adaptive-local",
    journeyId: journey.id,
    topicId: topic.id,
    topicTitle: topic.title,
    prerequisiteWarnings,
    explanation,
    tailoredExamples: [
      topic.lesson.workedExample.problem,
      ...topic.lesson.workedExample.steps,
      `Answer: ${topic.lesson.workedExample.answer}`,
    ],
    checkForUnderstanding: topic.lesson.checkQuestion,
  };
}

async function runTriAiConsensus(params: {
  question: string;
  geminiInput: string;
  systemInstruction: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  previousInteractionId?: string;
  apiKeys?: RuntimeApiKeys;
  consensusRolePrompt: string;
  exactGroundTruth?: string;
  exactStepsMarkdown?: string;
}): Promise<{
  provider: "gemini" | "groq" | "chatgpt";
  model: string;
  text: string;
  interactionId?: string;
  enginesUsed: string[];
} | null> {
  const geminiCfg = getGeminiConfig(params.apiKeys?.gemini);
  const groqCfg = getGroqConfig(params.apiKeys?.groq);
  const chatgptCfg = getChatGptConfig(params.apiKeys?.chatgpt);

  const tasks: Array<
    Promise<{
      id: "gemini" | "groq" | "chatgpt";
      label: string;
      model: string;
      text: string;
      interactionId?: string;
    } | null>
  > = [];

  if (geminiCfg.enabled) {
    tasks.push(
      callGeminiInteraction({
        systemInstruction: params.systemInstruction,
        input: params.geminiInput,
        previousInteractionId: params.previousInteractionId,
        apiKeyOverride: params.apiKeys?.gemini,
        temperature: 0.1,
        timeoutMs: 5500,
        maxModels: 1,
      })
        .then((res) =>
          res
            ? {
                id: "gemini" as const,
                label: "Google Gemini",
                model: res.model,
                text: res.text,
                interactionId: res.interactionId,
              }
            : null
        )
        .catch(() => null)
    );
  }

  if (groqCfg.enabled) {
    tasks.push(
      callGroqChat({
        systemInstruction: params.systemInstruction,
        message: params.question,
        history: params.history,
        apiKeyOverride: params.apiKeys?.groq,
        temperature: 0.1,
        timeoutMs: 5500,
        maxModels: 1,
      })
        .then((res) =>
          res
            ? {
                id: "groq" as const,
                label: "Groq AI",
                model: res.model,
                text: res.text,
              }
            : null
        )
        .catch(() => null)
    );
  }

  if (chatgptCfg.enabled) {
    tasks.push(
      callOpenAiChat({
        systemInstruction: params.systemInstruction,
        message: params.question,
        history: params.history,
        apiKeyOverride: params.apiKeys?.chatgpt,
        temperature: 0.1,
        timeoutMs: 5500,
      })
        .then((res) =>
          res
            ? {
                id: "chatgpt" as const,
                label: "ChatGPT",
                model: res.model,
                text: res.text,
              }
            : null
        )
        .catch(() => null)
    );
  }

  if (tasks.length === 0) return null;

  const settled = await Promise.all(tasks);
  const drafts = settled.filter(
    (d): d is NonNullable<typeof d> => Boolean(d && d.text.trim())
  );

  if (drafts.length === 0) return null;

  const enginesUsed = drafts.map((d) => d.label);
  const interactionId = drafts.find((d) => d.interactionId)?.interactionId;

  if (drafts.length === 1 && !params.exactGroundTruth) {
    return {
      provider: drafts[0].id,
      model: drafts[0].model,
      text: drafts[0].text,
      interactionId,
      enginesUsed,
    };
  }

  const exactAnchorBlock = params.exactGroundTruth
    ? [
        "",
        "--- MANDATORY VERIFIED EXACT COMPUTATION ---",
        `Verified Exact Answer: ${params.exactGroundTruth}`,
        params.exactStepsMarkdown || "",
        "You MUST preserve this exact answer (fractions, radicals, and full decimal accuracy) with ZERO rounding error.",
      ].join("\n")
    : "";

  // Synthesize & cross-verify multiple live AI drafts (and exact ground truth)
  const verificationPrompt = [
    params.consensusRolePrompt,
    "",
    `Learner question/problem:\n${params.question}`,
    exactAnchorBlock,
    "",
    ...drafts.map(
      (d, idx) =>
        `--- Candidate Response ${idx + 1} (${d.label} • ${d.model}) ---\n${d.text}`
    ),
    "",
    "Compare all candidate responses above, catch and eliminate any mathematical, logical, sign, unit, or rounding mistake, verify every exact value, and output ONE single crystal-clear authoritative answer following all instructions cleanly. Do NOT mention 'Candidate Response 1/2'.",
  ].join("\n");

  let verifiedText: string | null = null;
  if (groqCfg.enabled) {
    try {
      const synth = await callGroqChat({
        systemInstruction: params.systemInstruction,
        message: verificationPrompt,
        history: [],
        apiKeyOverride: params.apiKeys?.groq,
        temperature: 0.05,
        timeoutMs: 4500,
        maxModels: 1,
      });
      if (synth?.text) verifiedText = synth.text;
    } catch {
      // fall through cleanly
    }
  }

  if (!verifiedText && chatgptCfg.enabled) {
    try {
      const synth = await callOpenAiChat({
        systemInstruction: params.systemInstruction,
        message: verificationPrompt,
        history: [],
        apiKeyOverride: params.apiKeys?.chatgpt,
        temperature: 0.05,
        timeoutMs: 4500,
      });
      if (synth?.text) verifiedText = synth.text;
    } catch {
      // fall through cleanly
    }
  }

  if (!verifiedText && geminiCfg.enabled) {
    try {
      const synth = await callGeminiInteraction({
        systemInstruction: params.systemInstruction,
        input: verificationPrompt,
        apiKeyOverride: params.apiKeys?.gemini,
        temperature: 0.05,
        timeoutMs: 4500,
        maxModels: 1,
      });
      if (synth?.text) verifiedText = synth.text;
    } catch {
      // fall through cleanly
    }
  }

  return {
    provider: drafts[0].id,
    model:
      enginesUsed.length >= 2
        ? `Multi-AI (${enginesUsed.join(" + ")})`
        : `${drafts[0].model} + Exact Verifier`,
    text: verifiedText || drafts[0].text,
    interactionId,
    enginesUsed,
  };
}

export async function generateTutorReply(params: {
  message: string;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
  previousInteractionId?: string;
  subject?: string;
  topic?: TopicNode;
  adaptationNotes?: string;
  preferredProvider?: AiEngineChoice;
  apiKeys?: RuntimeApiKeys;
  language?: string;
  depth?: "concise" | "advanced";
}): Promise<TutorReplyResult> {
  const {
    message,
    history = [],
    previousInteractionId,
    subject,
    topic,
    adaptationNotes,
    preferredProvider = "auto",
    apiKeys,
    language,
    depth = "advanced",
  } = params;

  const groundTruth = tryComputeExactGroundTruth(
    message,
    subject ? `${subject} Exact Verifier` : "Exact Precision Engine"
  );

  const contextText = topic
    ? `Active subject: ${subject || "STEM"}. Active topic: ${topic.title} (${topic.summary}).`
    : `Subject focus: ${subject || "General Learning"}.`;

  const languageLine =
    language && language.trim() && !language.toLowerCase().startsWith("en")
      ? `Reply in the learner's selected language code '${language.trim()}'.`
      : "";

  const depthGuidance =
    depth === "concise"
      ? "Keep explanations concise (under 180 words) using short bullet points and one worked example."
      : [
          "OPERATE AT ADVANCED EXPERT PRECISION LEVEL (up to 380 words):",
          "1. State the exact core principle and exact numeric/symbolic answer first (give exact reduced fractions, simplified radicals, scientific notation, and SI units where applicable — NEVER round prematurely).",
          "2. Show clean, explicit step-by-step derivation or algorithm trace without skipping intermediate algebra.",
          "3. Conclude with a brief Verification Check or Edge-Case Insight.",
        ].join("\n");

  const groundTruthPrompt = groundTruth
    ? [
        `MANDATORY VERIFIED EXACT COMPUTATION (${groundTruth.category}): ${groundTruth.exactAnswer}`,
        "Reference derivation steps:",
        groundTruth.stepsMarkdown,
        "Your response MUST match this verified exact value cleanly without contradicting or loosely rounding it.",
      ].join("\n")
    : "";

  const systemInstruction = [
    "You are MASTER AI Advanced Personal Tutor. Prioritize mathematical, scientific, and technical accuracy above everything else.",
    depthGuidance,
    "STRICT FORMATTING RULE: NEVER output raw LaTeX delimiters or macros such as \\(, \\), \\[, \\], \\begin{cases}, \\frac, \\text{}, \\ge, \\le, or \\cdot. Write clean readable math using Unicode symbols (≥, ≤, ×, ÷, →, ², ³, √, /, ±) or plain parentheses instead.",
    "Do NOT end with a 'Check-in:' line because the app displays the check-in separately.",
    contextText,
    `Adaptation style: ${adaptationNotes || "Rigorous, crystal-clear, exact-value coaching"}`,
    groundTruthPrompt,
    languageLine,
  ]
    .filter(Boolean)
    .join("\n");

  const contextPrefix =
    !previousInteractionId && history.length > 0
      ? `Recent conversation:\n${history
          .slice(-6)
          .map((m) => `${m.role === "user" ? "Learner" : "Tutor"}: ${m.content}`)
          .join("\n")}\n\nCurrent question: `
      : "";

  const geminiStatus = getGeminiConfig(apiKeys?.gemini);
  const groqStatus = getGroqConfig(apiKeys?.groq);

  let providerFallbackNotice = "";

  if (preferredProvider === "auto") {
    const consensus = await runTriAiConsensus({
      question: message,
      geminiInput: `${contextPrefix}${message}`,
      systemInstruction,
      history,
      previousInteractionId,
      apiKeys,
      exactGroundTruth: groundTruth?.exactAnswer,
      exactStepsMarkdown: groundTruth?.stepsMarkdown,
      consensusRolePrompt:
        depth === "concise"
          ? "You are MASTER AI Multi-Engine Verifier. Produce a concise, accurate answer under 180 words using clean plain math symbols (never raw LaTeX) and no trailing 'Check-in:' line."
          : "You are MASTER AI Advanced Multi-Engine Verifier. Verify every calculation, fraction, radical, sign, unit, and logical step across candidates, present exact values cleanly without premature rounding (up to 380 words), use plain Unicode math (never raw LaTeX), and omit any trailing 'Check-in:' line.",
    });
    if (consensus) {
      return {
        provider: consensus.provider,
        geminiConfigured: geminiStatus.enabled,
        enginesUsed: consensus.enginesUsed,
        exactValue: groundTruth?.exactAnswer,
        verifiedExact: Boolean(groundTruth),
        model: consensus.model,
        interactionId: consensus.interactionId,
        reply: consensus.text,
        followUpQuestion:
          "Would you like to test this concept with a harder variation or quick verification check?",
      };
    }
  }

  if (preferredProvider === "groq") {
    try {
      const groqResult = await callGroqChat({
        systemInstruction,
        message,
        history,
        apiKeyOverride: apiKeys?.groq,
        temperature: 0.08,
      });
      if (groqResult) {
        return {
          provider: "groq",
          geminiConfigured: geminiStatus.enabled,
          exactValue: groundTruth?.exactAnswer,
          verifiedExact: Boolean(groundTruth),
          model: groqResult.model,
          reply: groqResult.text,
          followUpQuestion: "Want a harder derivation or quick quiz via Groq AI?",
        };
      }
      const offline = buildOfflineTutorAnswer({ message, subject, topic });
      return {
        provider: "adaptive-local",
        geminiConfigured: geminiStatus.enabled,
        requestedProvider: "groq",
        keyMissing: !groundTruth,
        exactValue: offline.exactValue,
        verifiedExact: offline.verifiedExact,
        reply: groundTruth
          ? offline.reply
          : [
              "**Groq AI API Key Needed for Live Groq Replies**",
              "Open **Settings → AI Keys** to paste your `GROQ_API_KEY` (`gsk_...` from console.groq.com/keys) or add it to `.env.local`.",
              "",
              offline.reply,
            ].join("\n"),
        followUpQuestion: offline.followUpQuestion,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Groq AI request failed.";
      providerFallbackNotice = `*(Groq AI notice: ${msg} — answered via fallback engine.)*\n\n`;
    }
  }

  if (preferredProvider === "chatgpt") {
    try {
      const gptResult = await callOpenAiChat({
        systemInstruction,
        message,
        history,
        apiKeyOverride: apiKeys?.chatgpt,
        temperature: 0.08,
      });
      if (gptResult) {
        return {
          provider: "chatgpt",
          geminiConfigured: geminiStatus.enabled,
          exactValue: groundTruth?.exactAnswer,
          verifiedExact: Boolean(groundTruth),
          model: gptResult.model,
          reply: gptResult.text,
          followUpQuestion: "Want a harder derivation or quick quiz from ChatGPT?",
        };
      }
      const offline = buildOfflineTutorAnswer({ message, subject, topic });
      return {
        provider: "adaptive-local",
        geminiConfigured: geminiStatus.enabled,
        requestedProvider: "chatgpt",
        keyMissing: !groundTruth,
        exactValue: offline.exactValue,
        verifiedExact: offline.verifiedExact,
        reply: groundTruth
          ? offline.reply
          : [
              "**ChatGPT (OpenAI) API Key Needed for Live ChatGPT Replies**",
              "Open **Settings → AI Keys** to paste your `OPENAI_API_KEY` (or add it to `.env.local`) to talk directly with **ChatGPT**, or switch to **Google Gemini / Groq AI**.",
              "",
              offline.reply,
            ].join("\n"),
        followUpQuestion: offline.followUpQuestion,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "OpenAI ChatGPT API request failed.";
      providerFallbackNotice = `*(ChatGPT API notice: ${msg} — answered via fallback engine.)*\n\n`;
    }
  }

  try {
    const geminiResult = await callGeminiInteraction({
      systemInstruction,
      input: `${contextPrefix}${message}`,
      previousInteractionId,
      apiKeyOverride: apiKeys?.gemini,
      temperature: 0.08,
    });

    if (geminiResult) {
      return {
        provider: "gemini",
        geminiConfigured: true,
        exactValue: groundTruth?.exactAnswer,
        verifiedExact: Boolean(groundTruth),
        model: geminiResult.model,
        interactionId: geminiResult.interactionId,
        reply: `${providerFallbackNotice}${geminiResult.text}`,
        followUpQuestion: "Would you like another example or a quick practice check on this?",
      };
    }
  } catch {
    if (groqStatus.enabled) {
      try {
        const groqFallback = await callGroqChat({
          systemInstruction,
          message,
          history,
          apiKeyOverride: apiKeys?.groq,
          temperature: 0.08,
        });
        if (groqFallback) {
          return {
            provider: "groq",
            geminiConfigured: geminiStatus.enabled,
            exactValue: groundTruth?.exactAnswer,
            verifiedExact: Boolean(groundTruth),
            model: groqFallback.model,
            reply: groqFallback.text,
            followUpQuestion: "Would you like another example or a quick practice check on this?",
          };
        }
      } catch {
        // fall through cleanly to offline reference
      }
    }
    const offline = buildOfflineTutorAnswer({ message, subject, topic });
    return {
      provider: "adaptive-local",
      geminiConfigured: geminiStatus.enabled,
      exactValue: offline.exactValue,
      verifiedExact: offline.verifiedExact,
      reply: groundTruth
        ? offline.reply
        : `${providerFallbackNotice || "*(Live Gemini quota/rate limit active — answering via Offline Reference Engine.)*\n\n"}${offline.reply}`,
      followUpQuestion: offline.followUpQuestion,
    };
  }

  const offline = buildOfflineTutorAnswer({ message, subject, topic });
  return {
    provider: "adaptive-local",
    geminiConfigured: false,
    exactValue: offline.exactValue,
    verifiedExact: offline.verifiedExact,
    reply: `${providerFallbackNotice}${offline.reply}`,
    followUpQuestion: offline.followUpQuestion,
  };
}

export interface TutorSpeechResult {
  audioBuffer: Buffer;
  mimeType: string;
  provider: "gemini-3.8-flash-tts" | "windows-sapi-female" | "windows-sapi-male";
  voice: string;
}

// Cooldown prevents 40-second SDK backoff hangs when Gemini Free Tier 10/day TTS quota hits 429
let geminiTtsCooldownUntil = 0;

async function synthesizeWindowsVoiceWav(
  text: string,
  rate = 1.0,
  gender: "female" | "male" = "female"
): Promise<TutorSpeechResult | null> {
  if (process.platform !== "win32") return null;
  const clampedRate = Math.max(-4, Math.min(4, Math.round((rate - 1) * 5)));
  const psScript =
    gender === "female"
      ? [
          "Add-Type -AssemblyName System.Speech;",
          "$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer;",
          "$voices = $synth.GetInstalledVoices() | Where-Object { $_.Enabled };",
          "$female = $voices | Where-Object { $_.VoiceInfo.Name -match 'Zira|Hazel|Jenny|Aria|Neerja|Heera' -or $_.VoiceInfo.Gender -eq [System.Speech.Synthesis.VoiceGender]::Female } | Select-Object -First 1;",
          "if ($female) { $synth.SelectVoice($female.VoiceInfo.Name) } else { try { $synth.SelectVoiceByHints([System.Speech.Synthesis.VoiceGender]::Female) } catch {} };",
          "$r = 0; if ([int]::TryParse($env:MASTER_AI_TTS_RATE, [ref]$r)) { $synth.Rate = $r };",
          "$ms = New-Object System.IO.MemoryStream;",
          "$synth.SetOutputToWaveStream($ms);",
          "$synth.Speak($env:MASTER_AI_TTS_TEXT);",
          "$selectedName = $synth.Voice.Name;",
          "$synth.Dispose();",
          "Write-Output ($selectedName + '|' + [Convert]::ToBase64String($ms.ToArray()))",
        ].join(" ")
      : [
          "Add-Type -AssemblyName System.Speech;",
          "$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer;",
          "$voices = $synth.GetInstalledVoices() | Where-Object { $_.Enabled };",
          "$male = $voices | Where-Object { $_.VoiceInfo.Gender -eq [System.Speech.Synthesis.VoiceGender]::Male -or $_.VoiceInfo.Name -match 'David|Mark|George|Andrew|Ryan|Daniel' } | Select-Object -First 1;",
          "if ($male) { $synth.SelectVoice($male.VoiceInfo.Name) } else { try { $synth.SelectVoiceByHints([System.Speech.Synthesis.VoiceGender]::Male) } catch {} };",
          "$r = 0; if ([int]::TryParse($env:MASTER_AI_TTS_RATE, [ref]$r)) { $synth.Rate = $r };",
          "$ms = New-Object System.IO.MemoryStream;",
          "$synth.SetOutputToWaveStream($ms);",
          "$synth.Speak($env:MASTER_AI_TTS_TEXT);",
          "$selectedName = $synth.Voice.Name;",
          "$synth.Dispose();",
          "Write-Output ($selectedName + '|' + [Convert]::ToBase64String($ms.ToArray()))",
        ].join(" ");

  try {
    const { stdout } = await execFileAsync(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-Command", psScript],
      {
        env: {
          ...process.env,
          MASTER_AI_TTS_TEXT: text,
          MASTER_AI_TTS_RATE: String(clampedRate),
        },
        timeout: 15000,
        maxBuffer: 16 * 1024 * 1024,
      }
    );

    const raw = (stdout || "").trim();
    const sepIndex = raw.indexOf("|");
    if (sepIndex === -1) return null;
    const voiceName =
      raw.slice(0, sepIndex).trim() ||
      (gender === "female" ? "Microsoft Zira Desktop" : "Microsoft David Desktop");
    const base64 = raw.slice(sepIndex + 1).trim();
    const audioBuffer = Buffer.from(base64, "base64");
    if (audioBuffer.length <= 44) return null;

    return {
      audioBuffer,
      mimeType: "audio/wav",
      provider: gender === "female" ? "windows-sapi-female" : "windows-sapi-male",
      voice: voiceName,
    };
  } catch {
    return null;
  }
}

/**
 * Generates real audible WAV speech using Google Gemini 3.8 Flash TTS (male voice),
 * falling back cleanly to Windows SAPI male WAV synthesis if Gemini is offline or unavailable.
 */
export async function generateTutorSpeechAudio(params: {
  text: string;
  voice?: string;
  rate?: number;
}): Promise<TutorSpeechResult | null> {
  const cleanText = params.text.trim();
  if (!cleanText) return null;

  const voiceOption = resolveMasterAiVoice(params.voice);
  const cfg = getGeminiConfig();

  if (cfg.enabled && Date.now() >= geminiTtsCooldownUntil) {
    try {
      const client = new GoogleGenAI({
        apiKey: cfg.apiKey,
        httpOptions: { apiVersion: "v1beta", timeout: 4500 },
      });
      const interaction = await Promise.race([
        client.interactions.create({
          model: "gemini-3.8-flash-tts",
          input: [
            {
              type: "user_input",
              content: [
                {
                  type: "text",
                  text: cleanText,
                  annotations: [
                    {
                      type: "speech_metadata",
                      style: voiceOption.stylePrompt,
                    },
                  ],
                },
              ],
            },
          ],
          response_format: { type: "audio" },
          generation_config: {
            speech_config: [{ voice: voiceOption.id }],
          },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("GEMINI_TTS_TIMEOUT")), 4500)
        ),
      ]);

      const base64Audio = interaction.output_audio?.data;
      if (base64Audio) {
        const audioBuffer = Buffer.from(base64Audio, "base64");
        if (audioBuffer.length > 44) {
          return {
            audioBuffer,
            mimeType: interaction.output_audio?.mime_type || "audio/wav",
            provider: "gemini-3.8-flash-tts",
            voice: voiceOption.id,
          };
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err || "");
      if (msg.includes("429") || msg.includes("Rate limit") || msg.includes("TIMEOUT")) {
        geminiTtsCooldownUntil = Date.now() + 15 * 60 * 1000;
      }
      // Fall through immediately to Windows SAPI male WAV synthesis
    }
  }

  return synthesizeWindowsVoiceWav(cleanText, params.rate ?? 1.0, voiceOption.gender);
}

export interface TutorTranscribeResult {
  transcript: string;
  provider: "gemini-stt" | "groq-whisper" | "openai-whisper" | "unavailable";
}

/**
 * Transcribes user microphone audio via Google Gemini multimodal input (or OpenAI Whisper fallback)
 * so voice input works reliably in any browser or webview.
 */
export async function transcribeTutorAudio(params: {
  audioBuffer: Buffer;
  mimeType?: string;
  apiKeys?: RuntimeApiKeys;
}): Promise<TutorTranscribeResult> {
  const cleanMime = normalizeAudioMimeType(params.mimeType);
  const geminiCfg = getGeminiConfig(params.apiKeys?.gemini);

  if (geminiCfg.enabled && params.audioBuffer.length > 0) {
    const base64Audio = params.audioBuffer.toString("base64");
    const candidateModels = Array.from(
      new Set(["gemini-3.5-flash-lite", "gemini-3.5-flash", geminiCfg.model])
    );
    const client = new GoogleGenAI({ apiKey: geminiCfg.apiKey });

    for (const model of candidateModels) {
      try {
        const response = await client.interactions.create({
          model,
          input: [
            {
              type: "text",
              text: "Listen carefully to this learner audio and transcribe the exact spoken words in plain English text. Return ONLY the verbatim transcript without quotes or commentary. If silent or unintelligible, return NONE.",
            },
            {
              type: "audio",
              data: base64Audio,
              mime_type: cleanMime as "audio/wav" | "audio/mp3" | "audio/webm",
            },
          ],
        });

        const rawText = (response.output_text || "").trim();
        if (rawText) {
          const transcript =
            /^none$/i.test(rawText) || /^\[?silence\]?$/i.test(rawText)
              ? ""
              : rawText;
          return { transcript, provider: "gemini-stt" };
        }
      } catch {
        // Try next model candidate or fall through to Whisper
      }
    }
  }

  const groqSttCfg = getGroqConfig(params.apiKeys?.groq);
  if (groqSttCfg.enabled && params.audioBuffer.length > 0) {
    try {
      const ext = cleanMime.includes("wav")
        ? "wav"
        : cleanMime.includes("mp4")
        ? "mp4"
        : cleanMime.includes("ogg")
        ? "ogg"
        : cleanMime.includes("mpeg")
        ? "mp3"
        : "webm";
      const form = new FormData();
      form.append(
        "file",
        new Blob([new Uint8Array(params.audioBuffer)], { type: cleanMime }),
        `voice.${ext}`
      );
      form.append("model", "whisper-large-v3-turbo");

      const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${groqSttCfg.apiKey}`,
        },
        body: form,
      });

      if (res.ok) {
        const data = (await res.json()) as { text?: string };
        return {
          transcript: (data.text || "").trim(),
          provider: "groq-whisper",
        };
      }
    } catch {
      // Fall through cleanly to OpenAI Whisper
    }
  }

  const openAiCfg = getChatGptConfig(params.apiKeys?.chatgpt);
  if (openAiCfg.enabled && params.audioBuffer.length > 0) {
    try {
      const ext = cleanMime.includes("wav")
        ? "wav"
        : cleanMime.includes("mp4")
        ? "mp4"
        : cleanMime.includes("ogg")
        ? "ogg"
        : cleanMime.includes("mpeg")
        ? "mp3"
        : "webm";
      const form = new FormData();
      form.append(
        "file",
        new Blob([new Uint8Array(params.audioBuffer)], { type: cleanMime }),
        `voice.${ext}`
      );
      form.append("model", "whisper-1");

      const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openAiCfg.apiKey}`,
        },
        body: form,
      });

      if (res.ok) {
        const data = (await res.json()) as { text?: string };
        return {
          transcript: (data.text || "").trim(),
          provider: "openai-whisper",
        };
      }
    } catch {
      // Fall through cleanly
    }
  }

  return { transcript: "", provider: "unavailable" };
}

export interface UniversalSolveResult {
  provider: TutorProviderTag;
  model?: string;
  enginesUsed?: string[];
  keyMissing?: boolean;
  requestedProvider?: "gemini" | "groq" | "chatgpt";
  level: AcademicLevelId;
  domain: string;
  solution: string;
}

/**
 * Solves any given academic, STEM, coding, engineering, or doctoral problem calibrated
 * cleanly from Class 6 Standard up to M.Tech and Ph.D research rigor.
 */
export async function solveAnyProblem(params: {
  problem: string;
  level?: AcademicLevelId;
  domain?: string;
  preferredProvider?: AiEngineChoice;
  apiKeys?: RuntimeApiKeys;
}): Promise<UniversalSolveResult> {
  const level: AcademicLevelId = params.level || "btech";
  const domain = (params.domain || "General STEM").trim();
  const preferred = params.preferredProvider || "auto";
  const band = getAcademicBand(level);

  const groundTruth = tryComputeExactGroundTruth(params.problem, band.shortLabel);

  const systemInstruction = [
    `You are MASTER AI Universal Problem Solver calibrated strictly to **${band.title} (${band.badge})** in the domain **${domain}**.`,
    "Solve the given problem completely, accurately, and step-by-step using these concise Markdown headings:",
    "1. ### Given & Target",
    "2. ### Core Principle / Formula",
    "3. ### Step-by-Step Solution",
    "4. ### Final Verified Answer",
    "5. ### Verification & Pitfall Check",
    level === "class-6" || level === "class-7-8"
      ? "Keep language friendly, crystal clear, and intuitive for school learners."
      : level === "mtech" || level === "phd"
      ? "Provide full postgraduate/doctoral mathematical rigor, assumptions, boundary conditions, and asymptotic/formal proof steps."
      : "Show clear algebraic substitutions, units, and exam-ready derivations.",
    "Write math formulas in clean Unicode or inline backticks rather than raw LaTeX $...$ blocks.",
    groundTruth
      ? `MANDATORY VERIFIED EXACT ANSWER: ${groundTruth.exactAnswer}\n${groundTruth.stepsMarkdown}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const groqCfg = getGroqConfig(params.apiKeys?.groq);

  let solveFallbackNotice = "";

  if (preferred === "auto") {
    const consensus = await runTriAiConsensus({
      question: params.problem,
      geminiInput: params.problem,
      systemInstruction,
      history: [],
      apiKeys: params.apiKeys,
      exactGroundTruth: groundTruth?.exactAnswer,
      exactStepsMarkdown: groundTruth?.stepsMarkdown,
      consensusRolePrompt:
        "You are MASTER AI Multi-Engine Problem Verifier. Cross-check calculations, formulas, units, edge cases, and proofs across all candidates, fix any discrepancy, and return the single most accurate 5-heading verified solution.",
    });
    if (consensus) {
      return {
        provider: consensus.provider,
        model: consensus.model,
        enginesUsed: consensus.enginesUsed,
        level,
        domain,
        solution: consensus.text,
      };
    }
  }

  if (preferred === "groq") {
    try {
      const groqRes = await callGroqChat({
        systemInstruction,
        message: params.problem,
        history: [],
        apiKeyOverride: params.apiKeys?.groq,
      });
      if (groqRes) {
        return {
          provider: "groq",
          model: groqRes.model,
          level,
          domain,
          solution: groqRes.text,
        };
      }
      return {
        provider: "adaptive-local",
        keyMissing: true,
        requestedProvider: "groq",
        level,
        domain,
        solution: [
          "**Groq AI API Key Needed** — Open **Settings → AI Keys** or add `GROQ_API_KEY` in `.env.local` for live Groq LPU solving (or switch engine to **Auto / Google Gemini**).",
          "",
          solveLocallyWithSteps(params.problem, level, domain),
        ].join("\n"),
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Groq AI request failed.";
      solveFallbackNotice = `*(Groq AI notice: ${msg} — solved via fallback engine.)*\n\n`;
    }
  }

  if (preferred === "chatgpt") {
    try {
      const gptRes = await callOpenAiChat({
        systemInstruction,
        message: params.problem,
        history: [],
        apiKeyOverride: params.apiKeys?.chatgpt,
      });
      if (gptRes) {
        return {
          provider: "chatgpt",
          model: gptRes.model,
          level,
          domain,
          solution: gptRes.text,
        };
      }
      return {
        provider: "adaptive-local",
        keyMissing: true,
        requestedProvider: "chatgpt",
        level,
        domain,
        solution: [
          "**ChatGPT (OpenAI) API Key Needed** — Open **Settings → AI Keys** or add `OPENAI_API_KEY` in `.env.local` for live ChatGPT solving (or switch engine to **Auto / Google Gemini**).",
          "",
          solveLocallyWithSteps(params.problem, level, domain),
        ].join("\n"),
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "OpenAI ChatGPT API request failed.";
      solveFallbackNotice = `*(ChatGPT API notice: ${msg} — solved via fallback engine.)*\n\n`;
    }
  }

  try {
    const geminiRes = await callGeminiInteraction({
      systemInstruction,
      input: params.problem,
      apiKeyOverride: params.apiKeys?.gemini,
    });

    if (geminiRes) {
      return {
        provider: "gemini",
        model: geminiRes.model,
        level,
        domain,
        solution: `${solveFallbackNotice}${geminiRes.text}`,
      };
    }
  } catch {
    if (groqCfg.enabled) {
      try {
        const groqFallback = await callGroqChat({
          systemInstruction,
          message: params.problem,
          history: [],
          apiKeyOverride: params.apiKeys?.groq,
        });
        if (groqFallback) {
          return {
            provider: "groq",
            model: groqFallback.model,
            level,
            domain,
            solution: groqFallback.text,
          };
        }
      } catch {
        // fall through cleanly
      }
    }
    return {
      provider: "adaptive-local",
      level,
      domain,
      solution: [
        solveFallbackNotice || "*(Gemini free-tier rate limit reached — solved using Deterministic Local Solver.)*\n\n",
        solveLocallyWithSteps(params.problem, level, domain),
      ].join(""),
    };
  }

  return {
    provider: "adaptive-local",
    level,
    domain,
    solution: `${solveFallbackNotice}${solveLocallyWithSteps(params.problem, level, domain)}`,
  };
}

/**
 * Tests whether a provider API key can actually reach the upstream API live.
 */
export async function verifyLiveProviderConnection(params: {
  provider: "gemini" | "groq" | "chatgpt";
  apiKey?: string;
}): Promise<{
  ok: boolean;
  provider: "gemini" | "groq" | "chatgpt";
  model: string;
  detail: string;
}> {
  if (params.provider === "gemini") {
    const cfg = getGeminiConfig(params.apiKey);
    if (!cfg.enabled) {
      return {
        ok: false,
        provider: "gemini",
        model: cfg.model,
        detail: "GEMINI_API_KEY is not configured.",
      };
    }
    try {
      const res = await callGeminiInteraction({
        systemInstruction: "Reply concisely.",
        input: "Reply with OK.",
        apiKeyOverride: cfg.apiKey,
      });
      return {
        ok: Boolean(res?.text),
        provider: "gemini",
        model: res?.model || cfg.model,
        detail: `Verified live Google Gemini (${res?.model || cfg.model})`,
      };
    } catch (err) {
      return {
        ok: false,
        provider: "gemini",
        model: cfg.model,
        detail: err instanceof Error ? err.message : "Gemini verification failed.",
      };
    }
  }

  if (params.provider === "groq") {
    const cfg = getGroqConfig(params.apiKey);
    if (!cfg.enabled) {
      return {
        ok: false,
        provider: "groq",
        model: cfg.model,
        detail: "GROQ_API_KEY is not configured. Paste your gsk_... key in Settings or .env.local.",
      };
    }
    try {
      const r = await callGroqChat({
        systemInstruction: "Reply concisely.",
        message: "Say OK.",
        history: [],
        apiKeyOverride: cfg.apiKey,
      });
      return {
        ok: Boolean(r?.text),
        provider: "groq",
        model: cfg.model,
        detail: `Verified live Groq AI (${cfg.model})`,
      };
    } catch (err) {
      return {
        ok: false,
        provider: "groq",
        model: cfg.model,
        detail: err instanceof Error ? err.message : "Groq verification failed.",
      };
    }
  }

  const cfg = getChatGptConfig(params.apiKey);
  if (!cfg.enabled) {
    return {
      ok: false,
      provider: "chatgpt",
      model: cfg.model,
      detail: "OPENAI_API_KEY is not configured. Paste your sk-... key in AI Keys or .env.local.",
    };
  }
  try {
    const r = await callOpenAiChat({
      systemInstruction: "Reply concisely.",
      message: "Say OK.",
      history: [],
      apiKeyOverride: cfg.apiKey,
    });
    return {
      ok: Boolean(r?.text),
      provider: "chatgpt",
      model: cfg.model,
      detail: `Verified live OpenAI ChatGPT (${cfg.model})`,
    };
  } catch (err) {
    return {
      ok: false,
      provider: "chatgpt",
      model: cfg.model,
      detail: err instanceof Error ? err.message : "ChatGPT verification failed.",
    };
  }
}
