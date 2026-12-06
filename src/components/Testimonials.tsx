"use client";

import React, { useEffect, useRef, useState } from "react";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import { useMotion } from "./MotionProvider";
import Magnetic from "./Magnetic";
import Reveal from "./Reveal";

type TestimonialsProps = {
  lang: Locale;
  dict: Dictionary["testimonials"];
};

export default function Testimonials({ lang, dict }: TestimonialsProps) {
  const isRtl = lang === "ar";
  const { capabilities } = useMotion();
  const [active, setActive] = useState(0);
  const [stageState, setStageState] = useState<"visible" | "fading">("visible");
  const timerRef = useRef<number | null>(null);
  const pendingIndexRef = useRef(0);

  const items = dict.items;
  const total = items.length;
  const currentItem = items[active] || items[0];
  const eyebrowLabel = dict.tag.replace(/^\/\/\s*/, "");

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const goTo = (nextIndex: number) => {
    if ((nextIndex === active && stageState === "visible") || total < 2) return;
    pendingIndexRef.current = nextIndex;
    if (timerRef.current) window.clearTimeout(timerRef.current);

    if (capabilities.prefersReducedMotion) {
      setActive(nextIndex);
      setStageState("visible");
      return;
    }

    setStageState("fading");
    timerRef.current = window.setTimeout(() => {
      setActive(pendingIndexRef.current);
      setStageState("visible");
    }, 200);
  };

  const handlePrev = () =>
    goTo((pendingIndexRef.current - 1 + total) % total);
  const handleNext = () => goTo((pendingIndexRef.current + 1) % total);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      if (isRtl) {
        handleNext();
      } else {
        handlePrev();
      }
    } else if (e.key === "ArrowRight") {
      if (isRtl) {
        handlePrev();
      } else {
        handleNext();
      }
    }
  };

  return (
    <section
      id="testimonials"
      className="w-full bg-[#FFFFFF] py-20 lg:py-28 px-5 sm:px-8 lg:px-12"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex items-center justify-between border-b border-[rgba(18,19,22,0.12)] pb-4 mb-10 lg:mb-14">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#54565B] font-display">
            05 / {eyebrowLabel}
          </span>
          <span className="text-xs font-medium text-[#686B72] tabular-nums font-display">
            {String(active + 1).padStart(2, "0")} /{" "}
            {String(total).padStart(2, "0")}
          </span>
        </div>

        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 lg:mb-14">
          <div>
            <h2 className="text-[clamp(1.85rem,3.8vw,3.35rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#121316] font-display">
              {dict.heading}
            </h2>
            <p className="text-[#54565B] text-[clamp(0.975rem,1.1vw,1.0625rem)] leading-[1.7] mt-3 max-w-2xl">
              {dict.subheading}
            </p>
          </div>
        </Reveal>

        {/* Single-Focus Sequential Editorial Stage (Patrick-inspired) */}
        <div
          tabIndex={0}
          onKeyDown={handleKeyDown}
          role="region"
          aria-roledescription="carousel"
          aria-label={dict.heading}
          className="testimonial-enhanced rounded-3xl bg-[#F8F7F4] border border-[rgba(18,19,22,0.12)] p-7 sm:p-11 lg:p-14 focus-visible:outline-2 focus-visible:outline-[#D94126]"
        >
          {/* Top indicator row */}
          <div className="flex items-center justify-between gap-4 mb-8">
            <svg
              className="w-8 h-8 text-[#D94126]/60 shrink-0"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
            </svg>

            <div className="flex items-center gap-0.5" role="group" aria-label={dict.heading}>
              {items.map((item, i) => (
                <button
                  key={item.name}
                  type="button"
                  aria-pressed={i === active}
                  aria-label={`${item.name} (${i + 1} / ${total})`}
                  onClick={() => goTo(i)}
                  className="group min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#D94126]"
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 w-7 rounded-full transition-[transform,background-color] duration-300 ${
                      i === active
                        ? "scale-x-100 bg-[#111214]"
                        : "scale-x-[0.29] bg-[rgba(18,19,22,0.22)] group-hover:bg-[rgba(18,19,22,0.45)]"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Quote */}
          <div
            className="transition-[transform,opacity] duration-300"
            style={{
              opacity: stageState === "fading" ? 0 : 1,
              transform:
                stageState === "fading"
                  ? "translate3d(0, 8px, 0)"
                  : "translate3d(0, 0, 0)",
              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <blockquote
              aria-live="polite"
              aria-atomic="true"
              className="text-[clamp(1.15rem,2.1vw,1.75rem)] font-medium leading-[1.55] text-[#121316] mb-10 min-h-[140px] sm:min-h-[130px]"
            >
              &ldquo;{currentItem.quote}&rdquo;
            </blockquote>

            {/* Footer Metadata & Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-6 border-t border-[rgba(18,19,22,0.12)]">
              <div className="flex items-center gap-4">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-sm font-display"
                  style={{
                    backgroundColor:
                      currentItem.accent === "var(--color-primary)"
                        ? "#C2351C"
                        : "#111214",
                  }}
                >
                  {currentItem.initials}
                </div>
                <div>
                  <p className="font-bold text-[#121316] text-base font-display">
                    {currentItem.name}
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-[#54565B]">
                    {currentItem.title}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div
                  role="img"
                  className="flex items-center gap-0.5"
                  aria-label={isRtl ? "5 من 5 نجوم" : "5 out of 5 stars"}
                >
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      className="w-4 h-4 text-[#D94126]"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                      aria-hidden="true"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>

                {/* Circular Magnetic Prev/Next Controls */}
                <div className="flex items-center gap-2.5">
                  <Magnetic strength={5}>
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label={dict.previous}
                      className="w-11 h-11 rounded-full border border-[rgba(18,19,22,0.22)] bg-white hover:bg-[#111214] hover:text-[#F5F4F0] hover:border-[#111214] text-[#121316] flex items-center justify-center transition-colors duration-200"
                    >
                      <svg
                        className={`w-4 h-4 ${isRtl ? "rotate-180" : ""}`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        aria-hidden="true"
                      >
                        <path
                          d="M15 19l-7-7 7-7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </Magnetic>

                  <Magnetic strength={5}>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label={dict.next}
                      className="w-11 h-11 rounded-full border border-[#111214] bg-[#111214] hover:bg-[#D94126] hover:border-[#D94126] text-[#F5F4F0] flex items-center justify-center transition-colors duration-200"
                    >
                      <svg
                        className={`w-4 h-4 ${isRtl ? "rotate-180" : ""}`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        aria-hidden="true"
                      >
                        <path
                          d="M9 5l7 7-7 7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </Magnetic>
                </div>
              </div>
            </div>
          </div>
        </div>

        <noscript>
          <style>{`.testimonial-enhanced{display:none!important}`}</style>
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-5 list-none p-0">
            {items.map((item) => (
              <li
                key={item.name}
                className="rounded-3xl bg-[#F8F7F4] border border-[rgba(18,19,22,0.12)] p-7"
              >
                <blockquote className="text-base leading-[1.7] text-[#121316]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <p className="mt-5 font-bold text-sm text-[#121316]">{item.name}</p>
                <p className="mt-1 text-xs text-[#54565B]">{item.title}</p>
              </li>
            ))}
          </ol>
        </noscript>
      </div>
    </section>
  );
}
