import React from "react";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import { SplitWords } from "./SplitWords";

type ExperienceProps = { lang: Locale; dict: Dictionary["experience"] };

export default function Experience({ dict }: ExperienceProps) {
  return (
    <section id="experience" className="px-5 py-24 sm:px-8 lg:px-12 lg:py-40">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2
            data-anim="words"
            className="font-display text-[clamp(2.4rem,6.4vw,6rem)] font-semibold leading-[0.95] tracking-[-0.045em]"
          >
            <SplitWords text={dict.heading} />
          </h2>
          <p className="mono-label text-[var(--brand-deep)]" data-anim="">{dict.tag}</p>
        </div>

        <ol className="m-0 mt-14 list-none border-b border-[var(--line)] p-0">
          {dict.items.map((item, i) => (
            <li
              key={`${item.company}-${item.period}`}
              data-anim=""
              style={{ "--d": `${i * 70}ms` } as React.CSSProperties}
              className="exp-row grid gap-4 px-2 py-8 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:py-10"
            >
              <div className="lg:col-span-3">
                <p className="mono-label text-[var(--ink-muted)]">{item.period}</p>
                <span
                  className={`mono-label mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[0.62rem] ${
                    item.type === "Current" ? "bg-[var(--brand)] text-white" : "border border-[var(--border-strong)]"
                  }`}
                >
                  {item.type === "Current" && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  {item.typeLabel}
                </span>
              </div>
              <div className="lg:col-span-5">
                <h3 className="font-display text-[clamp(1.5rem,2.8vw,2.6rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
                  {item.company}
                </h3>
                <p className="mt-2 text-[var(--brand-deep)] font-medium">{item.role}</p>
              </div>
              <div className="lg:col-span-4">
                <p className="leading-relaxed text-[var(--ink-secondary)]">{item.description}</p>
                <ul className="m-0 mt-4 flex list-none flex-wrap gap-1.5 p-0">
                  {item.tags.map((t) => (
                    <li key={t} className="mono-label rounded-full bg-[var(--tile)] px-2.5 py-1 text-[0.6rem]">{t}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
