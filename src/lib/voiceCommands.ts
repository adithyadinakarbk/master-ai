import type { AiEngineChoice } from "./types.ts";

export type VoiceCommandAction =
  | { type: "query"; prompt: string }
  | { type: "stop_speaking" }
  | { type: "mute" }
  | { type: "unmute" }
  | { type: "replay" }
  | { type: "duplex"; enabled: boolean }
  | {
      type: "switch_engine";
      engine: AiEngineChoice;
      trailingPrompt?: string;
    };

/**
 * Normalizes MediaRecorder / browser MIME types (e.g. "audio/webm;codecs=opus")
 * into clean base MIME types accepted by Gemini and OpenAI transcription APIs.
 */
export function normalizeAudioMimeType(raw?: string): string {
  const base = (raw || "").split(";")[0].trim().toLowerCase();
  if (!base || base === "application/octet-stream") return "audio/webm";
  if (base === "audio/wave" || base === "audio/x-wav") return "audio/wav";
  if (base === "audio/mp3") return "audio/mpeg";
  if (base.startsWith("video/webm")) return "audio/webm";
  return base;
}

/**
 * Interprets natural spoken voice input as either an AI Tutor control command
 * (provider switching, mute/stop/replay) or a direct learning question.
 */
export function parseVoiceCommand(rawTranscript: string): VoiceCommandAction {
  const cleaned = rawTranscript.trim();
  const lower = cleaned.toLowerCase().replace(/[.!?]+$/g, "").trim();

  if (!cleaned) return { type: "query", prompt: "" };

  if (
    /^(stop voice|stop speaking|stop talking|stop listening|be quiet|silence|silence please|shut up)$/i.test(
      lower
    )
  ) {
    return { type: "stop_speaking" };
  }
  if (/^(mute|mute voice|mute audio|turn off voice|disable voice)$/i.test(lower)) {
    return { type: "mute" };
  }
  if (/^(unmute|unmute voice|turn on voice|enable voice)$/i.test(lower)) {
    return { type: "unmute" };
  }
  if (/^(replay|replay voice|repeat that|say that again|speak reply)$/i.test(lower)) {
    return { type: "replay" };
  }
  if (/^(enable duplex|duplex on|continuous duplex on|hands free on|continuous listening on)$/i.test(lower)) {
    return { type: "duplex", enabled: true };
  }
  if (/^(disable duplex|duplex off|continuous duplex off|hands free off|continuous listening off)$/i.test(lower)) {
    return { type: "duplex", enabled: false };
  }

  const engineMatch = cleaned.match(
    /^(?:please\s+)?(?:switch\s+to|change\s+to|use|select|ask|talk\s+to|hey)\s+(chat\s*gpt|openai|gpt|groq|graq|gemini|auto)(?:[,:\s]+(?:to|about|for)?\s*(.+))?$/i
  );

  if (engineMatch) {
    const token = engineMatch[1].toLowerCase().replace(/\s+/g, "");
    const engine: AiEngineChoice =
      token === "chatgpt" || token === "openai" || token === "gpt"
        ? "chatgpt"
        : token === "groq" || token === "graq"
        ? "groq"
        : token === "gemini"
        ? "gemini"
        : "auto";
    const trailingPrompt = (engineMatch[2] || "").trim().replace(/^[,:\s]+/, "");
    return {
      type: "switch_engine",
      engine,
      trailingPrompt: trailingPrompt || undefined,
    };
  }

  return { type: "query", prompt: cleaned };
}

/**
 * Zero-eval recursive-descent arithmetic evaluator inspired by JARVIS local core.
 * Supports +, -, *, /, parentheses, decimals, and unary +/- safely.
 */
export function safeEvaluateArithmetic(rawExpr: string): number | null {
  const expr = rawExpr.replace(/\s+/g, "");
  if (!expr || expr.length > 64 || !/^[0-9+\-*/().]+$/.test(expr)) {
    return null;
  }

  let pos = 0;

  function parseExpression(): number {
    let val = parseTerm();
    while (pos < expr.length && (expr[pos] === "+" || expr[pos] === "-")) {
      const op = expr[pos++];
      const right = parseTerm();
      val = op === "+" ? val + right : val - right;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parseFactor();
    while (pos < expr.length && (expr[pos] === "*" || expr[pos] === "/")) {
      const op = expr[pos++];
      const right = parseFactor();
      if (op === "/") {
        if (right === 0) throw new Error("Division by zero");
        val /= right;
      } else {
        val *= right;
      }
    }
    return val;
  }

  function parseFactor(): number {
    if (expr[pos] === "+") {
      pos += 1;
      return parseFactor();
    }
    if (expr[pos] === "-") {
      pos += 1;
      return -parseFactor();
    }
    if (expr[pos] === "(") {
      pos += 1;
      const inner = parseExpression();
      if (expr[pos] !== ")") throw new Error("Missing closing parenthesis");
      pos += 1;
      return inner;
    }
    const start = pos;
    let dots = 0;
    while (pos < expr.length && (/[0-9]/.test(expr[pos]) || expr[pos] === ".")) {
      if (expr[pos] === ".") dots += 1;
      if (dots > 1) throw new Error("Invalid decimal");
      pos += 1;
    }
    if (start === pos) throw new Error("Expected number");
    return Number(expr.slice(start, pos));
  }

  try {
    const result = parseExpression();
    if (pos !== expr.length || !Number.isFinite(result)) return null;
    return Math.round(result * 1_000_000) / 1_000_000;
  } catch {
    return null;
  }
}

/**
 * Instant offline-safe voice utilities adapted from jarvis_voice_all_in_one.js
 * for greetings, time, date, and quick arithmetic without waiting on network roundtrips.
 */
export function resolveInstantVoiceUtility(
  rawPrompt: string
): { reply: string; utilityType: "greeting" | "time" | "date" | "arithmetic" } | null {
  const clean = rawPrompt.trim();
  if (!clean) return null;
  const q = clean.toLowerCase().replace(/[.!?]+$/g, "").trim();

  if (/^(hi|hello|hey|namaste|namaskara|vanakkam|jarvis|master ai)$/i.test(q)) {
    return {
      utilityType: "greeting",
      reply:
        "Hello Learner. MASTER AI Voice Core is online and listening. Ask any STEM, coding, or exam question.",
    };
  }

  if (
    /^(what(?:'s| is)? the time|what time is it|current time|tell me the time)$/i.test(q)
  ) {
    return {
      utilityType: "time",
      reply: `The current local time is ${new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}.`,
    };
  }

  if (
    /^(what(?:'s| is)? the date|what day is it|what is today'?s date|today'?s date)$/i.test(q)
  ) {
    return {
      utilityType: "date",
      reply: `Today is ${new Date().toLocaleDateString([], {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })}.`,
    };
  }

  const mathMatch = clean.match(
    /^(?:what is|calculate|solve|evaluate)\s+([0-9+\-*/().\s]+)\??$/i
  );
  if (mathMatch) {
    const expr = mathMatch[1].trim();
    const val = safeEvaluateArithmetic(expr);
    if (val !== null) {
      return {
        utilityType: "arithmetic",
        reply: `The result of ${expr} is ${val}.`,
      };
    }
  }

  return null;
}
