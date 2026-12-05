"use client";

import React from "react";
import { useMotion } from "./MotionProvider";

type MarqueeProps = {
  skills?: string[];
};

const defaultSkills = [
  "Fullstack Development",
  "TypeScript",
  "Next.js",
  "React.js",
  "React Native",
  "Expo",
  "Node.js",
  "PostgreSQL",
  "Prisma",
  "Redis",
  "System Design",
  "GSAP",
];

export default function MarqueeSection({
  skills = defaultSkills,
}: MarqueeProps) {
  const { capabilities } = useMotion();
  const isReduced = capabilities.prefersReducedMotion;

  if (isReduced) {
    return (
      <div className="w-full bg-[#111214] border-y border-white/10 py-4 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {skills.map((skill, i) => (
            <div key={i} className="inline-flex items-center gap-2.5">
              <span
                className="inline-block h-1.5 w-1.5 rotate-45 bg-[#FF6B4A] shrink-0"
                aria-hidden="true"
              />
              <span className="text-xs font-semibold uppercase tracking-widest text-[#F5F4F0] font-display">
                {skill}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const doubled = [...skills, ...skills];

  return (
    <div className="w-full overflow-hidden bg-[#111214] border-y border-white/10 py-4 select-none">
      <div
        className="flex animate-marquee whitespace-nowrap"
        style={{ width: "max-content" }}
      >
        {doubled.map((skill, i) => (
          <div key={i} className="flex items-center gap-4 px-5">
            <span
              className="inline-block h-1.5 w-1.5 rotate-45 bg-[#FF6B4A] shrink-0"
              aria-hidden="true"
            />
            <span className="font-semibold text-[#F5F4F0] tracking-widest uppercase text-xs sm:text-[13px] font-display">
              {skill}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
