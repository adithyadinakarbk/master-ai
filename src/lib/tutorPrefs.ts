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

export interface TutorPrefsState {
  voiceLang: SpeechLanguage;
  handsFree: boolean;
  autoSpeak: boolean;
  speechRate: number;
  masterVoiceId: MasterAiVoiceId;
  preferredProvider: AiEngineChoice;
}

export interface UserApiKeyState {
  chatgpt: string;
  groq: string;
}

export const STORAGE_KEYS_ID = "master_ai_user_keys_v1";
export const STORAGE_PREFS_ID = "master_ai_tutor_prefs_v3";
export const TUTOR_PREFS_EVENT = "master_ai_prefs_updated";

export const DEFAULT_TUTOR_PREFS: TutorPrefsState = {
  voiceLang: "en-IN",
  handsFree: true,
  autoSpeak: true,
  speechRate: 0.97,
  masterVoiceId: "Charon",
  preferredProvider: "auto",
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
