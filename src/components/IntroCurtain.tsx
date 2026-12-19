"use client";

import React, { useEffect, useRef, useState } from "react";
import type { Locale } from "@/app/[lang]/dictionaries";

/** Desktop-only, once per session: counter + wordmark, then the curtain lifts. */
export default function IntroCurtain({ lang, enabled }: { lang: Locale; enabled: boolean }) {
  const [phase, setPhase] = useState<"idle" | "lifting" | "done">("idle");
  const countRef = useRef<HTMLParagraphElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const skipped = document.documentElement.classList.contains("intro-skip");
    if (window.innerWidth < 1024 || reduced || skipped || !enabled) {
      // Unmount overlay completely when intro is skipped/disabled
      const id = window.requestAnimationFrame(() => setPhase("done"));
      return () => window.cancelAnimationFrame(id);
    }

    try {
      sessionStorage.setItem("codiac_intro_seen", "1");
    } catch {
      /* ignore */
    }

    const t0 = performance.now();
    const dur = 620;
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      if (countRef.current) {
        countRef.current.textContent = String(Math.round(eased * 100));
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${eased.toFixed(4)})`;
      }
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const lift = window.setTimeout(() => setPhase("lifting"), 700);
    const done = window.setTimeout(() => setPhase("done"), 1350);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(lift);
      window.clearTimeout(done);
    };
  }, [enabled]);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      className="intro-curtain fixed inset-0 z-[120] flex-col justify-between bg-[#121212] p-8 text-[#f6f6f3] pointer-events-none select-none will-change-transform"
      style={{
        transform: phase === "lifting" ? "translate3d(0,-105%,0)" : "translate3d(0,0,0)",
        transition: "transform 620ms cubic-bezier(0.625,0.05,0,1)",
        borderRadius: phase === "lifting" ? "0 0 50% 50% / 0 0 8% 8%" : "0",
      }}
    >
      <div className="mono-label flex items-center justify-between text-[#f6f6f3]/60">
        <span>{lang === "ar" ? "موسى كانيكي" : "musa kannike"}</span>
        <span>{lang === "ar" ? "فل ستاك" : "Fullstack"}</span>
      </div>
      <div className="flex items-end justify-between">
        <p className="font-display text-[clamp(4rem,12vw,11rem)] font-semibold leading-[0.85] tracking-[-0.06em]">
          {lang === "ar" ? "كانيكي" : "kannike"}
          <span className="text-[var(--brand)]">.</span>
        </p>
        <p
          ref={countRef}
          dir="ltr"
          className="font-display text-[clamp(3rem,9vw,8rem)] font-semibold leading-[0.85] tabular-nums tracking-[-0.05em] text-[var(--brand)]"
        >
          0
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
        <div
          ref={barRef}
          className="h-full w-full origin-left bg-[var(--brand)] rtl:origin-right"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </div>
  );
}
