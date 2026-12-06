import React from "react";
import type { Locale } from "@/app/[lang]/dictionaries";
import MarqueeToggle from "./MarqueeToggle";

type MarqueeProps = {
  skills?: string[];
  lang: Locale;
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
  lang,
}: MarqueeProps) {
  const doubled = [...skills, ...skills];

  return (
    <div
      data-marquee-root=""
      className="relative w-full overflow-hidden bg-[#111214] border-y border-white/10 py-4 select-none"
    >
      <div
        data-marquee=""
        data-marquee-state="paused"
        className="flex animate-marquee whitespace-nowrap"
        style={{ width: "max-content" }}
      >
        {doubled.map((skill, i) => {
          const isDup = i >= skills.length;
          return (
            <span
              key={i}
              data-marquee-dup={isDup ? "true" : undefined}
              aria-hidden={isDup ? true : undefined}
              className="marquee-item font-semibold text-[#F5F4F0] tracking-widest uppercase text-xs sm:text-[13px] font-display"
            >
              {skill}
            </span>
          );
        })}
      </div>
      <MarqueeToggle
        pauseLabel={lang === "ar" ? "إيقاف الشريط المتحرك" : "Pause technology ticker"}
        resumeLabel={lang === "ar" ? "تشغيل الشريط المتحرك" : "Resume technology ticker"}
      />
      <noscript>
        <style>{`.marquee-toggle{display:none!important}`}</style>
      </noscript>
    </div>
  );
}
