import type { MasterAiVoiceId } from "./maleVoice.ts";
import type { AiEngineChoice } from "./types.ts";

export type SpeechLanguage =
  | "en-IN"
  | "en-US"
  | "en-GB"
  | "hi-IN"
  | "kn-IN"
  | "ta-IN"
  | "te-IN";

export const SPEECH_LANGUAGES: Array<{ code: SpeechLanguage; label: string }> = [
  { code: "en-IN", label: "English (India)" },
  { code: "en-US", label: "English (US)" },
  { code: "en-GB", label: "English (UK)" },
  { code: "hi-IN", label: "हिन्दी (Hindi)" },
  { code: "kn-IN", label: "ಕನ್ನಡ (Kannada)" },
  { code: "ta-IN", label: "தமிழ் (Tamil)" },
  { code: "te-IN", label: "తెలుగు (Telugu)" },
];

export type UiPaletteId =
  | "editorial-studio"
  | "quantum-cyan"
  | "aether-sapphire"
  | "nebula-violet"
  | "solaris-amber"
  | "emerald-matrix";

export const UI_PALETTES: Array<{
  id: UiPaletteId;
  name: string;
  tagline: string;
  swatches: [string, string, string];
}> = [
  {
    id: "editorial-studio",
    name: "Editorial Studio (*)",
    tagline: "Warm Paper #F6F4EF, Editorial Charcoal #1B1B19 & Vermilion #DF3B26",
    swatches: ["#F6F4EF", "#1B1B19", "#DF3B26"],
  },
  {
    id: "aether-sapphire",
    name: "Aether Teal & Sapphire",
    tagline: "Deep slate glass with Aqua #3FD0B4 & Sapphire #2B5FE0",
    swatches: ["#0A1216", "#3FD0B4", "#2B5FE0"],
  },
  {
    id: "quantum-cyan",
    name: "Quantum Cyan",
    tagline: "Midnight Black with Mint Cyan #56E2C5 & Cobalt Blue",
    swatches: ["#06090D", "#56E2C5", "#2563EB"],
  },
  {
    id: "nebula-violet",
    name: "Nebula Violet & Cyan",
    tagline: "Void indigo glass with Electric Violet & Plasma Cyan",
    swatches: ["#080712", "#A78BFA", "#22D3EE"],
  },
  {
    id: "solaris-amber",
    name: "Solaris Amber & Sky",
    tagline: "Obsidian slate with Solar Amber Gold & Sky Blue",
    swatches: ["#0B0A10", "#F59E0B", "#38BDF8"],
  },
  {
    id: "emerald-matrix",
    name: "Emerald Matrix",
    tagline: "Forest Obsidian with Emerald Jade & Neon Lime",
    swatches: ["#060D0A", "#10B981", "#A3E635"],
  },
];

export interface TutorPrefsState {
  voiceLang: SpeechLanguage;
  handsFree: boolean;
  autoSpeak: boolean;
  speechRate: number;
  masterVoiceId: MasterAiVoiceId;
  preferredProvider: AiEngineChoice;
  uiPalette: UiPaletteId;
}

export interface UserApiKeyState {
  chatgpt: string;
  groq: string;
}

export const STORAGE_KEYS_ID = "master_ai_user_keys_v1";
export const STORAGE_PREFS_ID = "master_ai_tutor_prefs_v5";
export const TUTOR_PREFS_EVENT = "master_ai_prefs_updated";

export const DEFAULT_TUTOR_PREFS: TutorPrefsState = {
  voiceLang: "en-IN",
  handsFree: true,
  autoSpeak: true,
  speechRate: 0.97,
  masterVoiceId: "Charon",
  preferredProvider: "auto",
  uiPalette: "editorial-studio",
};

export function readTutorPrefs(): TutorPrefsState {
  if (typeof window === "undefined") return { ...DEFAULT_TUTOR_PREFS };
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFS_ID);
    if (!raw) return { ...DEFAULT_TUTOR_PREFS };
    const parsed = JSON.parse(raw) as Partial<TutorPrefsState>;
    return {
      voiceLang:
        parsed.voiceLang && SPEECH_LANGUAGES.some((l) => l.code === parsed.voiceLang)
          ? parsed.voiceLang
          : DEFAULT_TUTOR_PREFS.voiceLang,
      handsFree:
        typeof parsed.handsFree === "boolean"
          ? parsed.handsFree
          : DEFAULT_TUTOR_PREFS.handsFree,
      autoSpeak:
        typeof parsed.autoSpeak === "boolean"
          ? parsed.autoSpeak
          : DEFAULT_TUTOR_PREFS.autoSpeak,
      speechRate:
        typeof parsed.speechRate === "number" && Number.isFinite(parsed.speechRate)
          ? parsed.speechRate
          : DEFAULT_TUTOR_PREFS.speechRate,
      masterVoiceId: parsed.masterVoiceId || DEFAULT_TUTOR_PREFS.masterVoiceId,
      preferredProvider:
        parsed.preferredProvider === "auto" ||
        parsed.preferredProvider === "gemini" ||
        parsed.preferredProvider === "groq" ||
        parsed.preferredProvider === "chatgpt"
          ? parsed.preferredProvider
          : DEFAULT_TUTOR_PREFS.preferredProvider,
      uiPalette:
        parsed.uiPalette && UI_PALETTES.some((p) => p.id === parsed.uiPalette)
          ? parsed.uiPalette
          : DEFAULT_TUTOR_PREFS.uiPalette,
    };
  } catch {
    return { ...DEFAULT_TUTOR_PREFS };
  }
}

export function writeTutorPrefs(patch: Partial<TutorPrefsState>): TutorPrefsState {
  const next = { ...readTutorPrefs(), ...patch };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_PREFS_ID, JSON.stringify(next));
      window.dispatchEvent(new Event(TUTOR_PREFS_EVENT));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}

export function readUserKeys(): UserApiKeyState {
  if (typeof window === "undefined") return { chatgpt: "", groq: "" };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS_ID);
    if (!raw) return { chatgpt: "", groq: "" };
    const parsed = JSON.parse(raw) as Partial<UserApiKeyState>;
    return {
      chatgpt: typeof parsed.chatgpt === "string" ? parsed.chatgpt : "",
      groq: typeof parsed.groq === "string" ? parsed.groq : "",
    };
  } catch {
    return { chatgpt: "", groq: "" };
  }
}

export function writeUserKeys(keys: UserApiKeyState): void {
  if (typeof window === "undefined") return;
  try {
    const cleanChatGpt = keys.chatgpt.trim();
    const cleanGroq = keys.groq.trim();
    if (!cleanChatGpt && !cleanGroq) {
      window.localStorage.removeItem(STORAGE_KEYS_ID);
    } else {
      window.localStorage.setItem(
        STORAGE_KEYS_ID,
        JSON.stringify({ chatgpt: cleanChatGpt, groq: cleanGroq })
      );
    }
    window.dispatchEvent(new Event(TUTOR_PREFS_EVENT));
  } catch {
    // ignore storage errors
  }
}
