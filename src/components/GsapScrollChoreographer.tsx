"use client";

import React, { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let pluginRegistered = false;

/**
 * Coordinates GSAP + ScrollTrigger scroll reveals, staggered card grids,
 * subtle portrait parallax, and top scroll-progress bar across views.
 */
export function GsapScrollChoreographer({
  triggerKey,
}: {
  triggerKey: string;
}) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    if (!pluginRegistered) {
      gsap.registerPlugin(ScrollTrigger);
      pluginRegistered = true;
    }

    let ctx: gsap.Context | null = null;
    const rafId = window.requestAnimationFrame(() => {
      ctx = gsap.context(() => {
        const bar = document.getElementById("master-gsap-scroll-bar");
        if (bar) {
          gsap.set(bar, { scaleX: 0, transformOrigin: "0% 50%" });
          gsap.to(bar, {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: document.documentElement,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.15,
            },
          });
        }

        const heroEls = gsap.utils.toArray<HTMLElement>("[data-gsap='hero-stagger']");
        if (heroEls.length > 0) {
          gsap.fromTo(
            heroEls,
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.52,
              stagger: 0.06,
              ease: "power3.out",
              clearProps: "transform,opacity",
            }
          );
        }

        const parallaxEls = gsap.utils.toArray<HTMLElement>(
          "[data-gsap='parallax-portrait']"
        );
        for (const el of parallaxEls) {
          gsap.fromTo(
            el,
            { yPercent: -2 },
            {
              yPercent: 4,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }

        const revealEls = gsap.utils.toArray<HTMLElement>("[data-gsap='reveal']");
        for (const el of revealEls) {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.92) {
            gsap.fromTo(
              el,
              { y: 18, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.48,
                ease: "power2.out",
                clearProps: "transform,opacity",
              }
            );
          } else {
            gsap.fromTo(
              el,
              { y: 24, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.55,
                ease: "power3.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: el,
                  start: "top 92%",
                  once: true,
                },
              }
            );
          }
        }

        const grids = gsap.utils.toArray<HTMLElement>("[data-gsap='stagger-grid']");
        for (const grid of grids) {
          const items = grid.querySelectorAll<HTMLElement>("[data-gsap='stagger-item']");
          if (items.length === 0) continue;
          gsap.fromTo(
            items,
            { y: 16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.45,
              stagger: 0.045,
              ease: "power2.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: grid,
                start: "top 92%",
                once: true,
              },
            }
          );
        }

        ScrollTrigger.refresh();
      });
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx?.revert();
    };
  }, [triggerKey]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent"
    >
      <div
        id="master-gsap-scroll-bar"
        className="h-full w-full origin-left bg-gradient-to-r from-[#56E2C5] via-[#38BDF8] to-[#A3E635] shadow-[0_0_8px_rgba(86,226,197,0.75)]"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
