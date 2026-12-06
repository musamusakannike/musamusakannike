"use client";

import React, { useEffect, useRef } from "react";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import type { PortfolioTrack } from "@/data/tracks";
import { useMotion } from "./MotionProvider";
import Magnetic from "./Magnetic";
import TrackSwitcher from "./TrackSwitcher";

type HeroProps = {
  lang: Locale;
  dict: Dictionary["hero"];
  currentTrack?: PortfolioTrack;
};

export default function Hero({
  lang,
  dict,
  currentTrack = "all",
}: HeroProps) {
  const isRtl = lang === "ar";
  const { scrollTo, capabilities } = useMotion();
  const parallaxRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!capabilities.enableScrub || capabilities.tier !== "full") return;
    const target = parallaxRef.current;
    const trigger = sectionRef.current;
    if (!target || !trigger) return;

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
            target,
            { yPercent: -5, scale: 1.07 },
            {
              yPercent: 5,
              scale: 1.07,
              ease: "none",
              scrollTrigger: {
                trigger,
                start: "top top",
                end: "bottom top",
                scrub: true,
                onToggle: (self: { isActive: boolean }) => {
                  target.style.willChange = self.isActive ? "transform" : "auto";
                },
              },
            }
          );
        }, sectionRef);
      } catch {
        // ignore
      }
    }, 140);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      ctx?.revert();
      target.style.willChange = "auto";
    };
  }, [capabilities.enableScrub, capabilities.tier]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-[#F8F7F4] pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-36 lg:pb-24 px-5 sm:px-8 lg:px-12 border-b border-[rgba(18,19,22,0.12)]"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Start Column: Editorial Typography & Controls */}
        <div className="lg:col-span-7 flex flex-col items-start gap-6 sm:gap-8">
          {/* Minimal Hairline Eyebrow */}
          <div className="inline-flex items-center gap-2 text-[9.5px] sm:text-xs font-semibold uppercase tracking-[0.03em] sm:tracking-[0.14em] leading-4 text-[#54565B] font-display">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#D94126] shrink-0"
              aria-hidden="true"
            />
            <span>{dict.badge}</span>
          </div>

          {/* Single Unified H1 with Line-Mask Reveals */}
          <h1 className="text-[clamp(2.05rem,5.4vw,5.15rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[#121316] font-display flex flex-col">
            <span className="sr-only">
              {isRtl ? "موسى موسى كانيكي — " : "Musa Musa Kannike — "}
            </span>
            <span className="overflow-hidden block">
              <span className="block hero-line-reveal hero-line-delay-1">
                {dict.titleLine1}
              </span>
            </span>
            <span className="overflow-hidden block text-[#54565B]">
              <span className="block hero-line-reveal hero-line-delay-2">
                {dict.titleLine2}
              </span>
            </span>
            <span className="overflow-hidden block text-[#C2351C]">
              <span className="block hero-line-reveal hero-line-delay-3">
                {dict.titleLine3}
              </span>
            </span>
          </h1>

          {/* Lead Summary */}
          <p className="text-[#54565B] text-[0.875rem] sm:text-base lg:text-[1.125rem] leading-[1.68] max-w-[56ch] font-normal">
            {dict.description}
          </p>

          {/* Inline Specialty Track Switcher */}
          <TrackSwitcher currentTrack={currentTrack} lang={lang} />

          {/* Pill CTAs */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-3.5 pt-1">
            <Magnetic>
              <a
                href="#projects"
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  scrollTo("#projects");
                }}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#111214] hover:bg-[#D94126] text-[#F5F4F0] font-semibold text-sm sm:text-[15px] px-5 sm:px-7 py-3.5 transition-colors duration-200 font-display"
              >
                <span>{dict.viewWork}</span>
                <svg
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isRtl
                      ? "rotate-180 group-hover:-translate-x-1"
                      : "group-hover:translate-x-1"
                  }`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  aria-hidden="true"
                >
                  <path
                    d="M5 12h14M12 5l7 7-7 7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </Magnetic>

            <Magnetic>
              <a
                href="#contact"
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  scrollTo("#contact");
                }}
                className="inline-flex items-center justify-center rounded-full border border-[rgba(18,19,22,0.22)] bg-white/80 hover:bg-white hover:border-[#121316] text-[#121316] font-semibold text-sm sm:text-[15px] px-5 sm:px-7 py-3.5 transition-colors duration-200 font-display"
              >
                {dict.hireMe}
              </a>
            </Magnetic>
          </div>

          {/* Hairline Stats Row (visible across mobile and desktop) */}
          <div className="w-full pt-6 mt-1 border-t border-[rgba(18,19,22,0.12)] grid grid-cols-3 gap-4 sm:gap-8 max-w-lg">
            {dict.stats.map((stat) => (
              <div key={stat.label} className="flex flex-col gap-1">
                <span className="text-2xl sm:text-4xl font-bold leading-none text-[#121316] tabular-nums font-display">
                  {stat.value}
                </span>
                <span className="text-[11px] sm:text-xs font-medium text-[#54565B] uppercase tracking-wider leading-[1.35] min-h-[2.7em] sm:min-h-0">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* End Column: Studio Portrait Frame */}
        <div className="lg:col-span-5 w-full max-w-[430px] mx-auto lg:ms-auto lg:me-0">
          <div className="rounded-[1.75rem] bg-[#EFECE6] border border-[rgba(18,19,22,0.12)] p-2.5 sm:p-3 shadow-[0_24px_60px_-28px_rgba(18,19,22,0.2)]">
            <div className="relative aspect-[4/5] w-full rounded-[1.25rem] overflow-hidden bg-[#E6E3DC]">
              <div ref={parallaxRef} className="w-full h-full">
                <picture>
                  <source
                    type="image/avif"
                    srcSet="/images/profile/profile-480.avif 480w, /images/profile/profile-800.avif 800w, /images/profile/profile-1200.avif 1200w"
                    sizes="(max-width: 480px) calc(100vw - 56px), 430px"
                  />
                  <source
                    type="image/webp"
                    srcSet="/images/profile/profile-480.webp 480w, /images/profile/profile-800.webp 800w, /images/profile/profile-1200.webp 1200w"
                    sizes="(max-width: 480px) calc(100vw - 56px), 430px"
                  />
                  <img
                    src="/images/profile/profile-800.jpg"
                    srcSet="/images/profile/profile-800.jpg 800w, /images/profile/profile-1200.jpg 1200w"
                    sizes="(max-width: 480px) calc(100vw - 56px), 430px"
                    width={800}
                    height={1000}
                    alt={
                      isRtl
                        ? "موسى موسى كانيكي — مطور فل ستاك للويب وتطبيقات الجوال، كودياك"
                        : "Musa Musa Kannike — Fullstack Web & Mobile App Developer, Codiac"
                    }
                    decoding="async"
                    fetchPriority="high"
                    className="w-full h-full object-cover object-top"
                  />
                </picture>
              </div>
            </div>

            {/* Clean Editorial Caption Strip (Zero Portrait Occlusion) */}
            <div className="flex items-center justify-between gap-3 px-2.5 pt-3 pb-1 text-xs">
              <div className="inline-flex items-center gap-2 text-[#121316] font-medium">
                <span
                  className="h-2 w-2 rounded-full bg-emerald-600 shrink-0"
                  aria-hidden="true"
                />
                <span>{dict.availableForHire}</span>
              </div>
              <span className="font-semibold text-[#54565B] uppercase tracking-wider font-display text-[11px]">
                {dict.productEngineer}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
