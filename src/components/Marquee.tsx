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
      className="relative w-full overflow-hidden bg-[#121212] py-5 sm:py-7 select-none"
    >
      <div data-marquee-skew="" className="marquee-skew">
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
              className={`marquee-item font-display text-[clamp(2rem,5.2vw,4.5rem)] font-semibold lowercase leading-none tracking-[-0.03em] ${i % 2 ? "text-transparent [-webkit-text-stroke:1.5px_#F6F6F3]" : "text-[#F6F6F3]"}`}
            >
              {skill}
            </span>
          );
        })}
      </div>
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
