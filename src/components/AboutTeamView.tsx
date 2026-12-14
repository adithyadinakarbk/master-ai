"use client";

import React from "react";
import {
  Award,
  BookOpen,
  Cpu,
  GraduationCap,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { TEAM_MEMBERS, WEBSITE_BRIEFING } from "@/lib/teamData";

export function AboutTeamView({
  totalCoursesCount,
  onOpenLibrary,
  onOpenTutor,
}: {
  totalCoursesCount: number;
  onOpenLibrary: () => void;
  onOpenTutor: () => void;
}) {
  return (
    <div className="space-y-6">
      {/* Website Briefing & Left-Corner Blended Glass Logo Hero */}
      <section data-gsap="reveal" className="master-card relative overflow-hidden rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="master-logo-glass inline-flex items-center rounded-2xl px-4 py-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/master-ai-logo.png"
              alt="MASTER AI Official Logo"
              className="h-6 sm:h-7 w-auto object-contain"
            />
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/30 bg-[#2563EB]/12 px-3 py-1 text-[11px] font-semibold text-[#38BDF8]">
            <Sparkles className="h-3.5 w-3.5" />
            Platform Briefing &amp; Engineering Architecture
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-4 max-w-3xl">
            <h1 className="text-xl sm:text-2xl font-bold leading-snug">
              {WEBSITE_BRIEFING.headline}
            </h1>

            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {WEBSITE_BRIEFING.overview}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenLibrary}
                className="master-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
              >
                <GraduationCap className="h-4 w-4" />
                Explore UG, PG &amp; Ph.D Courses ({totalCoursesCount}+)
              </button>
              <button
                type="button"
                onClick={onOpenTutor}
                className="master-card-elevated inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold hover:border-[#38BDF8]"
              >
                <Sparkles className="h-4 w-4 text-[#38BDF8]" />
                Launch Personal AI Tutor
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0 lg:w-72">
            <div className="master-card-elevated rounded-xl p-4">
              <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                Academic Depth
              </div>
              <div className="mt-1 font-display text-lg font-bold text-[#38BDF8]">
                6th → Ph.D
              </div>
              <div className="mt-0.5 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                School, UG, PG &amp; Doctoral
              </div>
            </div>
            <div className="master-card-elevated rounded-xl p-4">
              <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                Course Catalog
              </div>
              <div className="mt-1 font-display text-lg font-bold text-[#A3E635]">
                {totalCoursesCount}+
              </div>
              <div className="mt-0.5 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                Structured Tracks
              </div>
            </div>
            <div className="master-card-elevated rounded-xl p-4">
              <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                AI Engines
              </div>
              <div className="mt-1 font-display text-sm font-bold text-[#38BDF8]">
                Gemini + GPT
              </div>
              <div className="mt-0.5 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                Dual-engine routing
              </div>
            </div>
            <div className="master-card-elevated rounded-xl p-4">
              <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                Security
              </div>
              <div className="mt-1 font-display text-sm font-bold text-[#A3E635]">
                WAF Active
              </div>
              <div className="mt-0.5 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                Hardened API Shield
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Platform Pillars */}
      <section className="grid gap-4 md:grid-cols-2">
        {WEBSITE_BRIEFING.pillars.map((pillar, idx) => {
          const icons = [Award, Cpu, BookOpen, ShieldCheck];
          const Icon = icons[idx % icons.length];
          return (
            <div
              key={pillar.title}
              className="master-card master-card-interactive rounded-2xl p-5 space-y-2"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB]/15 text-[#38BDF8]">
                  <Icon className="h-4 w-4" />
                </div>
                <h2 className="text-sm font-bold">{pillar.title}</h2>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {pillar.detail}
              </p>
            </div>
          );
        })}
      </section>

      {/* Founding Team Section */}
      <section className="master-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Users className="h-5 w-5 text-[#38BDF8]" />
              Meet the MASTER AI Team
            </h2>
            <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
              The builders and researchers engineering the MASTER AI learning operating system.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3 py-1 text-[11px] font-semibold text-[#A3E635]">
            <Layers className="h-3.5 w-3.5" />4 Core Team Members
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {TEAM_MEMBERS.map((member) => (
            <article
              key={member.id}
              className="master-card-elevated master-card-interactive rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-extrabold text-slate-950 shadow-md"
                  style={{
                    background: `linear-gradient(135deg, ${member.accent}, #2563EB)`,
                    color: "#080B12",
                  }}
                >
                  {member.initials}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold">{member.name}</h3>
                  <div className="text-xs font-semibold text-[#38BDF8]">
                    {member.role}
                  </div>
                  <div
                    className="mt-1 font-mono text-[10px]"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {member.focus}
                  </div>
                </div>
              </div>
              <p
                className="text-xs leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                {member.briefing}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
