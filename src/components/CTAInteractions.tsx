"use client";

import React, { useEffect, useRef, useState } from "react";
import Magnetic from "./Magnetic";

export function CTACopyEmailButton({
  email,
  copiedLabel,
}: {
  email: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // ignore fallback
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Magnetic>
      <button
        type="button"
        onClick={handleCopyEmail}
        className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-[#F5F4F0] font-semibold text-xs sm:text-sm px-6 py-4 transition-colors duration-200 font-display"
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            copied ? "bg-emerald-400" : "bg-[#FF6B4A]"
          }`}
        />
        <span dir="ltr">{copied ? copiedLabel : email}</span>
      </button>
    </Magnetic>
  );
}

export function CTATimezoneCard({
  timezoneTitle,
  lagosLabel,
  riyadhLabel,
}: {
  timezoneTitle: string;
  lagosLabel: string;
  riyadhLabel: string;
}) {
  const [times, setTimes] = useState<{ lagos: string; riyadh: string }>({
    lagos: "--:--",
    riyadh: "--:--",
  });
  const clockRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = clockRef.current;
    if (!el) return;

    const updateTimes = () => {
      try {
        const now = new Date();
        const fmt = (tz: string) =>
          new Intl.DateTimeFormat("en-GB", {
            timeZone: tz,
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          }).format(now);
        setTimes({
          lagos: fmt("Africa/Lagos"),
          riyadh: fmt("Asia/Riyadh"),
        });
      } catch {
        // fallback if Intl timezone unavailable
      }
    };

    let intervalId: number | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        const isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) {
          updateTimes();
          if (intervalId === null) {
            intervalId = window.setInterval(updateTimes, 30_000);
          }
        } else if (intervalId !== null) {
          window.clearInterval(intervalId);
          intervalId = null;
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, []);

  return (
    <div ref={clockRef} className="rounded-3xl border border-white/12 bg-[#1B1D20] p-6">
      <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A8AAB0] mb-4 font-display">
        {timezoneTitle}
      </span>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
          <span className="block text-xs text-[#A8AAB0] mb-1">{lagosLabel}</span>
          <span
            className="text-2xl font-bold text-[#F5F4F0] tabular-nums font-display"
            dir="ltr"
          >
            {times.lagos}
          </span>
        </div>
        <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
          <span className="block text-xs text-[#A8AAB0] mb-1">{riyadhLabel}</span>
          <span
            className="text-2xl font-bold text-[#F5F4F0] tabular-nums font-display"
            dir="ltr"
          >
            {times.riyadh}
          </span>
        </div>
      </div>
    </div>
  );
}
