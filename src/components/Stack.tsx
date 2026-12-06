import React from "react";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import { SplitWords } from "./SplitWords";

type StackProps = {
  lang: Locale;
  dict: Dictionary["stack"];
  home: Dictionary["home"];
};

export default function Stack({ lang, dict, home }: StackProps) {
  const isRtl = lang === "ar";
  return (
    <section id="stack" className="px-5 py-24 sm:px-8 lg:px-12 lg:py-40">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2
            data-anim="words"
            className="font-display max-w-3xl text-[clamp(2.4rem,6.4vw,6rem)] font-semibold leading-[0.95] tracking-[-0.045em]"
          >
            <SplitWords text={home.services.heading} />
          </h2>
          <p className="mono-label text-[var(--brand-deep)]" data-anim="">{home.services.tag}</p>
        </div>

        <ul className="m-0 mt-14 list-none p-0">
          {dict.items.map((item, i) => (
            <li
              key={item.title}
              data-anim=""
              style={{ "--d": `${i * 80}ms` } as React.CSSProperties}
              className="svc-row last:border-b last:border-[var(--line)]"
            >
              <div className="grid items-start gap-5 px-2 py-8 sm:px-6 sm:py-10 lg:grid-cols-12 lg:gap-8 lg:py-12">
                <span className="svc-num mono-label text-[var(--ink-muted)] transition-colors lg:col-span-1 lg:pt-4">
                  0{i + 1}
                </span>
                <h3 className="svc-title font-display text-[clamp(1.7rem,3.6vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.035em] lg:col-span-6">
                  {item.title}
                </h3>
                <div className="lg:col-span-5">
                  <p className="svc-desc text-[var(--ink-secondary)] transition-colors text-base leading-relaxed sm:text-lg">
                    {item.description}
                  </p>
                  <ul className="m-0 mt-5 flex list-none flex-wrap gap-2 p-0">
                    {item.tags.map((tag) => (
                      <li key={tag} className="mono-label rounded-full border border-current/25 px-3 py-1.5 text-[0.62rem] opacity-80">
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <span className="sr-only">{isRtl ? "الخدمات" : "Services"}</span>
      </div>
    </section>
  );
}
