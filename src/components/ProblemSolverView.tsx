"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  BookOpenCheck,
  Calculator,
  Check,
  Copy,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import { FormattedMessage } from "./FormattedMessage";
import { ACADEMIC_BANDS, getAcademicBand } from "@/lib/academicLadder";
import { prepareTextForTts } from "@/lib/maleVoice";
import type {
  AcademicLevelId,
  AiEngineChoice,
  ProviderAvailability,
  TutorProviderTag,
} from "@/lib/types";

interface ProblemSolverViewProps {
  dark: boolean;
  geminiConfigured: boolean;
  providers: ProviderAvailability[];
  initialRequest?: {
    level: AcademicLevelId;
    domain: string;
    problem: string;
    nonce: number;
  };
}

const DOMAINS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Computer Science",
  "Mechanical & Engineering",
  "Biology",
  "General STEM & Research",
];

const STORAGE_KEYS_ID = "master_ai_user_keys_v1";

export function ProblemSolverView({
  dark,
  geminiConfigured,
  providers,
  initialRequest,
}: ProblemSolverViewProps) {
  const [level, setLevel] = useState<AcademicLevelId>(initialRequest?.level || "btech");
  const [domain, setDomain] = useState<string>(initialRequest?.domain || "Mathematics");
  const [problem, setProblem] = useState<string>(
    initialRequest?.problem ||
      "Solve 2x^2 - 7x + 3 = 0 and verify both roots step by step."
  );
  const [preferredProvider, setPreferredProvider] = useState<AiEngineChoice>("auto");
  const [solving, setSolving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<{
    provider: TutorProviderTag;
    model?: string;
    enginesUsed?: string[];
    keyMissing?: boolean;
    requestedProvider?: "gemini" | "groq" | "chatgpt";
    solution: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Audio playback & mic capture refs
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!initialRequest) return;
    setLevel(initialRequest.level);
    setDomain(initialRequest.domain);
    setProblem(initialRequest.problem);
  }, [initialRequest]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const currentBand = getAcademicBand(level);

  function readSavedKeys(): { chatgpt?: string; groq?: string } | undefined {
    if (typeof window === "undefined") return undefined;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS_ID);
      if (!raw) return undefined;
      const parsed = JSON.parse(raw) as { chatgpt?: string; groq?: string };
      const out: { chatgpt?: string; groq?: string } = {};
      if (parsed.chatgpt?.trim()) out.chatgpt = parsed.chatgpt.trim();
      if (parsed.groq?.trim()) out.groq = parsed.groq.trim();
      return Object.keys(out).length > 0 ? out : undefined;
    } catch {
      return undefined;
    }
  }

  async function handleSolve(overrideProblem?: string, overrideEngine?: AiEngineChoice) {
    const promptText = (overrideProblem ?? problem).trim();
    if (!promptText || solving) return;
    setErrorMsg(null);
    setSolving(true);

    try {
      const res = await fetch("/api/v1/solve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problem: promptText,
          level,
          domain,
          preferredProvider: overrideEngine ?? preferredProvider,
          apiKeys: readSavedKeys(),
        }),
      });
      const data = (await res.json()) as {
        provider?: TutorProviderTag;
        model?: string;
        enginesUsed?: string[];
        keyMissing?: boolean;
        requestedProvider?: "gemini" | "groq" | "chatgpt";
        solution?: string;
        error?: string;
      };
      if (!res.ok) {
        setErrorMsg(data.error || `Solver failed with HTTP ${res.status}`);
        return;
      }
      setResult({
        provider: data.provider || "adaptive-local",
        model: data.model,
        enginesUsed: data.enginesUsed,
        keyMissing: data.keyMissing,
        requestedProvider: data.requestedProvider,
        solution: data.solution || "",
      });
    } catch {
      setErrorMsg("Network error reaching /api/v1/solve.");
    } finally {
      setSolving(false);
    }
  }

  function stopVoice() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setIsSpeaking(false);
  }

  async function speakSolution() {
    if (!result?.solution) return;
    if (isSpeaking) {
      stopVoice();
      return;
    }
    const text = prepareTextForTts(result.solution);
    if (!text) return;
    setIsSpeaking(true);

    try {
      const res = await fetch("/api/v1/tutor/speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voice: "Charon", rate: 1.0 }),
      });
      const ct = (res.headers.get("content-type") || "").toLowerCase();
      if (res.ok && ct.startsWith("audio/")) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        const audio = audioRef.current ?? new Audio();
        audioRef.current = audio;
        audio.src = url;
        audio.onended = () => stopVoice();
        audio.onerror = () => stopVoice();
        await audio.play();
        return;
      }
    } catch {
      // ignore playback failures cleanly
    }
    setIsSpeaking(false);
  }

  async function toggleMicDictation() {
    if (isListening) {
      mediaRecorderRef.current?.stop();
      setIsListening(false);
      return;
    }
    if (isTranscribing) return;
    setErrorMsg(null);

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setErrorMsg("Microphone capture isn't supported in this browser window.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      chunksRef.current = [];
      const rec = new MediaRecorder(stream);
      mediaRecorderRef.current = rec;
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = async () => {
        const mime = rec.mimeType || "audio/webm";
        const parts = [...chunksRef.current];
        chunksRef.current = [];
        stream.getTracks().forEach((t) => t.stop());
        micStreamRef.current = null;
        setIsListening(false);
        if (parts.length === 0) return;

        setIsTranscribing(true);
        try {
          const form = new FormData();
          form.append("audio", new Blob(parts, { type: mime }), "problem.webm");
          form.append("mimeType", mime);
          const res = await fetch("/api/v1/tutor/transcribe", {
            method: "POST",
            body: form,
          });
          const data = (await res.json()) as { transcript?: string };
          if (data.transcript?.trim()) {
            setProblem(data.transcript.trim());
          }
        } catch {
          setErrorMsg("Could not transcribe voice problem.");
        } finally {
          setIsTranscribing(false);
        }
      };

      rec.start(250);
      setIsListening(true);
    } catch {
      setErrorMsg("Microphone permission unavailable or blocked in browser.");
      setIsListening(false);
    }
  }

  const cardBg = dark
    ? "bg-slate-900/80 border-slate-800 text-slate-100"
    : "bg-white border-slate-200 text-slate-900 shadow-sm";
  const muted = dark ? "text-slate-400" : "text-slate-600";

  const groqLive = Boolean(providers.find((p) => p.id === "groq")?.configured);
  const gptLive = Boolean(providers.find((p) => p.id === "chatgpt")?.configured);

  return (
    <div className="min-w-0 max-w-full space-y-6 overflow-x-hidden">
      <section className={`rounded-2xl border p-5 sm:p-6 ${cardBg}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-400">
              <Calculator className="h-3.5 w-3.5" />
              Class 6 Standard → M.Tech → Ph.D Research Solver
            </span>
            <h1 className="mt-2 text-xl font-bold sm:text-2xl">
              Universal Problem Solver
            </h1>
            <p className={`mt-1 text-xs sm:text-sm ${muted}`}>
              Enter any math equation, science word problem, engineering derivation, code recurrence, or Ph.D theorem proof for calibrated step-by-step solutions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span
              className={`rounded-full border px-2.5 py-1 font-medium ${
                geminiConfigured
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                  : "border-amber-500/40 bg-amber-500/10 text-amber-400"
              }`}
            >
              Gemini: {geminiConfigured ? "LIVE" : "Offline"}
            </span>
            <span
              className={`rounded-full border px-2.5 py-1 font-medium ${
                groqLive
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                  : "border-amber-500/40 bg-amber-500/10 text-amber-400"
              }`}
            >
              Groq AI: {groqLive ? "LIVE" : "Key Needed"}
            </span>
            <span
              className={`rounded-full border px-2.5 py-1 font-medium ${
                gptLive
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                  : "border-amber-500/40 bg-amber-500/10 text-amber-400"
              }`}
            >
              ChatGPT: {gptLive ? "LIVE" : "Key Needed"}
            </span>
          </div>
        </div>

        {/* Academic Level Selector Pills */}
        <div className="mt-5">
          <div className={`mb-2 text-xs font-semibold ${muted}`}>
            1. Choose Academic Standard / Rigor Level
          </div>
          <div className="flex flex-wrap gap-2">
            {ACADEMIC_BANDS.map((band) => {
              const active = band.id === level;
              return (
                <button
                  key={band.id}
                  type="button"
                  onClick={() => setLevel(band.id)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-indigo-500 bg-indigo-600 text-white"
                      : dark
                      ? "border-slate-800 bg-slate-950 text-slate-300 hover:border-indigo-400"
                      : "border-slate-300 bg-slate-50 text-slate-800 hover:border-indigo-500"
                  }`}
                >
                  {band.shortLabel}
                </button>
              );
            })}
          </div>
          <p className={`mt-2 text-xs ${muted}`}>
            <strong className="text-indigo-400">{currentBand.title}:</strong> {currentBand.summary}
          </p>
        </div>

        {/* Problem Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSolve();
          }}
          className="mt-5 space-y-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={`block text-xs font-semibold mb-1 ${muted}`}>
                Subject Domain
              </label>
              <select
                aria-label="Subject Domain"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 text-xs ${
                  dark ? "border-slate-700 bg-slate-950 text-white" : "border-slate-300 bg-white text-slate-900"
                }`}
              >
                {DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={`block text-xs font-semibold mb-1 ${muted}`}>
                AI Solver Engine
              </label>
              <select
                aria-label="AI Solver Engine"
                value={preferredProvider}
                onChange={(e) => setPreferredProvider(e.target.value as AiEngineChoice)}
                className={`w-full rounded-lg border px-3 py-2 text-xs ${
                  dark ? "border-slate-700 bg-slate-950 text-white" : "border-slate-300 bg-white text-slate-900"
                }`}
              >
                <option value="auto">Auto (All 3 AI Consensus: Gemini + Groq + ChatGPT)</option>
                <option value="gemini">Google Gemini (Live)</option>
                <option value="groq">Groq AI (Llama 3.3 Fast)</option>
                <option value="chatgpt">ChatGPT (OpenAI)</option>
              </select>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label className={`text-xs font-semibold ${muted}`}>
                Problem Statement, Equation, Code, or Theorem
              </label>
              <button
                type="button"
                onClick={() => void toggleMicDictation()}
                disabled={isTranscribing}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  isListening
                    ? "border-sky-400 bg-sky-500/20 text-sky-300 animate-pulse"
                    : dark
                    ? "border-slate-700 bg-slate-950 text-slate-300 hover:border-sky-400"
                    : "border-slate-300 bg-slate-50 text-slate-800 hover:border-sky-500"
                }`}
              >
                {isTranscribing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : isListening ? (
                  <MicOff className="h-3.5 w-3.5" />
                ) : (
                  <Mic className="h-3.5 w-3.5" />
                )}
                {isTranscribing
                  ? "Transcribing..."
                  : isListening
                  ? "Finish & Fill Problem"
                  : "Dictate Problem by Voice"}
              </button>
            </div>
            <textarea
              rows={4}
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder={`Enter any ${currentBand.shortLabel} question, equation, physics problem, code trace, or research proof...`}
              className={`w-full rounded-xl border p-3.5 text-sm outline-none focus:border-indigo-500 ${
                dark ? "border-slate-700 bg-slate-950 text-white" : "border-slate-300 bg-white text-slate-900"
              }`}
              required
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={solving || !problem.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              {solving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {solving ? `Solving at ${currentBand.shortLabel} Level...` : "Solve Step-by-Step"}
            </button>
          </div>
        </form>

        {/* Level-Specific Quick Samples */}
        <div className="mt-5 border-t border-slate-800/40 pt-4">
          <div className={`mb-2 text-xs font-semibold ${muted}`}>
            Try {currentBand.shortLabel} Sample Problems:
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {currentBand.subjects.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => {
                  setDomain(sub.domain);
                  setProblem(sub.sampleProblem);
                  void handleSolve(sub.sampleProblem);
                }}
                className={`rounded-xl border p-3 text-left text-xs transition ${
                  dark
                    ? "border-slate-800 bg-slate-950/60 hover:border-indigo-500/50"
                    : "border-slate-200 bg-slate-50 hover:border-indigo-400"
                }`}
              >
                <div className="font-semibold text-indigo-400">{sub.name}</div>
                <div className="mt-0.5 line-clamp-2 opacity-90">{sub.sampleProblem}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {result && (
        <section className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${cardBg}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpenCheck className="h-5 w-5 text-emerald-400" />
              <h2 className="text-base font-bold">
                Verified Solution ({currentBand.shortLabel} • {domain})
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-500/15 px-3 py-1 text-[11px] font-semibold text-indigo-400">
                Engine:{" "}
                {result.enginesUsed && result.enginesUsed.length >= 2
                  ? `Verified Consensus (${result.enginesUsed.join(" + ")})`
                  : result.provider === "gemini"
                  ? `Google Gemini (${result.model || "Live"})`
                  : result.provider === "groq"
                  ? `Groq AI (${result.model || "Llama 3.3"})`
                  : result.provider === "chatgpt"
                  ? `ChatGPT (${result.model || "GPT-4o"})`
                  : "Deterministic + Guided Solver"}
              </span>
              {result.keyMissing && geminiConfigured && (
                <button
                  type="button"
                  onClick={() => void handleSolve(problem, "gemini")}
                  className="rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500"
                >
                  Solve Now with Live Gemini
                </button>
              )}
              <button
                type="button"
                onClick={() => void speakSolution()}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1 text-[11px] font-semibold text-indigo-300"
              >
                {isSpeaking ? (
                  <>
                    <Square className="h-3 w-3 fill-current" /> Stop Voice
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" /> Listen
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(result.solution);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-[11px] font-semibold ${
                  dark ? "border-slate-700 text-slate-300" : "border-slate-300 text-slate-700"
                }`}
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          <div
            className={`rounded-xl border p-4 sm:p-5 ${
              dark ? "border-slate-800 bg-slate-950/70" : "border-slate-200 bg-slate-50"
            }`}
          >
            <FormattedMessage content={result.solution} dark={dark} />
          </div>
        </section>
      )}
    </div>
  );
}
