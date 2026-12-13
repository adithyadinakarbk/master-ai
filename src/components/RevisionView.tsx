"use client";

import React, { useEffect, useState } from "react";
import { Layers, Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import type { Flashcard, LearningJourney } from "@/lib/types";

export function RevisionView({
  journeys,
  dark,
}: {
  journeys: LearningJourney[];
  dark: boolean;
}) {
  const allCards: Array<Flashcard & { subject: string }> = journeys.flatMap((j) =>
    j.topics.flatMap((t) =>
      t.flashcards.map((fc) => ({ ...fc, subject: j.subject }))
    )
  );

  const [subjectFilter, setSubjectFilter] = useState("ALL");
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // 25-minute Pomodoro timer
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const filtered =
    subjectFilter === "ALL"
      ? allCards
      : allCards.filter((c) => c.subject === subjectFilter);
  const activeCard = filtered[cardIndex % Math.max(1, filtered.length)];

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const cardBg = dark
    ? "bg-slate-900/80 border-slate-800 text-slate-100"
    : "bg-white border-slate-200 text-slate-900 shadow-sm";
  const muted = dark ? "text-slate-400" : "text-slate-600";

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Spaced-Repetition Flashcard Deck */}
      <div className={`rounded-2xl border p-6 lg:col-span-8 space-y-5 ${cardBg}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <Layers className="h-4 w-4 text-indigo-400" />
              Active Recall Flashcards ({filtered.length})
            </h2>
            <p className={`text-xs ${muted}`}>
              Click the card to reveal the answer, then cycle through Math, Physics, Chemistry, and CS.
            </p>
          </div>
          <select
            value={subjectFilter}
            onChange={(e) => {
              setSubjectFilter(e.target.value);
              setCardIndex(0);
              setFlipped(false);
            }}
            aria-label="Filter flashcards by subject"
            className={`rounded-lg border px-3 py-1.5 text-xs ${
              dark ? "border-slate-700 bg-slate-950 text-white" : "border-slate-300 bg-white text-slate-900"
            }`}
          >
            <option value="ALL">All Subjects</option>
            {Array.from(new Set(allCards.map((c) => c.subject))).map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        {activeCard ? (
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className={`flex min-h-[220px] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
              flipped
                ? "border-emerald-500/50 bg-emerald-500/10"
                : "border-indigo-500/40 bg-indigo-500/5 hover:border-indigo-500"
            }`}
          >
            <span className="rounded-full bg-indigo-500/15 px-3 py-0.5 text-[11px] font-semibold text-indigo-400">
              {activeCard.subject} • {activeCard.tag} • {flipped ? "Answer" : "Prompt"}
            </span>
            <p className="mt-4 max-w-lg text-lg font-bold">
              {flipped ? activeCard.back : activeCard.front}
            </p>
            <span className={`mt-4 text-xs ${muted}`}>
              Click card to flip
            </span>
          </button>
        ) : (
          <div className={`py-12 text-center text-xs ${muted}`}>No flashcards available.</div>
        )}

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setCardIndex((i) => (i - 1 + filtered.length) % Math.max(1, filtered.length));
              setFlipped(false);
            }}
            className={`rounded-lg border px-4 py-2 text-xs font-semibold ${
              dark ? "border-slate-700 hover:bg-slate-800" : "border-slate-300 hover:bg-slate-100"
            }`}
          >
            ← Previous
          </button>
          <span className={`text-xs ${muted}`}>
            Card {(cardIndex % Math.max(1, filtered.length)) + 1} of {filtered.length}
          </span>
          <button
            type="button"
            onClick={() => {
              setCardIndex((i) => (i + 1) % Math.max(1, filtered.length));
              setFlipped(false);
            }}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Next Card →
          </button>
        </div>
      </div>

      {/* Pomodoro Focus Timer */}
      <div className={`rounded-2xl border p-6 lg:col-span-4 flex flex-col justify-between ${cardBg}`}>
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-400">
            <Sparkles className="h-3.5 w-3.5" />
            Deep Focus Session
          </span>
          <h2 className="mt-2 text-base font-bold">Pomodoro Study Timer</h2>
          <p className={`mt-1 text-xs ${muted}`}>
            25-minute focused study block followed by a 5-minute retention recall check.
          </p>
        </div>

        <div className="my-8 text-center">
          <div className="font-mono text-5xl font-bold tracking-tight">
            {mins}:{secs}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Pause" : "Start Focus"}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(25 * 60);
            }}
            aria-label="Reset timer"
            className={`rounded-xl border px-3 py-2.5 text-xs font-semibold ${
              dark ? "border-slate-700 hover:bg-slate-800" : "border-slate-300 hover:bg-slate-100"
            }`}
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
