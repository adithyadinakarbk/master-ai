"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  Loader2,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Paperclip,
  Send,
  Settings,
  ShieldCheck,
  Square,
  User,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { FormattedMessage } from "./FormattedMessage";
import { TutorMotionOrb, type OrbMotionState } from "./TutorMotionOrb";
import {
  MASTER_AI_VOICES,
  ALL_MASTER_AI_VOICES,
  isFemaleVoiceId,
  prepareTextForTts,
  selectBestFemaleVoice,
  selectBestMaleVoice,
  splitIntoSpeechChunks,
  stripMarkdownForSpeech,
  type MasterAiVoiceId,
} from "@/lib/maleVoice";
import {
  TUTOR_PREFS_EVENT,
  readTutorPrefs,
  readUserKeys,
  writeTutorPrefs,
  type SpeechLanguage,
  type UserApiKeyState,
} from "@/lib/tutorPrefs";
import { parseVoiceCommand, resolveInstantVoiceUtility } from "@/lib/voiceCommands";
import type {
  AiEngineChoice,
  LearningJourney,
  ProviderAvailability,
  TutorMessage,
  TutorProviderTag,
} from "@/lib/types";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex?: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous?: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e?: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export function TutorView({
  journeys,
  selectedJourneyId,
  initialTopicId,
  geminiConfigured,
  geminiModel,
  dark,
  onOpenSettings,
}: {
  journeys: LearningJourney[];
  selectedJourneyId: string;
  initialTopicId?: string;
  geminiConfigured: boolean;
  geminiModel?: string;
  providers?: ProviderAvailability[];
  dark: boolean;
  onOpenSettings?: () => void;
}) {
  const [subjectScopeId, setSubjectScopeId] = useState<string>(
    initialTopicId ? selectedJourneyId : "general"
  );
  const activeJourney =
    subjectScopeId === "general"
      ? undefined
      : journeys.find((j) => j.id === subjectScopeId) || journeys[0];
  const topicId =
    subjectScopeId === "general"
      ? undefined
      : initialTopicId || activeJourney?.topics[0]?.id || undefined;
  const adaptationNotes = "Exact direct answers with clear step-by-step derivations";
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [previousInteractionId, setPreviousInteractionId] = useState<string | undefined>(undefined);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Synced Voice & AI Engine settings (configured in Settings tab)
  const [preferredProvider, setPreferredProvider] = useState<AiEngineChoice>("auto");
  const [depth, setDepth] = useState<"advanced" | "concise">("advanced");
  const [speedMode, setSpeedMode] = useState<"fast" | "consensus">("fast");
  const [hdAudio, setHdAudio] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [attachedNotes, setAttachedNotes] = useState<{
    name: string;
    content: string;
  } | null>(null);
  const [isCompactScreen, setIsCompactScreen] = useState(false);
  const [userKeys, setUserKeys] = useState<UserApiKeyState>({ chatgpt: "", groq: "" });

  // Motion Orb & MASTER AI Voice synthesis/listening state
  const [stageMode, setStageMode] = useState<"split" | "theater">("split");
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [handsFree, setHandsFree] = useState(true);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [voiceLang, setVoiceLang] = useState<SpeechLanguage>("en-IN");
  const [justCompleted, setJustCompleted] = useState(false);
  const [liveHeardText, setLiveHeardText] = useState("");
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [activeSpokenId, setActiveSpokenId] = useState<string | null>(null);
  const [orbAmplitude, setOrbAmplitude] = useState(0.08);
  const [speechRate, setSpeechRate] = useState(0.97);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [masterVoiceId, setMasterVoiceId] = useState<MasterAiVoiceId>("Charon");
  const [spokenCaption, setSpokenCaption] = useState<string>(
    "Tap the orb or speak a question / command to MASTER AI."
  );

  const envelopeTimerRef = useRef<number | null>(null);
  const safetyEndTimerRef = useRef<number | null>(null);
  const completionTimerRef = useRef<number | null>(null);
  const handsFreeTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const speakSeqRef = useRef<number>(0);
  const abortCtrlRef = useRef<AbortController | null>(null);
  const chatAbortRef = useRef<AbortController | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const synthKeepAliveRef = useRef<number | null>(null);
  const manualStopRef = useRef<boolean>(false);
  const handsFreeRef = useRef<boolean>(handsFree);
  const isMicMutedRef = useRef<boolean>(isMicMuted);
  const voiceLangRef = useRef<SpeechLanguage>(voiceLang);
  const webSpeechBlockedRef = useRef<boolean>(false);
  const startListeningRef = useRef<(() => void) | null>(null);
  const notesInputRef = useRef<HTMLInputElement | null>(null);
  const composerTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = composerTextareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 130)}px`;
  }, [input]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const updateViewport = () => setIsCompactScreen(window.innerWidth < 640);
    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  // Live microphone capture & speech recognition refs
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const micRafRef = useRef<number | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const micCancelFlagRef = useRef<boolean>(false);
  const micStartAtRef = useRef<number>(0);
  const lastVoiceAtRef = useRef<number>(0);
  const heardSpeechRef = useRef<boolean>(false);

  useEffect(() => {
    handsFreeRef.current = handsFree;
  }, [handsFree]);

  useEffect(() => {
    isMicMutedRef.current = isMicMuted;
  }, [isMicMuted]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncNet = () => setIsOnline(navigator.onLine);
    syncNet();
    window.addEventListener("online", syncNet);
    window.addEventListener("offline", syncNet);
    return () => {
      window.removeEventListener("online", syncNet);
      window.removeEventListener("offline", syncNet);
    };
  }, []);

  useEffect(() => {
    voiceLangRef.current = voiceLang;
  }, [voiceLang]);

  useEffect(() => {
    const syncFromSettings = () => {
      const prefs = readTutorPrefs();
      setVoiceLang(prefs.voiceLang);
      setHandsFree(prefs.handsFree);
      setAutoSpeak(prefs.autoSpeak);
      setSpeechRate(prefs.speechRate);
      setMasterVoiceId(prefs.masterVoiceId);
      setPreferredProvider(prefs.preferredProvider);
      setUserKeys(readUserKeys());
    };
    syncFromSettings();
    window.addEventListener(TUTOR_PREFS_EVENT, syncFromSettings);
    return () => window.removeEventListener(TUTOR_PREFS_EVENT, syncFromSettings);
  }, []);

  const [messages, setMessages] = useState<TutorMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      provider: geminiConfigured ? "gemini" : "adaptive-local",
      timestamp: new Date().toISOString(),
      content: geminiConfigured
        ? `Connected to **MASTER AI Advanced Exact Tutor (${geminiModel || "gemini-4-hydrogen"})** with deterministic symbolic & Tri-AI verification. Ask any math, science, coding, or doctoral problem for exact values!`
        : "Welcome to **MASTER AI Advanced Exact Tutor**. Deterministic exact math, calculus & physics verification is active; link Gemini, Groq, or ChatGPT in Settings for multi-AI conceptual verification.",
    },
  ]);

  const muted = dark ? "text-slate-400" : "text-slate-600";

  // Discover OS / Browser speech voices cleanly and auto-lock the top Male voice
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;

    const loadVoices = () => {
      const available = synth.getVoices();
      if (available.length > 0) {
        setVoices(available);
      }
    };

    loadVoices();
    synth.onvoiceschanged = loadVoices;
    return () => {
      synth.onvoiceschanged = null;
    };
  }, []);

  const voiceSelection = useMemo(
    () =>
      isFemaleVoiceId(masterVoiceId)
        ? selectBestFemaleVoice(voices, undefined, speechRate)
        : selectBestMaleVoice(voices, undefined, speechRate),
    [voices, speechRate, masterVoiceId]
  );

  const clearSpeechTimers = useCallback(() => {
    if (envelopeTimerRef.current !== null) {
      window.clearInterval(envelopeTimerRef.current);
      envelopeTimerRef.current = null;
    }
    if (safetyEndTimerRef.current !== null) {
      window.clearTimeout(safetyEndTimerRef.current);
      safetyEndTimerRef.current = null;
    }
    if (completionTimerRef.current !== null) {
      window.clearTimeout(completionTimerRef.current);
      completionTimerRef.current = null;
    }
    if (handsFreeTimerRef.current !== null) {
      window.clearTimeout(handsFreeTimerRef.current);
      handsFreeTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (synthKeepAliveRef.current !== null) {
      window.clearInterval(synthKeepAliveRef.current);
      synthKeepAliveRef.current = null;
    }
  }, []);

  const unlockAudioEngine = useCallback(() => {
    if (typeof window === "undefined") return;
    try {
      if (!audioElRef.current) {
        const audio = new Audio();
        audio.preload = "auto";
        audioElRef.current = audio;
      }
      // Note: Do NOT speak an empty " " SpeechSynthesisUtterance prime — it hangs Chrome/Edge SAPI queue.
      // Note: Do NOT attach createMediaElementSource — direct <audio> output prevents suspended AudioContext muting.
    } catch {
      // Ignore browser media restriction errors cleanly
    }
  }, []);

  const cleanupAudioElement = useCallback(() => {
    if (audioElRef.current) {
      try {
        audioElRef.current.onended = null;
        audioElRef.current.onerror = null;
        audioElRef.current.pause();
      } catch {
        // ignore
      }
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
  }, []);

  const stopSpeaking = useCallback(
    (manual = true) => {
      if (manual) {
        manualStopRef.current = true;
      }
      speakSeqRef.current += 1;
      if (abortCtrlRef.current) {
        abortCtrlRef.current.abort();
        abortCtrlRef.current = null;
      }
      clearSpeechTimers();
      cleanupAudioElement();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
            window.speechSynthesis.cancel();
          }
        } catch {
          // Ignore cancellation failures in restricted environments
        }
      }
      setIsSynthesizing(false);
      setIsSpeaking(false);
      setJustCompleted(false);
      setActiveSpokenId(null);
      setOrbAmplitude(0.08);
    },
    [cleanupAudioElement, clearSpeechTimers]
  );

  const cleanupMicResources = useCallback(() => {
    if (micRafRef.current !== null) {
      window.cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (micCtxRef.current) {
      void micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
    if (micStreamRef.current) {
      for (const track of micStreamRef.current.getTracks()) {
        try {
          track.stop();
        } catch {
          // ignore
        }
      }
      micStreamRef.current = null;
    }
  }, []);

  // Cancel speech/mic on unmount so background audio/mic LED never leaks across tabs
  useEffect(() => {
    return () => {
      speakSeqRef.current += 1;
      abortCtrlRef.current?.abort();
      clearSpeechTimers();
      cleanupAudioElement();
      micCancelFlagRef.current = true;
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      cleanupMicResources();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
            window.speechSynthesis.cancel();
          }
        } catch {
          // ignore
        }
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, [cleanupAudioElement, cleanupMicResources, clearSpeechTimers]);

  const startFallbackCadenceWave = useCallback(() => {
    let tick = 0;
    if (envelopeTimerRef.current !== null) {
      window.clearInterval(envelopeTimerRef.current);
    }
    envelopeTimerRef.current = window.setInterval(() => {
      tick += 1;
      const pulse =
        0.44 +
        Math.abs(Math.sin(tick * 0.55)) * 0.34 +
        Math.abs(Math.cos(tick * 0.23)) * 0.18;
      setOrbAmplitude(Math.min(0.98, pulse));
    }, 65);
  }, []);

  const speakViaBrowserFallback = useCallback(
    (cleanedText: string, seq: number, finishSpeech: (naturalCompletion?: boolean) => void) => {
      startFallbackCadenceWave();
      const words = cleanedText.split(/\s+/).length;
      const estimatedDurationMs = Math.min(
        60000,
        Math.max(8000, Math.round((words * 650) / speechRate))
      );
      safetyEndTimerRef.current = window.setTimeout(() => {
        if (seq === speakSeqRef.current) finishSpeech(true);
      }, estimatedDurationMs);

      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }

      const synth = window.speechSynthesis;
      const chunks = splitIntoSpeechChunks(cleanedText, 200);
      if (chunks.length === 0) return;

      const selectedLang = voiceLangRef.current || "en-IN";
      const targetLangPrefix = selectedLang.split("-")[0].toLowerCase();
      const matchingLangVoice = voices.find((v) =>
        (v.lang || "").toLowerCase().startsWith(targetLangPrefix)
      );

      const speakChunksFrom = (index: number) => {
        if (seq !== speakSeqRef.current || index >= chunks.length) {
          if (seq === speakSeqRef.current && index >= chunks.length) {
            finishSpeech(true);
          }
          return;
        }
        try {
          const utterance = new SpeechSynthesisUtterance(chunks[index]);
          if (selectedLang.toLowerCase().startsWith("en") && voiceSelection.voice) {
            utterance.voice = voiceSelection.voice;
            utterance.lang = selectedLang || voiceSelection.voice.lang || "en-IN";
          } else if (matchingLangVoice) {
            utterance.voice = matchingLangVoice;
            utterance.lang = selectedLang;
          } else {
            utterance.lang = selectedLang;
          }
          utterance.pitch = voiceSelection.pitch;
          utterance.rate = voiceSelection.rate;
          utterance.volume = 1.0;

          utterance.onboundary = () => {
            if (seq === speakSeqRef.current) {
              setOrbAmplitude(0.75 + Math.random() * 0.23);
            }
          };
          utterance.onend = () => {
            if (seq !== speakSeqRef.current) return;
            speakChunksFrom(index + 1);
          };
          utterance.onerror = () => {
            // Advance cleanly if an intermediate chunk fails
            if (seq === speakSeqRef.current) {
              speakChunksFrom(index + 1);
            }
          };
          synth.speak(utterance);
        } catch {
          // Keep cadence wave running safely
        }
      };

      // Chrome/Edge keepalive prevents 15-second mid-utterance pauses
      if (synthKeepAliveRef.current !== null) {
        window.clearInterval(synthKeepAliveRef.current);
      }
      synthKeepAliveRef.current = window.setInterval(() => {
        if (seq !== speakSeqRef.current) {
          if (synthKeepAliveRef.current !== null) {
            window.clearInterval(synthKeepAliveRef.current);
            synthKeepAliveRef.current = null;
          }
          return;
        }
        if (synth.speaking && !synth.paused) {
          synth.pause();
          synth.resume();
        }
      }, 11000);

      const needsCancelDelay = synth.speaking || synth.pending;
      if (needsCancelDelay) {
        try {
          synth.cancel();
        } catch {
          // ignore
        }
        window.setTimeout(() => speakChunksFrom(0), 50);
      } else {
        speakChunksFrom(0);
      }
    },
    [speechRate, startFallbackCadenceWave, voiceSelection, voices]
  );

  const speakText = useCallback(
    async (rawContent: string, messageId?: string) => {
      const cleaned = prepareTextForTts(rawContent, hdAudio ? 950 : 650);
      if (!cleaned) return;

      manualStopRef.current = false;
      unlockAudioEngine();
      stopSpeaking(false);
      const seq = speakSeqRef.current;

      const preview =
        cleaned.length > 135 ? `${cleaned.slice(0, 132).trim()}...` : cleaned;
      setSpokenCaption(preview);
      setActiveSpokenId(messageId || null);

      let finishedOnce = false;
      const finishSpeech = (naturalCompletion = true) => {
        if (finishedOnce || seq !== speakSeqRef.current) return;
        finishedOnce = true;
        clearSpeechTimers();
        cleanupAudioElement();
        setIsSynthesizing(false);
        setIsSpeaking(false);
        setActiveSpokenId(null);
        setOrbAmplitude(0.08);
        if (naturalCompletion && !manualStopRef.current) {
          setJustCompleted(true);
          completionTimerRef.current = window.setTimeout(() => {
            setJustCompleted(false);
          }, 1500);
          if (handsFreeRef.current) {
            handsFreeTimerRef.current = window.setTimeout(() => {
              if (handsFreeRef.current && !manualStopRef.current) {
                startListeningRef.current?.();
              }
            }, 320);
          }
        }
      };

      const canInstantBrowserSpeak =
        typeof window !== "undefined" &&
        "speechSynthesis" in window &&
        voices.length > 0;

      // Instant <50ms playback using browser SpeechSynthesis unless Studio HD TTS is enabled
      if (!hdAudio && canInstantBrowserSpeak) {
        setIsSynthesizing(false);
        setIsSpeaking(true);
        speakViaBrowserFallback(cleaned, seq, finishSpeech);
        return;
      }

      setIsSynthesizing(true);
      const controller = new AbortController();
      abortCtrlRef.current = controller;
      const ttsTimeout = window.setTimeout(() => controller.abort(), 3200);

      try {
        const res = await fetch("/api/v1/tutor/speech", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            text: cleaned,
            voice: masterVoiceId,
            rate: speechRate,
          }),
        });
        window.clearTimeout(ttsTimeout);

        if (seq !== speakSeqRef.current) return;
        const contentType = (res.headers.get("content-type") || "").toLowerCase();

        if (res.ok && contentType.startsWith("audio/")) {
          const blob = await res.blob();
          if (seq !== speakSeqRef.current) return;

          if (blob.size > 44) {
            const blobUrl = URL.createObjectURL(blob);
            audioUrlRef.current = blobUrl;

            const audio = audioElRef.current ?? new Audio();
            audioElRef.current = audio;
            audio.src = blobUrl;
            audio.playbackRate = speechRate;
            audio.muted = false;
            audio.volume = 1.0;

            audio.onended = () => finishSpeech(true);
            audio.onerror = () => {
              if (seq === speakSeqRef.current) {
                cleanupAudioElement();
                speakViaBrowserFallback(cleaned, seq, finishSpeech);
              }
            };

            try {
              setIsSynthesizing(false);
              setIsSpeaking(true);
              startFallbackCadenceWave();
              await audio.play();
              if (seq !== speakSeqRef.current) {
                cleanupAudioElement();
                return;
              }
              return;
            } catch {
              cleanupAudioElement();
              // Fall back seamlessly to Web Speech synthesis if direct audio play is blocked
            }
          }
        }
      } catch (err) {
        window.clearTimeout(ttsTimeout);
        if (err instanceof DOMException && err.name === "AbortError" && seq !== speakSeqRef.current) {
          return;
        }
      }

      if (seq !== speakSeqRef.current) return;
      setIsSynthesizing(false);
      setIsSpeaking(true);
      speakViaBrowserFallback(cleaned, seq, finishSpeech);
    },
    [
      cleanupAudioElement,
      clearSpeechTimers,
      hdAudio,
      masterVoiceId,
      speakViaBrowserFallback,
      speechRate,
      stopSpeaking,
      unlockAudioEngine,
      voices.length,
    ]
  );

  const buildRuntimeApiKeys = useCallback(() => {
    const out: { chatgpt?: string; groq?: string } = {};
    if (userKeys.chatgpt.trim()) out.chatgpt = userKeys.chatgpt.trim();
    if (userKeys.groq.trim()) out.groq = userKeys.groq.trim();
    return Object.keys(out).length > 0 ? out : undefined;
  }, [userKeys]);

  const stopGeneration = useCallback(() => {
    chatAbortRef.current?.abort();
    chatAbortRef.current = null;
    setSending(false);
    setSpokenCaption("Generation stopped — ready for your next question.");
  }, []);

  const handleCopyMessage = useCallback((id: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text).then(() => {
        setCopiedId(id);
        window.setTimeout(() => {
          setCopiedId((cur) => (cur === id ? null : cur));
        }, 1600);
      });
    }
  }, []);

  const sendMessage = useCallback(
    async (text: string, overrideProvider?: AiEngineChoice) => {
      const cleanedPrompt = text.trim();
      if (!cleanedPrompt || sending) return;
      setErrorBanner(null);
      manualStopRef.current = false;
      setJustCompleted(false);

      if (autoSpeak) {
        unlockAudioEngine();
      }

      const activeEngine = overrideProvider || preferredProvider;
      const engineLabel =
        activeEngine === "groq"
          ? "Groq AI"
          : activeEngine === "chatgpt"
          ? "ChatGPT"
          : activeEngine === "gemini"
          ? "Google Gemini"
          : speedMode === "fast"
          ? "MASTER AI Fast Core"
          : "3-AI Consensus";

      const userMsg: TutorMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        content: cleanedPrompt,
        timestamp: new Date().toISOString(),
      };
      const nextHistory = [...messages.filter((m) => m.id !== "welcome"), userMsg];
      setMessages((prev) => [...prev, userMsg]);
      setInput("");

      const instantUtility = resolveInstantVoiceUtility(cleanedPrompt);
      if (instantUtility) {
        const replyId = `a-${Date.now()}`;
        setMessages((prev) => [
          ...prev,
          {
            id: replyId,
            role: "assistant",
            provider: "adaptive-local",
            model: "Voice Utility Core",
            content: instantUtility.reply,
            latencyMs: 5,
            timestamp: new Date().toISOString(),
          },
        ]);
        if (autoSpeak) {
          void speakText(instantUtility.reply, replyId);
        } else {
          setSpokenCaption(instantUtility.reply);
          setJustCompleted(true);
          if (completionTimerRef.current !== null) {
            window.clearTimeout(completionTimerRef.current);
          }
          completionTimerRef.current = window.setTimeout(() => {
            setJustCompleted(false);
          }, 1500);
        }
        return;
      }

      const replyId = `a-${Date.now() + 1}`;
      setSending(true);
      setSpokenCaption(`Thinking with ${engineLabel}...`);

      const controller = new AbortController();
      chatAbortRef.current = controller;
      const reqStartedAt = performance.now();

      try {
        const useInteractionChain =
          activeEngine === "auto" || activeEngine === "gemini";

        setMessages((prev) => [
          ...prev,
          {
            id: replyId,
            role: "assistant",
            provider: activeEngine === "groq" ? "groq" : activeEngine === "chatgpt" ? "chatgpt" : "gemini",
            model: speedMode === "fast" ? "Streaming Fast..." : "Verifying across AI engines...",
            content: "",
            speedMode,
            timestamp: new Date().toISOString(),
          },
        ]);

        const res = await fetch("/api/v1/tutor/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            message: userMsg.content,
            notes: attachedNotes?.content || undefined,
            previousInteractionId: useInteractionChain
              ? previousInteractionId
              : undefined,
            history: nextHistory.slice(-8).map((m) => ({
              role: m.role,
              content: m.content,
            })),
            journeyId: activeJourney?.id,
            topicId,
            adaptationNotes,
            preferredProvider: activeEngine,
            apiKeys: buildRuntimeApiKeys(),
            language: voiceLangRef.current.split("-")[0],
            depth,
            speedMode,
            stream: true,
          }),
        });

        const contentType = (res.headers.get("content-type") || "").toLowerCase();

        if (!res.ok) {
          const errData = (await res.json().catch(() => ({}))) as { error?: string };
          setMessages((prev) => prev.filter((m) => m.id !== replyId));
          setErrorBanner(errData.error || `Tutor request failed (HTTP ${res.status}).`);
          setSpokenCaption("Ready — ask another question.");
          return;
        }

        if (contentType.includes("text/event-stream") && res.body) {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let sseBuffer = "";
          let streamedText = "";
          let finalPayload: {
            provider?: TutorProviderTag;
            model?: string;
            enginesUsed?: string[];
            exactValue?: string;
            verifiedExact?: boolean;
            keyMissing?: boolean;
            requestedProvider?: "gemini" | "groq" | "chatgpt";
            interactionId?: string;
            reply?: string;
            followUpQuestion?: string;
            latencyMs?: number;
            suggestedFollowUps?: string[];
          } = {};

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            sseBuffer += decoder.decode(value, { stream: true });
            const blocks = sseBuffer.split("\n\n");
            sseBuffer = blocks.pop() || "";

            for (const evtBlock of blocks) {
              const dataLine = evtBlock
                .split("\n")
                .find((l) => l.startsWith("data:"));
              if (!dataLine) continue;
              try {
                const evt = JSON.parse(dataLine.slice(5).trim()) as {
                  type?: string;
                  delta?: string;
                  error?: string;
                  provider?: TutorProviderTag;
                  model?: string;
                  enginesUsed?: string[];
                  exactValue?: string;
                  verifiedExact?: boolean;
                  keyMissing?: boolean;
                  requestedProvider?: "gemini" | "groq" | "chatgpt";
                  interactionId?: string;
                  reply?: string;
                  followUpQuestion?: string;
                  latencyMs?: number;
                  suggestedFollowUps?: string[];
                };

                if (evt.type === "meta") {
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === replyId
                        ? {
                            ...m,
                            provider: evt.provider || m.provider,
                            model: evt.model || m.model,
                            exactValue: evt.exactValue,
                            verifiedExact: evt.verifiedExact,
                          }
                        : m
                    )
                  );
                } else if (evt.type === "delta" && evt.delta) {
                  streamedText += evt.delta;
                  const snapshot = streamedText;
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === replyId ? { ...m, content: snapshot } : m
                    )
                  );
                } else if (evt.type === "done") {
                  finalPayload = evt;
                } else if (evt.type === "error") {
                  setErrorBanner(evt.error || "Tutor response interrupted.");
                }
              } catch {
                // ignore malformed SSE chunk
              }
            }
          }

          if (finalPayload.interactionId && useInteractionChain) {
            setPreviousInteractionId(finalPayload.interactionId);
          }

          const rawReply = (finalPayload.reply || streamedText || "").trim();
          const hasCheckIn = /\bcheck-in\s*:/i.test(rawReply);
          const fullContent =
            !hasCheckIn && finalPayload.followUpQuestion?.trim()
              ? `${rawReply}\n\n**Check-in:** ${finalPayload.followUpQuestion.trim()}`
              : rawReply;
          const totalMs =
            finalPayload.latencyMs ?? Math.round(performance.now() - reqStartedAt);

          setMessages((prev) =>
            prev.map((m) =>
              m.id === replyId
                ? {
                    ...m,
                    provider: finalPayload.provider || m.provider || "adaptive-local",
                    model: finalPayload.model || m.model,
                    enginesUsed: finalPayload.enginesUsed,
                    exactValue: finalPayload.exactValue ?? m.exactValue,
                    verifiedExact: finalPayload.verifiedExact ?? m.verifiedExact,
                    keyMissing: finalPayload.keyMissing,
                    requestedProvider: finalPayload.requestedProvider,
                    latencyMs: totalMs,
                    suggestedFollowUps: finalPayload.suggestedFollowUps,
                    content: fullContent || "Ready — ask a follow-up question.",
                  }
                : m
            )
          );

          if (autoSpeak && fullContent) {
            void speakText(fullContent, replyId);
          } else {
            const summary = stripMarkdownForSpeech(rawReply);
            setSpokenCaption(summary.slice(0, 125) || "Response ready.");
            setJustCompleted(true);
            if (completionTimerRef.current !== null) {
              window.clearTimeout(completionTimerRef.current);
            }
            completionTimerRef.current = window.setTimeout(() => {
              setJustCompleted(false);
            }, 1500);
          }
          return;
        }

        // Standard JSON fallback path
        const data = (await res.json()) as {
          provider?: TutorProviderTag;
          model?: string;
          enginesUsed?: string[];
          exactValue?: string;
          verifiedExact?: boolean;
          keyMissing?: boolean;
          requestedProvider?: "gemini" | "groq" | "chatgpt";
          interactionId?: string;
          reply?: string;
          followUpQuestion?: string;
          latencyMs?: number;
          suggestedFollowUps?: string[];
          error?: string;
        };

        if (data.interactionId && useInteractionChain) {
          setPreviousInteractionId(data.interactionId);
        }

        const rawReply = (data.reply || "").trim();
        const hasCheckIn = /\bcheck-in\s*:/i.test(rawReply);
        const fullContent =
          !hasCheckIn && data.followUpQuestion?.trim()
            ? `${rawReply}\n\n**Check-in:** ${data.followUpQuestion.trim()}`
            : rawReply;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === replyId
              ? {
                  ...m,
                  provider: data.provider || "adaptive-local",
                  model: data.model,
                  enginesUsed: data.enginesUsed,
                  exactValue: data.exactValue,
                  verifiedExact: data.verifiedExact,
                  keyMissing: data.keyMissing,
                  requestedProvider: data.requestedProvider,
                  latencyMs:
                    data.latencyMs ?? Math.round(performance.now() - reqStartedAt),
                  suggestedFollowUps: data.suggestedFollowUps,
                  content: fullContent,
                }
              : m
          )
        );

        if (autoSpeak) {
          void speakText(fullContent, replyId);
        } else {
          const summary = stripMarkdownForSpeech(data.reply || "");
          setSpokenCaption(summary.slice(0, 125) || "Response ready.");
          setJustCompleted(true);
          if (completionTimerRef.current !== null) {
            window.clearTimeout(completionTimerRef.current);
          }
          completionTimerRef.current = window.setTimeout(() => {
            setJustCompleted(false);
          }, 1500);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setMessages((prev) => prev.filter((m) => m.id !== replyId || m.content.trim().length > 0));
        setErrorBanner("Network error reaching /api/v1/tutor/chat.");
        setSpokenCaption("Connection issue — retry your question.");
      } finally {
        chatAbortRef.current = null;
        setSending(false);
      }
    },
    [
      activeJourney?.id,
      adaptationNotes,
      attachedNotes,
      autoSpeak,
      buildRuntimeApiKeys,
      depth,
      messages,
      preferredProvider,
      previousInteractionId,
      sending,
      speakText,
      speedMode,
      topicId,
      unlockAudioEngine,
    ]
  );

  const handleCapturedTranscript = useCallback(
    (rawTranscript: string) => {
      const transcript = rawTranscript.trim();
      if (!transcript) {
        setSpokenCaption("Didn't catch clear speech — speak closer or type below.");
        return;
      }

      const action = parseVoiceCommand(transcript);
      if (action.type === "stop_speaking") {
        stopSpeaking();
        setSpokenCaption("Voice playback stopped by voice command.");
        return;
      }
      if (action.type === "mute") {
        setAutoSpeak(false);
        stopSpeaking();
        setSpokenCaption("Auto-voice muted by voice command.");
        return;
      }
      if (action.type === "unmute") {
        setAutoSpeak(true);
        setSpokenCaption("Auto-voice enabled by voice command.");
        return;
      }
      if (action.type === "replay") {
        const latest = [...messages].reverse().find((m) => m.role === "assistant");
        if (latest) {
          void speakText(latest.content, latest.id);
        }
        return;
      }
      if (action.type === "duplex") {
        setHandsFree(action.enabled);
        writeTutorPrefs({ handsFree: action.enabled });
        setSpokenCaption(
          action.enabled
            ? "Continuous duplex voice mode enabled."
            : "Continuous duplex voice mode disabled."
        );
        return;
      }
      if (action.type === "switch_engine") {
        setPreferredProvider(action.engine);
        const niceName =
          action.engine === "groq"
            ? "Groq AI"
            : action.engine === "chatgpt"
            ? "ChatGPT"
            : action.engine === "gemini"
            ? "Google Gemini"
            : "Auto";
        if (action.trailingPrompt) {
          setInput(action.trailingPrompt);
          setSpokenCaption(`Switched to ${niceName}: "${action.trailingPrompt}"`);
          void sendMessage(action.trailingPrompt, action.engine);
        } else {
          setSpokenCaption(`Switched AI Engine to ${niceName}.`);
        }
        return;
      }

      setInput(action.prompt);
      setSpokenCaption(`Heard: "${action.prompt}"`);
      void sendMessage(action.prompt);
    },
    [messages, sendMessage, speakText, stopSpeaking]
  );

  const stopListening = useCallback(
    (shouldProcess = true) => {
      micCancelFlagRef.current = !shouldProcess;
      if (!shouldProcess) {
        manualStopRef.current = true;
      }
      setIsListening(false);
      setOrbAmplitude(0.08);

      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          cleanupMicResources();
        }
      } else {
        cleanupMicResources();
      }

      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    },
    [cleanupMicResources]
  );

  const startMediaRecorderCapture = useCallback(async () => {
    const canRecordMedia =
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== "undefined";

    if (!canRecordMedia) {
      setErrorBanner(
        "Voice microphone capture isn't supported in this window — type your question below."
      );
      setSpokenCaption("Microphone unsupported in this browser.");
      setHandsFree(false);
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      micStreamRef.current = stream;
      audioChunksRef.current = [];
      micStartAtRef.current = Date.now();
      lastVoiceAtRef.current = Date.now();
      heardSpeechRef.current = false;

      const preferredMimes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg",
      ];
      const mimeType =
        preferredMimes.find((m) => MediaRecorder.isTypeSupported(m)) || "";
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        const cancelled = micCancelFlagRef.current;
        const recordedType = recorder.mimeType || mimeType || "audio/webm";
        const chunks = [...audioChunksRef.current];
        audioChunksRef.current = [];
        cleanupMicResources();
        setIsListening(false);
        setOrbAmplitude(0.08);

        if (cancelled || chunks.length === 0) {
          if (cancelled) setSpokenCaption("Voice input cancelled.");
          return;
        }

        const blob = new Blob(chunks, { type: recordedType });
        if (blob.size < 400) {
          setSpokenCaption("Recording too brief — tap Speak and speak clearly.");
          setHandsFree(false);
          return;
        }

        setIsTranscribing(true);
        setSpokenCaption("Transcribing your voice...");
        const sttController = new AbortController();
        const sttTimeout = window.setTimeout(() => sttController.abort(), 14000);
        try {
          const uploadExt = recordedType.includes("mp4")
            ? "mp4"
            : recordedType.includes("ogg")
            ? "ogg"
            : recordedType.includes("wav")
            ? "wav"
            : "webm";
          const form = new FormData();
          form.append("audio", blob, `voice.${uploadExt}`);
          form.append("mimeType", recordedType);
          form.append("language", voiceLangRef.current);
          if (userKeys.groq.trim()) {
            form.append("groqKey", userKeys.groq.trim());
          }
          if (userKeys.chatgpt.trim()) {
            form.append("chatgptKey", userKeys.chatgpt.trim());
          }

          const res = await fetch("/api/v1/tutor/transcribe", {
            method: "POST",
            signal: sttController.signal,
            body: form,
          });
          const data = (await res.json()) as {
            transcript?: string;
            provider?: string;
            error?: string;
          };

          if (!res.ok) {
            setErrorBanner(data.error || "Could not transcribe voice recording.");
            setSpokenCaption("Voice recognition failed — retry or type below.");
            return;
          }

          if (data.provider === "unavailable") {
            setErrorBanner(
              "No STT AI key available on server. Add GEMINI_API_KEY / ChatGPT key or use Chrome speech."
            );
            setSpokenCaption("Add an AI key or type your question below.");
            return;
          }

          handleCapturedTranscript(data.transcript || "");
        } catch (err) {
          const timedOut = err instanceof DOMException && err.name === "AbortError";
          setErrorBanner(
            timedOut
              ? "Voice transcription timed out — retry or type your question."
              : "Network error reaching /api/v1/tutor/transcribe."
          );
          setSpokenCaption("Voice recognition interrupted — retry or type below.");
        } finally {
          window.clearTimeout(sttTimeout);
          setIsTranscribing(false);
        }
      };

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const mCtx = new AudioCtx();
        micCtxRef.current = mCtx;
        const src = mCtx.createMediaStreamSource(stream);
        const analyser = mCtx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const buf = new Uint8Array(analyser.fftSize);

        const monitorMic = () => {
          if (
            !mediaRecorderRef.current ||
            mediaRecorderRef.current.state !== "recording"
          ) {
            return;
          }
          analyser.getByteTimeDomainData(buf);
          let sumSq = 0;
          for (let i = 0; i < buf.length; i += 1) {
            const centered = (buf[i] - 128) / 128;
            sumSq += centered * centered;
          }
          const rms = Math.sqrt(sumSq / buf.length);
          const now = Date.now();
          setOrbAmplitude(Math.min(1, 0.14 + rms * 5.2));

          if (rms > 0.015 && now - micStartAtRef.current > 300) {
            heardSpeechRef.current = true;
            lastVoiceAtRef.current = now;
          }

          const elapsed = now - micStartAtRef.current;
          const quietFor = now - lastVoiceAtRef.current;
          if (
            (heardSpeechRef.current && quietFor > 1050 && elapsed > 850) ||
            (!heardSpeechRef.current && elapsed > 6500) ||
            elapsed > 20000
          ) {
            stopListening(true);
            return;
          }

          micRafRef.current = window.requestAnimationFrame(monitorMic);
        };

        recorder.start(250);
        setIsListening(true);
        setSpokenCaption("Listening... speak clearly, then pause or click Send Voice.");
        micRafRef.current = window.requestAnimationFrame(monitorMic);
      } else {
        recorder.start(250);
        setIsListening(true);
        setOrbAmplitude(0.55);
        setSpokenCaption("Listening... speak now, then click Send Voice.");
      }
      return true;
    } catch (err) {
      cleanupMicResources();
      const errName = err instanceof Error ? err.name : "";
      if (errName === "NotAllowedError" || errName === "PermissionDeniedError") {
        setErrorBanner(
          "Microphone permission denied. Click the lock/mic icon in the browser address bar to allow microphone access."
        );
        setSpokenCaption("Microphone permission denied.");
        setHandsFree(false);
        return false;
      }
      if (errName === "NotFoundError" || errName === "DevicesNotFoundError") {
        setErrorBanner(
          "No microphone input device was found on this computer. Connect a mic or type your question."
        );
        setSpokenCaption("No microphone detected.");
        setHandsFree(false);
        return false;
      }
      return false;
    }
  }, [cleanupMicResources, handleCapturedTranscript, stopListening, userKeys.chatgpt, userKeys.groq]);

  const startWebSpeechCapture = useCallback(() => {
    if (typeof window === "undefined") return false;
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const RecCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!RecCtor) {
      return false;
    }

    let latestTranscript = "";
    let delivered = false;
    let failingOver = false;
    const rec = new RecCtor();
    rec.lang = voiceLangRef.current || "en-IN";
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;

    // Attach optional Web Audio microphone frequency analyzer (from jarvis_voice_all_in_one.js)
    const attachSpeechMicMeter = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia || micStreamRef.current) return;
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = stream;
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const mCtx = new AudioCtx();
        micCtxRef.current = mCtx;
        const src = mCtx.createMediaStreamSource(stream);
        const analyser = mCtx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.78;
        src.connect(analyser);
        const freq = new Uint8Array(analyser.frequencyBinCount);
        const pump = () => {
          if (!recognitionRef.current || micCancelFlagRef.current) return;
          if (isMicMutedRef.current) {
            setOrbAmplitude(0.06);
          } else {
            analyser.getByteFrequencyData(freq);
            let sum = 0;
            for (let i = 0; i < freq.length; i += 1) sum += freq[i];
            setOrbAmplitude(Math.min(1, 0.14 + sum / (freq.length * 140)));
          }
          micRafRef.current = window.requestAnimationFrame(pump);
        };
        micRafRef.current = window.requestAnimationFrame(pump);
      } catch {
        // Ignore if microphone meter stream cannot be opened concurrently
      }
    };

    rec.onstart = () => {
      setIsListening(true);
      setOrbAmplitude(0.45);
      setSpokenCaption(
        isMicMutedRef.current
          ? "Mic muted — click Unmute Mic to speak."
          : `Listening (${voiceLangRef.current})... speak your question.`
      );
      void attachSpeechMicMeter();
    };
    rec.onresult = (event) => {
      if (isMicMutedRef.current) return;
      let combined = "";
      for (let i = 0; i < event.results.length; i += 1) {
        combined += `${event.results[i]?.[0]?.transcript || ""} `;
      }
      latestTranscript = combined.trim();
      if (latestTranscript) {
        setLiveHeardText(latestTranscript);
        setInput(latestTranscript);
        setSpokenCaption(`Heard: "${latestTranscript}"`);
        setOrbAmplitude(0.78);
      }
      const lastResult = event.results[event.results.length - 1];
      if (lastResult?.isFinal && latestTranscript && !delivered && !micCancelFlagRef.current) {
        delivered = true;
        cleanupMicResources();
        setIsListening(false);
        setOrbAmplitude(0.08);
        setLiveHeardText("");
        try {
          rec.stop();
        } catch {
          // ignore
        }
        handleCapturedTranscript(latestTranscript);
      }
    };
    rec.onerror = (evt) => {
      const errCode = evt?.error || "";
      if (
        (errCode === "network" ||
          errCode === "service-not-allowed" ||
          errCode === "language-not-supported") &&
        !latestTranscript &&
        !micCancelFlagRef.current
      ) {
        failingOver = true;
        if (errCode === "network" || errCode === "service-not-allowed") {
          webSpeechBlockedRef.current = true;
        }
        setIsListening(false);
        setOrbAmplitude(0.08);
        setSpokenCaption("Switching to studio voice capture...");
        void startMediaRecorderCapture();
        return;
      }
      setIsListening(false);
      setOrbAmplitude(0.08);
      if (errCode === "not-allowed" || errCode === "audio-capture") {
        setErrorBanner(
          "Microphone access blocked. Allow mic permission in browser settings and retry."
        );
        setSpokenCaption("Microphone access blocked in browser.");
        setHandsFree(false);
      } else if (errCode === "no-speech") {
        setSpokenCaption("No speech heard — click Ask by Voice and speak clearly.");
        setHandsFree(false);
      } else if (errCode !== "aborted") {
        setSpokenCaption("Browser speech unavailable — switching to manual input.");
      }
    };
    rec.onend = () => {
      cleanupMicResources();
      if (failingOver) return;
      setIsListening(false);
      setOrbAmplitude(0.08);
      if (!delivered && !micCancelFlagRef.current && latestTranscript) {
        delivered = true;
        setLiveHeardText("");
        handleCapturedTranscript(latestTranscript);
      }
    };

    recognitionRef.current = rec;
    try {
      rec.start();
      return true;
    } catch {
      cleanupMicResources();
      setIsListening(false);
      return false;
    }
  }, [cleanupMicResources, handleCapturedTranscript, startMediaRecorderCapture]);

  const handleMicToggle = useCallback(async () => {
    if (isListening) {
      stopListening(true);
      return;
    }
    if (isTranscribing) return;

    manualStopRef.current = false;
    setErrorBanner(null);
    setLiveHeardText("");
    stopSpeaking(false);
    unlockAudioEngine();
    micCancelFlagRef.current = false;

    if (
      typeof window !== "undefined" &&
      !window.isSecureContext &&
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1"
    ) {
      setErrorBanner(
        "Browser microphone capture requires HTTPS on phones over Wi-Fi. Type or attach notes here, or open https://master-ai-nu.vercel.app for live mic voice mode."
      );
      setSpokenCaption("Mic requires HTTPS on Wi-Fi LAN — type or attach notes below.");
      setHandsFree(false);
      return;
    }

    if (!webSpeechBlockedRef.current && startWebSpeechCapture()) {
      return;
    }

    await startMediaRecorderCapture();
  }, [
    isListening,
    isTranscribing,
    startMediaRecorderCapture,
    startWebSpeechCapture,
    stopListening,
    stopSpeaking,
    unlockAudioEngine,
  ]);

  useEffect(() => {
    startListeningRef.current = () => {
      void handleMicToggle();
    };
  }, [handleMicToggle]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        manualStopRef.current = true;
        stopListening(false);
        stopSpeaking(true);
        setSpokenCaption("Voice activity stopped (Esc).");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stopListening, stopSpeaking]);

  const orbState: OrbMotionState =
    sending || isSynthesizing || isTranscribing
      ? "thinking"
      : isListening
      ? "listening"
      : isSpeaking
      ? "speaking"
      : justCompleted
      ? "completed"
      : "idle";

  const lastAssistantMsg = [...messages].reverse().find((m) => m.role === "assistant");

  const selectedMasterVoice =
    ALL_MASTER_AI_VOICES.find((v) => v.id === masterVoiceId) || ALL_MASTER_AI_VOICES[0];
  const activeVoiceLabel = selectedMasterVoice.label;

  const orbStateBadgeText = isSpeaking
    ? "Responding • MASTER AI"
    : isTranscribing
    ? "Transcribing Voice..."
    : sending
    ? "Thinking..."
    : isSynthesizing
    ? "Preparing Voice..."
    : isListening
    ? "Listening..."
    : justCompleted
    ? "Completed • Ready"
    : "Standby • Ready";

  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="min-w-0 max-w-full space-y-4 overflow-x-hidden">
      {stageMode === "theater" && (
        <section className="master-card min-w-0 max-w-full overflow-hidden rounded-3xl p-4 sm:p-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2.5">
              <div className="master-tutor-logo-glass flex h-9 w-9 shrink-0 items-center justify-center rounded-xl p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/ai-tutor-logo.png"
                  alt="AI Tutor Logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                  orbState === "completed" || orbState === "speaking"
                    ? "border-[#A3E635]/40 bg-[#A3E635]/12 text-[#A3E635]"
                    : "border-[#38BDF8]/40 bg-[#2563EB]/15 text-[#38BDF8]"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-current" />
                {orbStateBadgeText}
              </span>
              <span className="truncate text-xs" style={{ color: "var(--text-secondary)" }}>
                {activeVoiceLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setStageMode("split")}
              className="master-card-elevated inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              Split View
            </button>
          </div>

          <div className="my-4 flex flex-col items-center justify-center gap-4">
            <TutorMotionOrb
              state={orbState}
              amplitude={orbAmplitude}
              size={isCompactScreen ? 196 : 260}
              dark={dark}
              transparentStage={true}
              onClick={() => {
                if (isSpeaking || isSynthesizing) stopSpeaking(true);
                else if (isListening) stopListening(true);
                else void handleMicToggle();
              }}
            />
            <p className="max-w-2xl break-words px-2 text-center text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {liveHeardText ? `Heard: "${liveHeardText}"` : spokenCaption}
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="mx-auto flex w-full max-w-2xl flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => void handleMicToggle()}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                isListening
                  ? "border-[#38BDF8] bg-[#2563EB]/25 text-[#38BDF8]"
                  : "master-card-elevated hover:border-[#38BDF8]"
              }`}
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              {isListening ? "Send Voice" : isTranscribing ? "Transcribing..." : "Speak"}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask about ${activeJourney?.subject || "your topic"}...`}
              className="master-input min-h-[40px] min-w-[140px] flex-1 rounded-xl px-3.5 py-2 text-base sm:text-xs outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="master-btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Ask
            </button>
            {isSpeaking || isSynthesizing ? (
              <button
                type="button"
                onClick={() => stopSpeaking(true)}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-300"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                Stop Voice
              </button>
            ) : (
              lastAssistantMsg && (
                <button
                  type="button"
                  onClick={() => void speakText(lastAssistantMsg.content, lastAssistantMsg.id)}
                  className="master-card-elevated inline-flex min-h-[40px] items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-[#38BDF8]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Replay Voice
                </button>
              )
            )}
          </form>
        </section>
      )}

      {/* Merged Unified Single-Layer Glass AI Tutor Studio */}
      <section className="master-card master-cyber-panel overflow-hidden rounded-2xl">
        <div className="grid min-w-0 lg:grid-cols-12">
          {/* Integrated Motion Orb & Voice Dock */}
          <div className="flex flex-col justify-between gap-3.5 border-b border-white/10 p-4 sm:p-6 lg:col-span-4 lg:border-b-0 lg:border-r">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="master-tutor-logo-glass flex h-9 w-9 shrink-0 items-center justify-center rounded-xl p-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={dark ? "/ai-tutor-logo.png" : "/ai-tutor-logo-light.png"}
                      alt="AI Tutor Logo"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-sm font-bold leading-tight truncate">
                      MASTER AI Tutor
                    </h2>
                    <div className="font-mono text-[10px] flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
                      <span>Voice &amp; Motion Core</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.2 border text-[9px] font-bold ${
                          isOnline
                            ? "border-[#A3E635]/40 text-[#A3E635] bg-[#A3E635]/10"
                            : "border-amber-400/40 text-amber-300 bg-amber-500/10"
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {isOnline ? "ONLINE" : "OFFLINE"}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSpeedMode((m) => (m === "fast" ? "consensus" : "fast"))
                    }
                    title={
                      speedMode === "fast"
                        ? "Fast Stream Mode (<1s) — Click to switch to 3-AI Consensus"
                        : "3-AI Deep Consensus Mode — Click to switch to Fast Stream"
                    }
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-mono text-[10px] font-semibold transition ${
                      speedMode === "fast"
                        ? "border-[#A3E635]/45 bg-[#A3E635]/12 text-[#A3E635]"
                        : "border-[#38BDF8]/45 bg-[#38BDF8]/12 text-[#38BDF8]"
                    }`}
                  >
                    {speedMode === "fast" ? (
                      <>
                        <Zap className="h-3 w-3" /> Fast
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-3 w-3" /> 3-AI Verify
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDepth((d) => (d === "advanced" ? "concise" : "advanced"))
                    }
                    title="Toggle between Advanced Exact Precision and Concise Explanations"
                    className={`rounded-lg border px-2 py-1 font-mono text-[10px] font-semibold transition ${
                      depth === "advanced"
                        ? "border-[#56E2C5]/45 bg-[#56E2C5]/12 text-[#56E2C5]"
                        : "border-white/15 bg-white/5 text-slate-300"
                    }`}
                  >
                    {depth === "advanced" ? "Advanced" : "Concise"}
                  </button>
                  {onOpenSettings && (
                    <button
                      type="button"
                      onClick={onOpenSettings}
                      title="Voice, Language & AI Engine Settings"
                      aria-label="Open Voice and AI Engine Settings"
                      className="master-card-elevated rounded-lg p-1.5 hover:border-[#38BDF8]"
                    >
                      <Settings className="h-3.5 w-3.5 text-[#38BDF8]" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setStageMode((m) => (m === "split" ? "theater" : "split"))}
                    title="Expand Immersive Orb Stage"
                    className="master-card-elevated inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold"
                  >
                    {stageMode === "split" ? (
                      <>
                        <Maximize2 className="h-3 w-3" /> Stage
                      </>
                    ) : (
                      <>
                        <Minimize2 className="h-3 w-3" /> Compact
                      </>
                    )}
                  </button>
                </div>
              </div>

              {stageMode === "split" && (
                <div className="flex flex-col items-center gap-1.5 pt-1">
                  <TutorMotionOrb
                    state={orbState}
                    amplitude={orbAmplitude}
                    size={isCompactScreen ? 150 : 216}
                    dark={dark}
                    transparentStage={true}
                    onClick={() => {
                      if (isSpeaking || isSynthesizing) stopSpeaking(true);
                      else if (isListening) stopListening(true);
                      else void handleMicToggle();
                    }}
                  />
                  {liveHeardText && (
                    <p className="w-full text-center text-xs text-[#38BDF8] truncate px-2">
                      Heard: &ldquo;{liveHeardText}&rdquo;
                    </p>
                  )}
                </div>
              )}

              <div>
                <select
                  aria-label="Tutor Subject Focus"
                  value={subjectScopeId}
                  onChange={(e) => setSubjectScopeId(e.target.value)}
                  className="master-input w-full rounded-xl px-3 py-1.5 text-base sm:text-[11px]"
                >
                  <option value="general">All Subjects • Exact Auto-Detect</option>
                  {journeys.map((j) => (
                    <option key={j.id} value={j.id}>
                      Track: {j.subject}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Single Unified Voice Control Template */}
            <div className="master-card-elevated rounded-2xl p-3 space-y-2.5 border border-[#38BDF8]/20">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                    orbState === "speaking" || orbState === "completed"
                      ? "text-[#A3E635]"
                      : orbState === "listening"
                      ? "text-[#38BDF8]"
                      : orbState === "thinking"
                      ? "text-amber-300"
                      : ""
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-current" />
                  {orbStateBadgeText}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    title={autoSpeak ? "Auto-Voice ON (click to mute)" : "Auto-Voice Muted (click to unmute)"}
                    aria-label={autoSpeak ? "Mute auto voice" : "Enable auto voice"}
                    onClick={() => {
                      const next = !autoSpeak;
                      setAutoSpeak(next);
                      writeTutorPrefs({ autoSpeak: next });
                    }}
                    className={`rounded-lg p-1.5 text-[11px] transition ${
                      autoSpeak ? "text-[#A3E635] bg-[#A3E635]/12" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {autoSpeak ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    title={
                      hdAudio
                        ? "HD Studio Voice active (server synthesis) — click for Instant Voice (<50ms)"
                        : "Instant Voice active (<50ms) — click for HD Studio TTS"
                    }
                    onClick={() => setHdAudio((h) => !h)}
                    className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                      hdAudio
                        ? "bg-[#38BDF8]/15 text-[#38BDF8]"
                        : "bg-[#56E2C5]/10 text-[#56E2C5]"
                    }`}
                  >
                    {hdAudio ? "HD TTS" : "Instant"}
                  </button>
                  <button
                    type="button"
                    title={isMicMuted ? "Unmute Mic" : "Mute Mic"}
                    aria-label={isMicMuted ? "Unmute Mic" : "Mute Mic"}
                    onClick={() => setIsMicMuted((m) => !m)}
                    className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                      isMicMuted
                        ? "bg-amber-500/15 text-amber-300"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {isMicMuted ? "Mic Off" : "Mic"}
                  </button>
                  <button
                    type="button"
                    title="Toggle Continuous Duplex Conversation"
                    onClick={() => {
                      const next = !handsFree;
                      setHandsFree(next);
                      writeTutorPrefs({ handsFree: next });
                    }}
                    className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                      handsFree
                        ? "bg-[#A3E635]/15 text-[#A3E635]"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Duplex
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (isSpeaking || isSynthesizing) stopSpeaking(true);
                    else if (lastAssistantMsg) {
                      void speakText(lastAssistantMsg.content, lastAssistantMsg.id);
                    }
                  }}
                  disabled={!lastAssistantMsg}
                  className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    isSpeaking || isSynthesizing
                      ? "border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                      : "border-[#2563EB]/45 bg-[#2563EB]/20 text-[#38BDF8] hover:bg-[#2563EB]/30"
                  } disabled:opacity-50`}
                >
                  {isSpeaking || isSynthesizing ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" /> Stop
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5" /> Speak
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void handleMicToggle()}
                  disabled={isTranscribing}
                  className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    isListening
                      ? "border-[#38BDF8] bg-[#2563EB]/30 text-[#38BDF8]"
                      : "border-white/15 bg-white/5 hover:border-[#38BDF8]"
                  } disabled:opacity-50`}
                >
                  {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                  {isListening ? "Send" : isTranscribing ? "..." : "Ask by Voice"}
                </button>
              </div>
              {isListening && (
                <button
                  type="button"
                  onClick={() => stopListening(false)}
                  className="w-full rounded-lg border border-white/10 py-1 text-[10px] font-medium text-slate-300 hover:border-rose-400 hover:text-rose-300"
                >
                  Cancel Voice Capture (Esc)
                </button>
              )}
            </div>
          </div>

          {/* Merged Conversation Panel inside the exact same glass layer */}
          <div className="flex h-[calc(100dvh-19rem)] min-h-[380px] sm:h-[620px] min-w-0 flex-col lg:col-span-8">
            <div ref={chatScrollRef} className="flex-1 space-y-4 overflow-y-auto p-3.5 sm:p-6">
              {messages.map((m, mIdx) => {
                const isLatestAssistant =
                  m.role === "assistant" && mIdx === messages.length - 1;
                return (
                  <div
                    key={m.id}
                    className={`flex gap-2.5 sm:gap-3 ${
                      m.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {m.role === "assistant" && (
                      <div className="master-tutor-logo-glass hidden xs:flex sm:flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl p-1.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={dark ? "/ai-tutor-logo.png" : "/ai-tutor-logo-light.png"}
                          alt="MASTER AI Tutor"
                          className="h-full w-full object-contain"
                        />
                      </div>
                    )}
                    <div
                      className={`min-w-0 max-w-[92%] sm:max-w-[85%] break-words rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 ${
                        m.role === "user"
                          ? "master-user-bubble text-[13px] sm:text-xs leading-relaxed shadow-sm"
                          : "master-card-elevated"
                      }`}
                    >
                      {m.role === "user" ? (
                        <div>{m.content}</div>
                      ) : (
                        <>
                          {m.content ? (
                            <FormattedMessage content={m.content} dark={dark} />
                          ) : (
                            <div className="flex items-center gap-2 text-xs text-[#38BDF8]">
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              <span>Generating exact verified answer...</span>
                            </div>
                          )}
                          {m.verifiedExact && m.exactValue && (
                            <div className="mt-2.5 rounded-lg border border-[#56E2C5]/35 bg-[#56E2C5]/10 px-3 py-1.5 font-mono text-[11px] text-[#56E2C5] overflow-x-auto">
                              <span className="font-bold uppercase tracking-wider mr-1.5">
                                Exact Value Verified:
                              </span>
                              <span>{m.exactValue}</span>
                            </div>
                          )}
                        </>
                      )}

                      {m.role === "assistant" &&
                        isLatestAssistant &&
                        !sending &&
                        m.suggestedFollowUps &&
                        m.suggestedFollowUps.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-white/10 pt-2">
                            {m.suggestedFollowUps.map((chip) => (
                              <button
                                key={chip}
                                type="button"
                                onClick={() => void sendMessage(chip)}
                                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-medium hover:border-[#56E2C5]/60 hover:text-[#56E2C5] transition"
                              >
                                {chip}
                              </button>
                            ))}
                          </div>
                        )}

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                        <div className="flex flex-wrap items-center gap-2 opacity-75">
                          {m.provider && (
                            <span>
                              Engine:{" "}
                              {m.enginesUsed && m.enginesUsed.length >= 2
                                ? `Verified Consensus (${m.enginesUsed.join(" + ")})`
                                : m.provider === "gemini"
                                ? `Google Gemini (${m.model || "Live"})`
                                : m.provider === "groq"
                                ? `Groq AI (${m.model || "Fast LPU"})`
                                : m.provider === "chatgpt"
                                ? `ChatGPT • OpenAI (${m.model || "GPT-4o"})`
                                : m.verifiedExact
                                ? "Deterministic Exact Solver"
                                : "Offline Reference"}
                            </span>
                          )}
                          {typeof m.latencyMs === "number" && (
                            <span className="rounded border border-white/15 px-1.5 py-0.2 font-mono text-[9px] text-[#A3E635]">
                              {(m.latencyMs / 1000).toFixed(2)}s
                            </span>
                          )}
                        </div>
                        {m.keyMissing && onOpenSettings && (
                          <button
                            type="button"
                            onClick={onOpenSettings}
                            className="rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300 hover:bg-amber-500/20"
                          >
                            Configure Key in Settings
                          </button>
                        )}
                        {m.role === "assistant" && m.content && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(m.id, m.content)}
                              className="master-card-elevated inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium hover:border-[#38BDF8]"
                              title="Copy response"
                            >
                              {copiedId === m.id ? (
                                <>
                                  <Check className="h-2.5 w-2.5 text-[#A3E635]" /> Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-2.5 w-2.5" /> Copy
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if ((isSpeaking || isSynthesizing) && activeSpokenId === m.id) {
                                  stopSpeaking(true);
                                } else {
                                  void speakText(m.content, m.id);
                                }
                              }}
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                                (isSpeaking || isSynthesizing) && activeSpokenId === m.id
                                  ? "border-[#A3E635]/40 bg-[#A3E635]/15 text-[#A3E635]"
                                  : "master-card-elevated hover:border-[#38BDF8]"
                              }`}
                            >
                              {(isSpeaking || isSynthesizing) && activeSpokenId === m.id ? (
                                <>
                                  <Square className="h-2.5 w-2.5 fill-current" /> Stop
                                </>
                              ) : (
                                <>
                                  <Volume2 className="h-3 w-3" /> Listen
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    {m.role === "user" && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-700 text-white">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {errorBanner && (
              <div className="mx-3.5 sm:mx-4 mb-2 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorBanner}</span>
              </div>
            )}

            {attachedNotes && (
              <div className="mx-3.5 sm:mx-4 mb-2 flex items-center justify-between gap-2 rounded-lg border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3 py-1.5 text-xs text-[#38BDF8]">
                <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                  <Paperclip className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate font-medium">Notes: {attachedNotes.name}</span>
                  <span className="shrink-0 opacity-75">
                    ({Math.max(1, Math.round(attachedNotes.content.length / 100) / 10)} KB)
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setAttachedNotes(null)}
                  aria-label="Remove attached notes"
                  className="shrink-0 rounded p-0.5 hover:bg-white/10"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="flex items-end gap-2 border-t border-slate-800/40 p-3 sm:p-4"
            >
              <button
                type="button"
                onClick={() => void handleMicToggle()}
                disabled={isTranscribing}
                aria-label={isListening ? "Stop and send voice input" : "Ask by voice"}
                title={isListening ? "Click to finish & send voice" : "Speak your question or command"}
                className={`min-h-[42px] shrink-0 rounded-xl border px-3 py-2 text-xs transition ${
                  isListening
                    ? "border-sky-400 bg-sky-500/20 text-sky-300 animate-pulse"
                    : dark
                    ? "border-slate-700 bg-slate-950 text-slate-300 hover:border-sky-400"
                    : "border-slate-300 bg-white text-slate-700 hover:border-sky-500"
                } disabled:opacity-50`}
              >
                {isTranscribing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isListening ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>
              <input
                ref={notesInputRef}
                type="file"
                accept=".txt,.md,text/plain,text/markdown"
                className="hidden"
                aria-label="Upload study notes file"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  if (!/\.(txt|md)$/i.test(file.name)) {
                    setErrorBanner("Only .txt or .md notes files are supported.");
                    return;
                  }
                  if (file.size > 100_000) {
                    setErrorBanner("Notes file too large (max 100 KB).");
                    return;
                  }
                  try {
                    const text = (await file.text()).slice(0, 60_000).trim();
                    if (!text) {
                      setErrorBanner("Attached notes file is empty.");
                      return;
                    }
                    setErrorBanner(null);
                    setAttachedNotes({ name: file.name, content: text });
                  } catch {
                    setErrorBanner("Could not read the selected notes file.");
                  }
                }}
              />
              <button
                type="button"
                onClick={() => notesInputRef.current?.click()}
                aria-label="Attach notes (.txt or .md)"
                title="Attach .txt or .md study notes (max 100 KB)"
                className={`min-h-[42px] shrink-0 rounded-xl border px-3 py-2 text-xs transition ${
                  attachedNotes
                    ? "border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]"
                    : dark
                    ? "border-slate-700 bg-slate-950 text-slate-300 hover:border-sky-400"
                    : "border-slate-300 bg-white text-slate-700 hover:border-sky-500"
                }`}
              >
                <Paperclip className="h-4 w-4" />
              </button>
              <textarea
                ref={composerTextareaRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void sendMessage(input);
                  }
                }}
                placeholder={
                  isListening
                    ? "Listening... speak clearly"
                    : isTranscribing
                    ? "Transcribing voice..."
                    : `Ask ${
                        preferredProvider === "groq"
                          ? "Groq AI"
                          : preferredProvider === "chatgpt"
                          ? "ChatGPT"
                          : "MASTER AI"
                      } or speak... (Shift+Enter for new line)`
                }
                className="master-input min-h-[42px] max-h-[130px] min-w-0 flex-1 resize-none overflow-y-auto rounded-xl px-3 sm:px-4 py-2.5 text-base sm:text-xs leading-relaxed outline-none"
              />
              {sending ? (
                <button
                  type="button"
                  onClick={stopGeneration}
                  className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-300"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Stop
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="master-btn-primary inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden xs:inline sm:inline">Send</span>
                </button>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
