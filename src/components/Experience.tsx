"use client";

import React, { useEffect, useRef } from "react";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import { useMotion } from "./MotionProvider";
import Reveal from "./Reveal";

type ExperienceProps = {
  lang: Locale;
  dict: Dictionary["experience"];
};

export default function Experience({ lang, dict }: ExperienceProps) {
  const isRtl = lang === "ar";
  const { capabilities } = useMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const eyebrowLabel = dict.tag.replace(/^\/\/\s*/, "");

  useEffect(() => {
    if (!capabilities.enableScrub || capabilities.tier !== "full") return;
    const container = containerRef.current;
    const progress = progressRef.current;
    if (!container || !progress) return;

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
              },
            }
          );
        }, containerRef);
      } catch {
        // leave static progress visible
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      ctx?.revert();
    };
  }, [capabilities.enableScrub, capabilities.tier]);

  return (
    <section
      id="experience"
      className="w-full bg-[#F8F7F4] py-20 lg:py-28 px-5 sm:px-8 lg:px-12 border-b border-[rgba(18,19,22,0.12)]"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex items-center justify-between border-b border-[rgba(18,19,22,0.12)] pb-4 mb-10 lg:mb-14">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#54565B] font-display">
            04 / {eyebrowLabel}
          </span>
          <span className="text-xs font-medium text-[#686B72] hidden sm:inline">
            {isRtl ? "السجل المهني" : "Career Ledger"}
          </span>
        </div>

        <Reveal>
          <h2 className="text-[clamp(1.85rem,3.8vw,3.35rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#121316] font-display mb-12 lg:mb-16">
            {dict.heading}
          </h2>
        </Reveal>

        <div ref={containerRef} className="relative">
          {/* Vertical Timeline Rail (logical start alignment for LTR/RTL) */}
          <div
            aria-hidden="true"
            className="absolute start-3 md:start-5 top-3 bottom-3 w-px bg-[rgba(18,19,22,0.12)]"
          >
            <div
              ref={progressRef}
              className="w-full h-full bg-[#D94126] origin-top will-change-transform"
            />
          </div>

          <div className="flex flex-col gap-6 sm:gap-8">
            {dict.items.map((exp, index) => {
              const isCurrent = exp.type === "Current";
              return (
                <Reveal
                  key={`${exp.company}-${index}`}
                  delay={index * 60}
                  className="relative ps-9 md:ps-14"
                >
                  {/* Node Marker */}
                  <span
                    aria-hidden="true"
                    className={`absolute start-[7px] md:start-[15px] top-7 w-2.5 h-2.5 rounded-full border-2 ${
                      isCurrent
                        ? "bg-[#D94126] border-[#D94126]"
                        : "bg-[#F8F7F4] border-[#121316]"
                    }`}
                  />

                  <article className="rounded-3xl bg-white border border-[rgba(18,19,22,0.12)] p-6 sm:p-8 hover:border-[rgba(18,19,22,0.24)] transition-colors duration-300">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                      <div>
                        <h3 className="font-bold text-[#121316] text-xl sm:text-2xl leading-snug font-display">
                          {exp.role}
                        </h3>
                        <p className="text-[#C2351C] font-semibold text-sm sm:text-[15px] mt-0.5 font-display">
                          {exp.company}
                        </p>
                      </div>

                      <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-1.5 shrink-0">
                        <span className="rounded-full border border-[rgba(18,19,22,0.12)] bg-[#F8F7F4] px-3 py-1 text-xs font-semibold text-[#121316] whitespace-nowrap">
                          {exp.period}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase font-display ${
                            isCurrent
                              ? "bg-[#111214] text-[#FF6B4A]"
                              : "bg-[#EFECE6] text-[#54565B]"
                          }`}
                        >
                          {exp.typeLabel}
                        </span>
                      </div>
                    </div>

                    <p className="text-[#54565B] text-[15px] leading-[1.7] mb-5">
                      {exp.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {exp.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[rgba(18,19,22,0.12)] bg-[#F8F7F4] px-3 py-1 text-[11px] font-medium text-[#54565B]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
