"use client";

import React, { useEffect, useRef, useState } from "react";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import Magnetic from "./Magnetic";
import Reveal from "./Reveal";

const EMAIL = "musamusakannike@gmail.com";

const socials = [
  {
    label: "GitHub",
    href: "https://github.com/musamusakannike",
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
      </svg>
    ),
  },
  {
    label: "X / Twitter",
    href: "https://x.com/musa_codes",
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/musa-musa-kannike-02604b418/",
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
];

type CTAProps = {
  lang: Locale;
  dict: Dictionary["cta"];
};

export default function CTA({ dict }: CTAProps) {
  const [copied, setCopied] = useState(false);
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

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      // ignore
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="contact"
      className="relative w-full bg-[#111214] text-[#F5F4F0] rounded-t-[2rem] lg:rounded-t-[3rem] overflow-hidden pt-20 pb-16 lg:pt-28 lg:pb-20 px-5 sm:px-8 lg:px-12"
    >
      {/* Subtle Pure-CSS Ambient Glow (Zero image payload) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 inset-x-0 mx-auto h-80 max-w-2xl rounded-full opacity-25"
        style={{
          background:
            "radial-gradient(closest-side, rgba(255, 107, 74, 0.35), transparent)",
        }}
      />

      <div className="relative max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-end">
          {/* Primary Headline + CTAs */}
          <div className="lg:col-span-7 flex flex-col items-start gap-6">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6B4A] font-display">
              <span
                className="h-2 w-2 rounded-full bg-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <span>{dict.availableNow}</span>
            </div>

            <Reveal>
              <h2 className="text-[clamp(2.25rem,5.2vw,4.5rem)] font-bold leading-[1.06] tracking-[-0.025em] text-[#F5F4F0] font-display">
                {dict.heading}
              </h2>
            </Reveal>

            <p className="text-[#A8AAB0] text-[clamp(0.975rem,1.2vw,1.125rem)] leading-[1.7] max-w-xl">
              {dict.description}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Magnetic>
                <a
                  href={`mailto:${EMAIL}`}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#FF6B4A] hover:bg-white text-[#111214] font-bold uppercase text-xs sm:text-sm px-7 py-4 transition-colors duration-200 font-display"
                >
                  <svg
                    className="w-4 h-4 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  <span>{dict.sendEmail}</span>
                </a>
              </Magnetic>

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
                  <span dir="ltr">{copied ? dict.copiedEmail : EMAIL}</span>
                </button>
              </Magnetic>
            </div>
          </div>

          {/* Right Column: Live Timezone Overlap + Socials */}
          <div ref={clockRef} className="lg:col-span-5 flex flex-col gap-5">
            <div className="rounded-3xl border border-white/12 bg-[#1B1D20] p-6">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A8AAB0] mb-4 font-display">
                {dict.timezoneTitle}
              </span>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <span className="block text-xs text-[#A8AAB0] mb-1">
                    {dict.lagosLabel}
                  </span>
                  <span
                    className="text-2xl font-bold text-[#F5F4F0] tabular-nums font-display"
                    dir="ltr"
                  >
                    {times.lagos}
                  </span>
                </div>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <span className="block text-xs text-[#A8AAB0] mb-1">
                    {dict.riyadhLabel}
                  </span>
                  <span
                    className="text-2xl font-bold text-[#F5F4F0] tabular-nums font-display"
                    dir="ltr"
                  >
                    {times.riyadh}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="h-11 w-11 rounded-full border border-white/15 bg-white/[0.04] text-[#F5F4F0] hover:border-[#FF6B4A] hover:text-[#FF6B4A] flex items-center justify-center transition-colors duration-200"
                >
                  {s.icon}
                </a>
              ))}

              <a
                href="/musa-musa-kannike-fullstack-cv.pdf"
                download
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] text-[#F5F4F0] hover:border-[#FF6B4A] hover:text-[#FF6B4A] px-5 h-11 text-xs font-semibold uppercase tracking-wider transition-colors duration-200 font-display ms-auto"
              >
                <svg
                  className="w-4 h-4 shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                <span>{dict.cv}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
