"use client";

import React, { useEffect, useState } from "react";
import type { Locale } from "@/app/[lang]/dictionaries";

/** Desktop-only, once per session: counter + wordmark, then the curtain lifts. */
export default function IntroCurtain({ lang, enabled }: { lang: Locale; enabled: boolean }) {
  const [phase, setPhase] = useState<"idle" | "lifting" | "done">("idle");
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const skipped = document.documentElement.classList.contains("intro-skip");
    if (window.innerWidth < 1024 || reduced || skipped || !enabled) return;

    try {
      sessionStorage.setItem("codiac_intro_seen", "1");
    } catch {
      /* ignore */
    }

    const t0 = performance.now();
    const dur = 1000;
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      setCount(Math.round((1 - Math.pow(1 - k, 3)) * 100));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const lift = window.setTimeout(() => setPhase("lifting"), dur + 120);
    const done = window.setTimeout(() => setPhase("done"), dur + 120 + 900);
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
        transition: "transform 850ms cubic-bezier(0.625,0.05,0,1)",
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
        <p dir="ltr" className="font-display text-[clamp(3rem,9vw,8rem)] font-semibold leading-[0.85] tabular-nums tracking-[-0.05em] text-[var(--brand)]">
          {count}
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
        <div className="h-full bg-[var(--brand)]" style={{ width: `${count}%` }} />
      </div>
    </div>
  );
}
