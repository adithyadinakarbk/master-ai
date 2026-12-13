"use client";

import React, { useState } from "react";

interface CyberneticPortraitStageProps {
  badgeTop?: string;
  badgeBottom?: string;
  coordinateLeft?: string;
  coordinateRight?: string;
  showCoreBar?: boolean;
  onActivateTutor?: () => void;
}

/**
 * Interactive Neon Cybernetic Face Motion Stage adapted directly from the
 * Neon_Cybernetic_Face template (animated holographic scan sweep, ambient
 * radial pulse, floating code snippets, telemetry coordinates, and mouse tilt).
 */
export function CyberneticPortraitStage({
  badgeTop = "3-AI Neural Core",
  badgeBottom = "Active • Mature Male Voice",
  coordinateLeft = "51.5072° N",
  coordinateRight = "00 / 24",
  showCoreBar = true,
  onActivateTutor,
}: CyberneticPortraitStageProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 45 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    setTilt({
      rx: (0.5 - py) * 6,
      ry: (px - 0.5) * 6,
      mx: Math.round(px * 100),
      my: Math.round(py * 100),
    });
  }

  function handleMouseLeave() {
    setTilt({ rx: 0, ry: 0, mx: 50, my: 45 });
  }

  return (
    <div
      className="flex flex-col gap-3 select-none cursor-pointer group"
      aria-label="Holographic cybernetic AI portrait and MASTER AI CORE template"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onActivateTutor?.()}
      role={onActivateTutor ? "button" : undefined}
      tabIndex={onActivateTutor ? 0 : undefined}
      onKeyDown={(e) => {
        if (onActivateTutor && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onActivateTutor();
        }
      }}
    >
      {/* Seamless Blended Cybernetic Portrait Stage (Zero Box Edges) */}
      <div className="portrait-wrap">
        {/* Subtle Architectural Backlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(ellipse 66% 70% at ${tilt.mx}% ${tilt.my}%, rgba(56, 189, 248, 0.08), rgba(86, 226, 197, 0.03) 42%, transparent 70%)`,
          }}
        />

        <div className="portrait-grid" />

        <div
          className="portrait-frame transition-transform duration-300 ease-out"
          style={{
            transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/code-portrait.png"
            alt="Luminous blue cybernetic AI portrait formed from code"
            className="portrait-breathe"
          />
          <div className="portrait-scan" />
          <div className="portrait-scan portrait-scan--delayed" />
        </div>

        {/* Floating Top-Left & Top-Right Code Snippets Clear of Portrait Face */}
        <div className="code code--top" aria-hidden="true">
          <span>01</span> const mastery = true;
          <br />
          <span>02</span> while (curious) &#123;
          <br />
          <span>03</span>&nbsp;&nbsp;masterEverything();
        </div>

        <div className="code code--side" aria-hidden="true">
          &lt;master-ai&gt;
          <br />
          &nbsp;&nbsp;learn × voice
          <br />
          &lt;/master-ai&gt;
        </div>
      </div>

      {/* Optional Standalone MASTER AI CORE Template Bar */}
      {showCoreBar && (
        <div className="master-card-elevated flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 border-l-2 border-l-[#56E2C5] px-4 py-3 transition-colors group-hover:border-[#56E2C5]/50">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full bg-[#56E2C5] shadow-[0_0_8px_rgba(86,226,197,0.8)] animate-pulse"
            />
            <div className="min-w-0">
              <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#56E2C5]">
                {badgeTop}
              </div>
              <div className="truncate text-xs sm:text-sm font-semibold">
                {badgeBottom}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.15em] text-[#89949E]">
            <span>{coordinateLeft}</span>
            <span className="h-3 w-px bg-white/15" aria-hidden="true" />
            <span className="text-[#A3E635]">{coordinateRight}</span>
          </div>
        </div>
      )}
    </div>
  );
}
