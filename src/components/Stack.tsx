"use client";

import React, { useState } from "react";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import Reveal from "./Reveal";

const icons = [
  (
    <svg
      key="1"
      className="w-6 h-6"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
      />
    </svg>
  ),
  (
    <svg
      key="2"
      className="w-6 h-6"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
      />
    </svg>
  ),
  (
    <svg
      key="3"
      className="w-6 h-6"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 12h14M12 5l7 7-7 7"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 5a2 2 0 012-2h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5z"
      />
    </svg>
  ),
];

type StackProps = {
  lang: Locale;
  dict: Dictionary["stack"];
};

export default function Stack({ lang, dict }: StackProps) {
  const isRtl = lang === "ar";
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const eyebrowLabel = dict.tag.replace(/^\/\/\s*/, "");

  return (
    <section
      id="stack"
      className="w-full bg-[#F8F7F4] py-20 lg:py-28 px-5 sm:px-8 lg:px-12 border-b border-[rgba(18,19,22,0.12)]"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex items-center justify-between border-b border-[rgba(18,19,22,0.12)] pb-4 mb-10 lg:mb-14">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#54565B] font-display">
            02 / {eyebrowLabel}
          </span>
          <span className="text-xs font-medium text-[#686B72] hidden sm:inline">
            {isRtl ? "الهندسة والتخصصات" : "Capabilities"}
          </span>
        </div>

        <Reveal>
          <h2 className="text-[clamp(1.85rem,3.8vw,3.35rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#121316] font-display mb-12 lg:mb-14">
            {dict.heading}
          </h2>
        </Reveal>

        {/* Hairline-Divided Architectural 3-Column Panels (Zero layout-thrash animation) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 rounded-3xl border border-[rgba(18,19,22,0.12)] bg-white overflow-hidden divide-y lg:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse divide-[rgba(18,19,22,0.12)]">
          {dict.items.map((spec, index) => {
            const isActive = activeIndex === index;
            return (
              <div
                key={spec.title}
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
                className={`relative flex flex-col justify-between p-7 sm:p-9 transition-colors duration-300 ${
                  isActive ? "bg-[#FFFFFF]" : "bg-[#FBFBF9] hover:bg-white"
                }`}
              >
                {/* Compositor-only top vermilion bar */}
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-0 h-[3px] bg-[#D94126] origin-left rtl:origin-right transition-transform duration-300"
                  style={{
                    transform: isActive ? "scaleX(1)" : "scaleX(0)",
                    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                />

                <div>
                  <div className="flex items-center justify-between mb-8">
                    <span
                      className={`text-sm font-bold tabular-nums font-display transition-colors duration-200 ${
                        isActive ? "text-[#C2351C]" : "text-[#686B72]"
                      }`}
                    >
                      0{index + 1}
                    </span>
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors duration-300 ${
                        isActive
                          ? "bg-[#111214] text-[#FF6B4A]"
                          : "bg-[#EFECE6] text-[#121316]"
                      }`}
                    >
                      {icons[index % icons.length]}
                    </div>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold leading-snug text-[#121316] font-display mb-4">
                    {spec.title}
                  </h3>

                  <p className="text-[#54565B] text-[15px] leading-[1.7] mb-8">
                    {spec.description}
                  </p>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 pt-5 border-t border-[rgba(18,19,22,0.08)]">
                  {spec.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[rgba(18,19,22,0.12)] bg-[#F8F7F4] px-3 py-1 text-[11px] font-semibold text-[#121316]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
