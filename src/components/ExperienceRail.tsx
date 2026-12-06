"use client";

import React, { useEffect, useRef } from "react";
import { useMotion } from "./MotionProvider";

export default function ExperienceRail() {
  const { capabilities } = useMotion();
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!capabilities.enableScrub || capabilities.tier !== "full") return;
    const progress = progressRef.current;
    const container = progress?.parentElement?.parentElement;
    if (!progress || !container) return;

    let ctx: { revert: () => void } | null = null;
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      try {
        const [gsapMod, stMod] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (cancelled) return;
        const gsap = gsapMod.gsap || gsapMod.default;
        const ScrollTrigger = stMod.ScrollTrigger || stMod.default;
        gsap.registerPlugin(ScrollTrigger);

        ctx = gsap.context(() => {
          gsap.fromTo(
            progress,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: container,
                start: "top 75%",
                end: "bottom 75%",
                scrub: true,
                onToggle: (self: { isActive: boolean }) => {
                  progress.style.willChange = self.isActive ? "transform" : "auto";
                },
              },
            }
          );
        }, container);
      } catch {
        // leave static progress visible
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      ctx?.revert();
      progress.style.willChange = "auto";
    };
  }, [capabilities.enableScrub, capabilities.tier]);

  return (
    <div
      aria-hidden="true"
      className="absolute start-3 md:start-5 top-3 bottom-3 w-px bg-[rgba(18,19,22,0.12)]"
    >
      <div
        ref={progressRef}
        className="w-full h-full bg-[#D94126] origin-top"
      />
    </div>
  );
}
