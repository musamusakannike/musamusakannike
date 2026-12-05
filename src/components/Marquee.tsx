import React from "react";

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
  const doubled = [...skills, ...skills];

  return (
    <div className="w-full overflow-hidden bg-[#111214] border-y border-white/10 py-4 select-none">
      <div
        className="flex animate-marquee whitespace-nowrap"
        style={{ width: "max-content" }}
      >
        {doubled.map((skill, i) => {
          const isDup = i >= skills.length;
          return (
            <div
              key={i}
              data-marquee-dup={isDup ? "true" : undefined}
              aria-hidden={isDup ? true : undefined}
              className="flex items-center gap-4 px-5"
            >
              <span
                className="inline-block h-1.5 w-1.5 rotate-45 bg-[#FF6B4A] shrink-0"
                aria-hidden="true"
              />
              <span className="font-semibold text-[#F5F4F0] tracking-widest uppercase text-xs sm:text-[13px] font-display">
                {skill}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
