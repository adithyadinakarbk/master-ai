"use client";

import React, { useEffect, useRef } from "react";

export type OrbMotionState =
  | "idle"
  | "listening"
  | "thinking"
  | "speaking"
  | "completed";

interface SpherePoint {
  bx: number;
  by: number;
  bz: number;
  phase: number;
  band: number;
}

function buildFibonacciSphere(count: number): SpherePoint[] {
  const pts: SpherePoint[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const bx = Math.cos(theta) * radius;
    const bz = Math.sin(theta) * radius;
    pts.push({
      bx,
      by: y,
      bz,
      phase: (i * 0.37) % (Math.PI * 2),
      band: (y + 1) * 0.5,
    });
  }
  return pts;
}

const SPHERE_POINTS = buildFibonacciSphere(760);

interface TutorMotionOrbProps {
  state: OrbMotionState;
  amplitude: number;
  size?: number;
  dark: boolean;
  label?: string;
  transparentStage?: boolean;
  onClick?: () => void;
}

/**
 * MASTER AI Motion Core — futuristic circular visualizer supporting all 5 real states:
 * Idle, Listening (expanding sound waves), Thinking (fast rotating geometric rings & orbiting nodes),
 * Speaking/Responding (reactive waveform + blue/lime highlights), and Completed (calm lime glow).
 */
export function TutorMotionOrb({
  state,
  amplitude,
  size = 216,
  dark,
  label,
  transparentStage = false,
  onClick,
}: TutorMotionOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<OrbMotionState>(state);
  const ampRef = useRef<number>(amplitude);
  const smoothAmpRef = useRef<number>(0.08);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    ampRef.current = amplitude;
  }, [amplitude]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let startTime = performance.now();

    const renderFrame = (now: number) => {
      const dpr =
        typeof window !== "undefined" ? Math.min(2, window.devicePixelRatio || 1) : 1;
      const targetPx = Math.round(size * dpr);
      if (canvas.width !== targetPx || canvas.height !== targetPx) {
        canvas.width = targetPx;
        canvas.height = targetPx;
      }

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const orbR = w * 0.32;

      const elapsed = prefersReduced ? 0.5 : (now - startTime) / 1000;
      const currentState = stateRef.current;

      const targetEnergy =
        currentState === "speaking"
          ? Math.max(0.32, ampRef.current)
          : currentState === "listening"
          ? Math.max(0.24, ampRef.current * 0.9)
          : currentState === "thinking"
          ? 0.28
          : currentState === "completed"
          ? 0.18
          : 0.06;

      smoothAmpRef.current += (targetEnergy - smoothAmpRef.current) * 0.16;
      const energy = smoothAmpRef.current;

      ctx.clearRect(0, 0, w, h);

      // Soft ambient aura in Electric Blue / Neon Blue / Lime Green
      const auraGrad = ctx.createRadialGradient(
        cx,
        cy,
        orbR * 0.72,
        cx,
        cy,
        orbR * 1.52
      );
      if (currentState === "completed") {
        auraGrad.addColorStop(0, "rgba(163, 230, 53, 0.28)");
        auraGrad.addColorStop(0.55, "rgba(56, 189, 248, 0.08)");
        auraGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else if (currentState === "listening") {
        auraGrad.addColorStop(0, "rgba(56, 189, 248, 0.32)");
        auraGrad.addColorStop(0.55, "rgba(37, 99, 235, 0.14)");
        auraGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else {
        auraGrad.addColorStop(0, `rgba(37, 99, 235, ${0.22 + energy * 0.24})`);
        auraGrad.addColorStop(
          0.5,
          currentState === "speaking"
            ? `rgba(163, 230, 53, ${0.09 + energy * 0.14})`
            : `rgba(56, 189, 248, ${0.1 + energy * 0.14})`
        );
        auraGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      }
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, orbR * 1.52, 0, Math.PI * 2);
      ctx.fill();

      // Core dark sapphire interior
      const coreGrad = ctx.createRadialGradient(
        cx - orbR * 0.22,
        cy - orbR * 0.22,
        orbR * 0.08,
        cx,
        cy,
        orbR
      );
      coreGrad.addColorStop(0, "#111827");
      coreGrad.addColorStop(0.75, "#080b12");
      coreGrad.addColorStop(1, "#05070c");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, orbR, 0, Math.PI * 2);
      ctx.fill();

      // Clip interior particle mesh cleanly
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, orbR * 0.96, 0, Math.PI * 2);
      ctx.clip();

      const rotSpeed =
        currentState === "thinking" ? 1.15 : currentState === "speaking" ? 0.68 : 0.36;
      const rotY = elapsed * rotSpeed;
      const rotX = Math.sin(elapsed * 0.45) * 0.3 + 0.15;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      for (let i = 0; i < SPHERE_POINTS.length; i++) {
        const p = SPHERE_POINTS[i];
        const ripple =
          Math.sin(p.by * 5.0 - elapsed * 2.8 + p.bx * 2.2) *
          Math.cos(p.bz * 3.6 + elapsed * 1.6);
        const breath = Math.sin(elapsed * 1.4 + p.phase) * 0.025;
        const radialScale = 0.9 + ripple * (0.04 + energy * 0.22) + breath;

        const lx = p.bx * radialScale;
        const ly = p.by * radialScale;
        const lz = p.bz * radialScale;

        const rx = lx * cosY - lz * sinY;
        const rz0 = lx * sinY + lz * cosY;
        const ry = ly * cosX - rz0 * sinX;
        const rz = ly * sinX + rz0 * cosX;

        const persp = 2.4 / (2.4 - rz);
        const sx = cx + rx * orbR * 0.87 * persp;
        const sy = cy + ry * orbR * 0.87 * persp;

        const depth = (rz + 1) * 0.5;
        const crest = Math.max(0, ripple * 0.65 + 0.35);
        const dotAlpha = Math.min(
          0.95,
          (0.18 + depth * 0.62) * (0.58 + crest * (0.35 + energy))
        );
        const dotSize = (0.75 + depth * 1.15 + crest * energy * 0.95) * dpr;

        if (currentState === "completed") {
          ctx.fillStyle =
            crest > 0.68
              ? `rgba(182, 245, 66, ${dotAlpha})`
              : `rgba(163, 230, 53, ${dotAlpha * 0.85})`;
        } else if (currentState === "speaking" && crest > 0.72) {
          ctx.fillStyle = `rgba(163, 230, 53, ${dotAlpha})`;
        } else if (currentState === "listening") {
          ctx.fillStyle =
            crest > 0.72
              ? `rgba(224, 242, 254, ${dotAlpha})`
              : `rgba(56, 189, 248, ${dotAlpha})`;
        } else if (crest > 0.74) {
          ctx.fillStyle = `rgba(186, 230, 253, ${dotAlpha})`;
        } else {
          ctx.fillStyle = `rgba(37, 99, 235, ${dotAlpha})`;
        }

        ctx.beginPath();
        ctx.arc(sx, sy, dotSize, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Primary glowing perimeter ring (Blue -> Neon Cyan -> Subtle Lime)
      const ringAngle = elapsed * (currentState === "thinking" ? 2.4 : 0.75);
      const x1 = cx + Math.cos(ringAngle) * orbR;
      const y1 = cy + Math.sin(ringAngle) * orbR;
      const x2 = cx - Math.cos(ringAngle) * orbR;
      const y2 = cy - Math.sin(ringAngle) * orbR;

      const rimGrad = ctx.createLinearGradient(x1, y1, x2, y2);
      if (currentState === "completed") {
        rimGrad.addColorStop(0, "#a3e635");
        rimGrad.addColorStop(0.5, "#b6f542");
        rimGrad.addColorStop(1, "#38bdf8");
      } else if (currentState === "speaking") {
        rimGrad.addColorStop(0, "#38bdf8");
        rimGrad.addColorStop(0.45, "#2563eb");
        rimGrad.addColorStop(1, "#a3e635");
      } else {
        rimGrad.addColorStop(0, "#38bdf8");
        rimGrad.addColorStop(0.5, "#2563eb");
        rimGrad.addColorStop(1, "#60a5fa");
      }

      ctx.save();
      ctx.lineWidth = (3.4 + energy * 3.2) * dpr;
      ctx.strokeStyle = rimGrad;
      ctx.shadowBlur = (12 + energy * 12) * dpr;
      ctx.shadowColor = currentState === "completed" ? "#a3e635" : "#2563eb";
      ctx.beginPath();
      ctx.arc(cx, cy, orbR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Concentric expanding sound waves during Listening or Speaking
      if (!prefersReduced && (currentState === "listening" || currentState === "speaking")) {
        for (let waveIdx = 0; waveIdx < 2; waveIdx += 1) {
          const phase = (elapsed * (currentState === "listening" ? 0.95 : 0.7) + waveIdx * 0.5) % 1;
          const waveR = orbR * (1.03 + phase * (0.28 + energy * 0.22));
          const waveAlpha = (1 - phase) * 0.45;
          ctx.save();
          ctx.lineWidth = 1.4 * dpr;
          ctx.strokeStyle =
            currentState === "speaking" && waveIdx === 1
              ? `rgba(163, 230, 53, ${waveAlpha})`
              : `rgba(56, 189, 248, ${waveAlpha})`;
          ctx.beginPath();
          ctx.arc(cx, cy, waveR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Rotating segmented outer orbital rings + orbiting particles (Thinking & Idle/Speaking)
      ctx.save();
      const outerR = orbR * 1.13;
      const orbitAngle = elapsed * (currentState === "thinking" ? 1.85 : 0.5);
      ctx.lineWidth = 1.3 * dpr;
      ctx.strokeStyle =
        currentState === "completed"
          ? "rgba(163, 230, 53, 0.45)"
          : "rgba(56, 189, 248, 0.34)";
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, orbitAngle, orbitAngle + Math.PI * 0.7);
      ctx.stroke();

      ctx.strokeStyle = "rgba(37, 99, 235, 0.4)";
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, orbitAngle + Math.PI, orbitAngle + Math.PI * 1.7);
      ctx.stroke();

      // Orbiting energy node(s)
      const nodeCount = currentState === "thinking" ? 3 : 2;
      for (let n = 0; n < nodeCount; n += 1) {
        const theta = orbitAngle * (n % 2 === 0 ? 1.15 : -0.85) + (n * Math.PI * 2) / nodeCount;
        const nx = cx + Math.cos(theta) * outerR;
        const ny = cy + Math.sin(theta) * outerR;
        ctx.fillStyle = n === 1 && (currentState === "speaking" || currentState === "completed")
          ? "#a3e635"
          : "#38bdf8";
        ctx.beginPath();
        ctx.arc(nx, ny, (currentState === "thinking" ? 2.7 : 2.1) * dpr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    startTime = performance.now();
    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [size]);

  const stageClasses = transparentStage
    ? "relative flex max-w-full flex-col items-center justify-center rounded-2xl overflow-hidden transition-all"
    : `relative flex w-full max-w-full flex-col items-center justify-center rounded-2xl border overflow-hidden transition-all ${
        dark
          ? "border-[#38bdf8]/20 bg-[#080B12]/70 backdrop-blur-md shadow-[0_0_32px_rgba(37,99,235,0.16)]"
          : "border-slate-300/70 bg-slate-950/90 shadow-lg"
      }`;

  return (
    <div className={stageClasses}>
      <button
        type="button"
        onClick={onClick}
        aria-label={label || "Toggle MASTER AI Voice Core"}
        className="group relative flex max-w-full items-center justify-center p-1.5 focus-visible:outline-2 focus-visible:outline-[#38BDF8] rounded-full"
        style={{ width: size, maxWidth: "100%", aspectRatio: "1 / 1" }}
      >
        <canvas
          ref={canvasRef}
          style={{ width: "100%", height: "100%", maxWidth: size, maxHeight: size }}
          className="block rounded-full transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>
    </div>
  );
}
