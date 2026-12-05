"use client";

import React, { useEffect, useState } from "react";
import type { Locale } from "@/app/[lang]/dictionaries";

export default function IntroCurtain({
  lang,
  enabled,
}: {
  lang: Locale;
  enabled: boolean;
}) {
  const [phase, setPhase] = useState<"idle" | "lifting" | "done">("idle");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isMobile = window.innerWidth < 1024;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const skipped = document.documentElement.classList.contains("intro-skip");

    if (isMobile || reduced || skipped || !enabled) {
      const skipTimer = window.setTimeout(() => {
        setPhase("done");
      }, 0);
      return () => window.clearTimeout(skipTimer);
    }

    try {
      sessionStorage.setItem("codiac_intro_seen", "1");
    } catch {
      // ignore storage errors
    }

    const liftTimer = window.setTimeout(() => {
      setPhase("lifting");
    }, 160);

    const doneTimer = window.setTimeout(() => {
      setPhase("done");
    }, 920);

    return () => {
      window.clearTimeout(liftTimer);
      window.clearTimeout(doneTimer);
    };
  }, [enabled]);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      className="intro-curtain fixed inset-0 z-[120] bg-[#111214] text-[#F5F4F0] items-center justify-center pointer-events-none select-none will-change-transform"
      style={{
        transform:
          phase === "lifting"
            ? "translate3d(0, -105%, 0)"
            : "translate3d(0, 0, 0)",
        transition: "transform 720ms cubic-bezier(0.625, 0.05, 0, 1)",
      }}
    >
      <div className="flex items-center gap-3.5 px-6">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F5F4F0]/25 bg-[#FF6B4A] text-xs font-bold text-[#111214] font-display">
          MK
        </span>
        <span className="text-sm font-semibold uppercase tracking-[0.22em] text-[#F5F4F0]/90 font-display">
          {lang === "ar" ? "كودياك" : "CODIAC"}
        </span>
      </div>
    </div>
  );
}
