export interface VoiceDescriptor {
  name: string;
  lang: string;
  voiceURI?: string;
  localService?: boolean;
  default?: boolean;
}

export type MasterAiVoiceId =
  | "Kore"
  | "Aoede"
  | "Leda"
  | "Zephyr"
  | "Charon"
  | "Orus"
  | "Alnilam"
  | "Iapetus"
  | "Fenrir";

export interface MasterAiVoiceOption {
  id: MasterAiVoiceId;
  label: string;
  description: string;
  stylePrompt: string;
  gender: "female" | "male";
}

export const MASTER_AI_FEMALE_VOICES: MasterAiVoiceOption[] = [
  {
    id: "Kore",
    label: "Aria / Kore • Human Female (Warm)",
    description: "Natural, expressive human female AI instructor voice",
    stylePrompt: "warm, expressive, natural human female tutor voice with gentle clear pacing",
    gender: "female",
  },
  {
    id: "Aoede",
    label: "Zira / Aoede • Human Female (Clear)",
    description: "Crisp, articulate human female studio voice",
    stylePrompt: "bright, natural, crystal-clear human female educator voice",
    gender: "female",
  },
  {
    id: "Leda",
    label: "Hazel / Leda • Human Female (Calm)",
    description: "Calm, fluent human female mentor voice",
    stylePrompt: "calm, approachable, fluent human female mentor voice",
    gender: "female",
  },
  {
    id: "Zephyr",
    label: "Neerja / Zephyr • Human Female (Lively)",
    description: "Friendly, engaging human female voice",
    stylePrompt: "friendly, engaging, conversational human female voice",
    gender: "female",
  },
];

export const MASTER_AI_VOICES: MasterAiVoiceOption[] = [
  {
    id: "Charon",
    label: "MASTER AI • Friendly Mature Male (Warm)",
    description: "Warm, reassuring, mature male mentor voice",
    stylePrompt:
      "friendly, warm, calm, mature middle-aged male mentor voice with reassuring clear pacing",
    gender: "male",
  },
  {
    id: "Iapetus",
    label: "MASTER AI • Mature Male Clear & Calm",
    description: "Approachable, calm, seasoned male tutor voice",
    stylePrompt: "friendly, calm, seasoned mature male tutor voice",
    gender: "male",
  },
  {
    id: "Orus",
    label: "MASTER AI • Male Steady & Crisp",
    description: "Firm, structured male studio voice",
    stylePrompt: "steady, confident, articulate mature male instructor voice",
    gender: "male",
  },
  {
    id: "Alnilam",
    label: "MASTER AI • Male Bold & Focus",
    description: "Direct, resonant male engineering voice",
    stylePrompt: "direct, resonant mature male engineering tutor voice",
    gender: "male",
  },
  {
    id: "Fenrir",
    label: "MASTER AI • Male Energetic Studio",
    description: "Expressive, engaging male voice",
    stylePrompt: "engaging, expressive, warm mature male tutor voice",
    gender: "male",
  },
];

export const ALL_MASTER_AI_VOICES: MasterAiVoiceOption[] = [
  ...MASTER_AI_VOICES,
  ...MASTER_AI_FEMALE_VOICES,
];

export function isFemaleVoiceId(voiceId?: string): boolean {
  const normalized = (voiceId || "").trim().toLowerCase();
  if (!normalized) return false;
  return MASTER_AI_FEMALE_VOICES.some((v) => v.id.toLowerCase() === normalized);
}

export function resolveMasterAiVoice(voiceId?: string): MasterAiVoiceOption {
  const normalized = (voiceId || "").trim().toLowerCase();
  return (
    ALL_MASTER_AI_VOICES.find((v) => v.id.toLowerCase() === normalized) ||
    MASTER_AI_VOICES[0]
  );
}

const KNOWN_MALE_NAMES = [
  "andrew",
  "brian",
  "guy",
  "christopher",
  "eric",
  "steffan",
  "mark",
  "david",
  "george",
  "ryan",
  "daniel",
  "oliver",
  "arthur",
  "alex",
  "fred",
  "aaron",
  "thomas",
  "matthew",
  "prabhat",
  "rishi",
  "liam",
  "william",
  "james",
  "male",
  "man",
];

const KNOWN_FEMALE_NAMES = [
  "zira",
  "jenny",
  "aria",
  "ava",
  "emma",
  "sonia",
  "libby",
  "hazel",
  "samantha",
  "victoria",
  "karen",
  "moira",
  "tessa",
  "fiona",
  "neerja",
  "heera",
  "susan",
  "female",
  "woman",
  "girl",
];

/**
 * Strips Markdown syntax, code fences, and symbols into natural spoken prose
 * so Web Speech synthesis reads cleanly without vocalizing formatting tokens.
 */
export function stripMarkdownForSpeech(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " Look at the code block shown on screen. ")
    .replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (_m, body: string) =>
      body.replace(/&/g, " ").replace(/\\\\(?:\[\d+pt\])?/g, ", and ")
    )
    .replace(/\\text\{([^{}]*)\}/g, "$1")
    .replace(/_\{([^{}]+)\}/g, "_$1")
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "$1 divided by $2")
    .replace(/\\sqrt\{([^{}]+)\}/g, "square root of $1")
    .replace(/\\(?:ge|geq)\b/g, " greater than or equal to ")
    .replace(/\\(?:le|leq)\b/g, " less than or equal to ")
    .replace(/\\(?:neq|ne)\b/g, " not equal to ")
    .replace(/\\(?:cdot|times)\b/g, " times ")
    .replace(/\\(?:to|rightarrow)\b/g, " yields ")
    .replace(/\\Delta\b/g, " delta ")
    .replace(/\\quad|\\qquad|\\[,;:!]/g, " ")
    .replace(/\\left|\\right/g, "")
    .replace(/\\[\[\]()]/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/^\s*[-*•]\s+/gm, "")
    .replace(/\s*->\s*/g, " yields ")
    .replace(/\s*→\s*/g, " yields ")
    .replace(/\s*>=\s*/g, " greater than or equal to ")
    .replace(/\s*<=\s*/g, " less than or equal to ")
    .replace(/\s*!=\s*/g, " not equal to ")
    .replace(/\n{2,}/g, ". ")
    .replace(/\n+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function rankFemaleVoiceScore(voice: VoiceDescriptor): number {
  const name = voice.name.toLowerCase();
  const lang = (voice.lang || "").toLowerCase();

  let score = 0;
  if (lang.startsWith("en-in") || lang.startsWith("en-us") || lang.startsWith("en-gb")) score += 45;
  else if (lang.startsWith("en")) score += 35;
  else score -= 40;

  if (KNOWN_FEMALE_NAMES.some((f) => new RegExp(`\\b${f}\\b`, "i").test(name))) {
    score += 120;
  }
  if (KNOWN_MALE_NAMES.some((m) => new RegExp(`\\b${m}\\b`, "i").test(name))) {
    score -= 140;
  }

  if (name.includes("natural") || name.includes("online") || name.includes("neural")) {
    score += 30;
  }
  if (voice.localService) {
    score += 5;
  }
  return score;
}

export function selectBestFemaleVoice<T extends VoiceDescriptor>(
  voices: T[],
  preferredVoiceURI?: string,
  rate = 1.0
): {
  voice: T | null;
  inferredFemale: boolean;
  pitch: number;
  rate: number;
  sortedVoices: T[];
} {
  if (!voices.length) {
    return {
      voice: null,
      inferredFemale: true,
      pitch: 1.02,
      rate,
      sortedVoices: [],
    };
  }

  const sorted = [...voices].sort((a, b) => rankFemaleVoiceScore(b) - rankFemaleVoiceScore(a));
  const preferred = preferredVoiceURI
    ? sorted.find((v) => (v.voiceURI || v.name) === preferredVoiceURI)
    : undefined;
  const chosen = preferred || sorted[0];
  const score = rankFemaleVoiceScore(chosen);
  const inferredFemale = score >= 100;

  return {
    voice: chosen,
    inferredFemale,
    pitch: inferredFemale ? 1.02 : 1.12,
    rate,
    sortedVoices: sorted,
  };
}

/**
 * Ranks installed speech synthesis voices to favor clear, natural English male voices.
 */
export function rankMaleVoiceScore(voice: VoiceDescriptor): number {
  const name = voice.name.toLowerCase();
  const lang = (voice.lang || "").toLowerCase();

  let score = 0;
  if (lang.startsWith("en-us") || lang.startsWith("en-gb")) score += 45;
  else if (lang.startsWith("en-in") || lang.startsWith("en")) score += 35;
  else score -= 40;

  if (KNOWN_MALE_NAMES.some((m) => new RegExp(`\\b${m}\\b`, "i").test(name))) {
    score += 120;
  }
  if (KNOWN_FEMALE_NAMES.some((f) => new RegExp(`\\b${f}\\b`, "i").test(name))) {
    score -= 140;
  }

  if (name.includes("natural") || name.includes("online") || name.includes("neural")) {
    score += 25;
  }
  if (voice.localService) {
    score += 5;
  }
  return score;
}

export function selectBestMaleVoice<T extends VoiceDescriptor>(
  voices: T[],
  preferredVoiceURI?: string,
  rate = 0.97
): {
  voice: T | null;
  inferredMale: boolean;
  pitch: number;
  rate: number;
  sortedVoices: T[];
} {
  if (!voices.length) {
    return {
      voice: null,
      inferredMale: false,
      pitch: 0.85,
      rate,
      sortedVoices: [],
    };
  }

  const sorted = [...voices].sort((a, b) => rankMaleVoiceScore(b) - rankMaleVoiceScore(a));
  const preferred = preferredVoiceURI
    ? sorted.find((v) => (v.voiceURI || v.name) === preferredVoiceURI)
    : undefined;
  const chosen = preferred || sorted[0];
  const score = rankMaleVoiceScore(chosen);
  const inferredMale = score >= 100;

  return {
    voice: chosen,
    inferredMale,
    // Warm, friendly matured baritone pitch for confirmed male voices; natural lower pitch fallback
    pitch: inferredMale ? 0.94 : 0.8,
    rate,
    sortedVoices: sorted,
  };
}

/**
 * Prepares Markdown tutor text into clean, bounded prose suitable for audio synthesis.
 */
export function prepareTextForTts(raw: string, maxChars = 950): string {
  const cleaned = stripMarkdownForSpeech(raw);
  if (!cleaned || cleaned.length <= maxChars) return cleaned;

  const slice = cleaned.slice(0, maxChars);
  const sentenceBreak = Math.max(
    slice.lastIndexOf(". "),
    slice.lastIndexOf("! "),
    slice.lastIndexOf("? ")
  );
  if (sentenceBreak > Math.floor(maxChars * 0.45)) {
    return slice.slice(0, sentenceBreak + 1).trim();
  }
  const wordBreak = slice.lastIndexOf(" ");
  return `${(wordBreak > 0 ? slice.slice(0, wordBreak) : slice).trim()}...`;
}

/**
 * Splits spoken prose into short <=maxLen chunks to avoid browser Web Speech cutoff bugs.
 */
export function splitIntoSpeechChunks(text: string, maxLen = 200): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const sentences = cleaned.match(/[^.!?]+[.!?]*\s*/g) || [cleaned];
  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    const part = sentence.trim();
    if (!part) continue;
    if (current && `${current} ${part}`.length > maxLen) {
      chunks.push(current);
      current = part;
    } else {
      current = current ? `${current} ${part}` : part;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}
