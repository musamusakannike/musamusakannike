"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import { useMotion } from "./MotionProvider";
import Magnetic from "./Magnetic";
import Reveal from "./Reveal";

type AboutProps = {
  lang: Locale;
  dict: Dictionary["about"];
  copyLabel?: string;
  copiedLabel?: string;
};

export default function About({
  lang,
  dict,
  copyLabel = "Copy",
  copiedLabel = "Copied",
}: AboutProps) {
  const isRtl = lang === "ar";
  const { capabilities } = useMotion();
  const manifestoRef = useRef<HTMLDivElement>(null);
  const skillsRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const eyebrowLabel = dict.tag.replace(/^\/\/\s*/, "");

  // Split into whitespace-preserving word tokens ONLY (safe for Arabic cursive joining)
  const manifestoHeadingTokens = useMemo(
    () => dict.heading.split(/(\s+)/),
    [dict.heading]
  );
  const manifestoBioTokens = useMemo(
    () => dict.bio1.split(/(\s+)/),
    [dict.bio1]
  );

  // Scroll-scrubbed manifesto word illumination on desktop "full" tier
  useEffect(() => {
    if (!capabilities.enableScrub || capabilities.tier !== "full") return;
    const container = manifestoRef.current;
    if (!container) return;

    const words = container.querySelectorAll<HTMLElement>("[data-scrub-word]");
    if (!words.length) return;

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
            words,
            { opacity: 0.28 },
            {
              opacity: 1,
              stagger: 0.03,
              ease: "none",
              scrollTrigger: {
                trigger: container,
                start: "top 82%",
                end: "bottom 52%",
                scrub: 0.4,
              },
            }
          );
        }, manifestoRef);
      } catch {
        // leave fully visible
      }
    }, 160);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      ctx?.revert();
    };
  }, [capabilities.enableScrub, capabilities.tier, dict.heading, dict.bio1]);

  // Skill bar compositor-only scaleX trigger without synchronous layout reads
  useEffect(() => {
    const el = skillsRef.current;
    if (!el || capabilities.prefersReducedMotion) return;

    const bars = Array.from(el.querySelectorAll<HTMLElement>("[data-skill-bar]"));
    if (!bars.length) return;

    let initialized = false;
    let raf1 = 0;
    let raf2 = 0;

    const restoreBars = () => {
      for (const bar of bars) {
        bar.style.transition = "";
        bar.style.transform = `scaleX(${bar.dataset.targetScale || "1"})`;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!initialized) {
            initialized = true;
            if (!entry.isIntersecting && entry.boundingClientRect.top > window.innerHeight) {
              for (const bar of bars) {
                bar.style.transition = "none";
                bar.style.transform = "scaleX(0)";
              }
            } else {
              observer.unobserve(el);
            }
            return;
          }

          if (entry.isIntersecting) {
            raf1 = window.requestAnimationFrame(() => {
              raf2 = window.requestAnimationFrame(restoreBars);
            });
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      restoreBars();
    };
  }, [capabilities.prefersReducedMotion]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("musamusakannike@gmail.com");
    } catch {
      // ignore
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="about"
      className="w-full bg-[#FFFFFF] py-20 lg:py-28 px-5 sm:px-8 lg:px-12 border-b border-[rgba(18,19,22,0.12)]"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex items-center justify-between border-b border-[rgba(18,19,22,0.12)] pb-4 mb-12 lg:mb-16">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#54565B] font-display">
            01 / {eyebrowLabel}
          </span>
          <span className="text-xs font-medium text-[#686B72] hidden sm:inline">
            {isRtl ? "نبذة وخبرة" : "Profile & Craft"}
          </span>
        </div>

        {/* Scroll-Scrubbed Manifesto Statement (tokenized on desktop full tier only) */}
        <div
          ref={manifestoRef}
          data-cv-light="manifesto"
          className="mb-16 lg:mb-20 max-w-5xl"
        >
          <h2 className="text-[clamp(1.85rem,3.8vw,3.35rem)] font-bold leading-[1.15] tracking-[-0.02em] text-[#121316] font-display whitespace-pre-line mb-6">
            {capabilities.enableScrub && capabilities.tier === "full"
              ? manifestoHeadingTokens.map((token, idx) =>
                  /\s+/.test(token) ? (
                    <React.Fragment key={idx}>{token}</React.Fragment>
                  ) : (
                    <span key={idx} data-scrub-word className="inline">
                      {token}
                    </span>
                  )
                )
              : dict.heading}
          </h2>
          <p className="text-[clamp(1.1rem,1.8vw,1.5rem)] leading-[1.6] font-medium text-[#121316]/90">
            {capabilities.enableScrub && capabilities.tier === "full"
              ? manifestoBioTokens.map((token, idx) =>
                  /\s+/.test(token) ? (
                    <React.Fragment key={idx}>{token}</React.Fragment>
                  ) : (
                    <span key={idx} data-scrub-word className="inline">
                      {token}
                    </span>
                  )
                )
              : dict.bio1}
          </p>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Start Column: Bio 2 + ScaleX Skill Bars + CV Download */}
          <div data-cv-light="skills" className="lg:col-span-6 flex flex-col">
            <Reveal>
              <p className="text-[#54565B] text-[clamp(0.975rem,1.1vw,1.0625rem)] leading-[1.75] mb-10">
                {dict.bio2}
              </p>
            </Reveal>

            <div ref={skillsRef} className="flex flex-col gap-5">
              {dict.skills.map((skill, idx) => (
                <div key={skill.label} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-[#121316]">
                      {skill.label}
                    </span>
                    <span className="font-semibold text-[#C2351C] tabular-nums">
                      {skill.percent}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#EFECE6] overflow-hidden">
                    <div
                      data-skill-bar
                      data-target-scale={String(skill.percent / 100)}
                      className="h-full w-full rounded-full bg-[#D94126] origin-left rtl:origin-right transition-transform duration-700"
                      style={{
                        transform: `scaleX(${skill.percent / 100})`,
                        transitionTimingFunction:
                          "cubic-bezier(0.22, 1, 0.36, 1)",
                        transitionDelay: `${idx * 55}ms`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10">
              <Magnetic>
                <a
                  href="/musa-musa-kannike-fullstack-cv.pdf"
                  download
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#111214] hover:bg-[#D94126] text-[#F5F4F0] font-semibold uppercase text-xs sm:text-sm px-7 py-3.5 transition-colors duration-200 font-display"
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
                  <span>{dict.downloadCv}</span>
                </a>
              </Magnetic>
            </div>
          </div>

          {/* End Column: Numbered Metric Cards + Quick Contact */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {dict.statCards.map((item, i) => (
              <Reveal
                key={item.label}
                delay={i * 70}
                className="flex flex-col justify-between gap-6 rounded-2xl bg-[#F8F7F4] border border-[rgba(18,19,22,0.1)] p-6 hover:border-[rgba(18,19,22,0.24)] transition-colors duration-300"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#686B72] tabular-nums font-display">
                    0{i + 1}
                  </span>
                  <span
                    className="h-2 w-2 rounded-full bg-[#D94126]/70"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <span className="block text-[2.5rem] font-bold leading-none text-[#121316] tabular-nums font-display mb-2">
                    {item.value}
                  </span>
                  <span className="text-xs font-medium text-[#54565B] leading-snug block">
                    {item.label}
                  </span>
                </div>
              </Reveal>
            ))}

            {/* Quick Contact Card */}
            <Reveal
              delay={220}
              className="sm:col-span-2 rounded-2xl bg-[#111214] text-[#F5F4F0] p-6 border border-white/10"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-[#FF6B4A] font-semibold text-xs uppercase tracking-widest font-display">
                  {dict.quickContact}
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="rounded-full border border-white/15 bg-white/5 hover:bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#F5F4F0] transition-colors"
                >
                  {copied ? copiedLabel : copyLabel}
                </button>
              </div>
              <div className="flex flex-col gap-2.5">
                {[
                  {
                    label: dict.contacts.email,
                    value: "musamusakannike@gmail.com",
                    href: "mailto:musamusakannike@gmail.com",
                  },
                  {
                    label: dict.contacts.github,
                    value: "github.com/musamusakannike",
                    href: "https://github.com/musamusakannike",
                  },
                  {
                    label: dict.contacts.linkedin,
                    value: "linkedin.com/in/musa-musa-kannike-02604b418",
                    href: "https://www.linkedin.com/in/musa-musa-kannike-02604b418/",
                  },
                ].map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.href.startsWith("mailto:") ? undefined : "_blank"}
                    rel={
                      item.href.startsWith("mailto:")
                        ? undefined
                        : "noopener noreferrer"
                    }
                    className="flex items-center justify-between gap-3 py-1 text-sm text-[#A8AAB0] hover:text-[#F5F4F0] transition-colors border-b border-white/5 last:border-none"
                  >
                    <span className="text-[#FF6B4A] font-semibold shrink-0">
                      {item.label}
                    </span>
                    <span className="truncate font-mono text-xs" dir="ltr">
                      {item.value}
                    </span>
                  </a>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
