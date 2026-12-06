import React from "react";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import { SplitWords } from "./SplitWords";

type TestimonialsProps = { lang: Locale; dict: Dictionary["testimonials"] };

export default function Testimonials({ dict }: TestimonialsProps) {
  return (
    <section id="testimonials" className="px-5 py-24 sm:px-8 lg:px-12 lg:py-40">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <p className="mono-label text-[var(--brand-deep)]" data-anim="">{dict.tag}</p>
            <h2
              data-anim="words"
              className="font-display mt-4 text-[clamp(2.4rem,5.8vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.045em]"
            >
              <SplitWords text={dict.heading} />
            </h2>
            <p data-anim="" className="mt-6 max-w-sm text-lg leading-relaxed text-[var(--ink-secondary)]">
              {dict.subheading}
            </p>
          </div>
        </div>

        <ul className="m-0 flex list-none flex-col gap-5 p-0 lg:col-span-7">
          {dict.items.map((t, i) => (
            <li
              key={t.name}
              data-anim=""
              className="relative rounded-[28px] border border-[var(--line)] bg-white p-7 sm:p-10"
              style={{ "--d": `${(i % 2) * 80}ms` } as React.CSSProperties}
            >
              <span aria-hidden="true" className="font-display absolute end-8 top-4 text-8xl leading-none text-[var(--brand)] opacity-90">”</span>
              <blockquote className="m-0">
                <p className="font-display text-[clamp(1.1rem,1.55vw,1.4rem)] font-medium leading-[1.4] tracking-[-0.01em]">
                  {t.quote}
                </p>
                <footer className="mt-8 flex items-center gap-4">
                  <span className="font-display grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[var(--bg-ink)] text-sm font-semibold text-[var(--brand)]">
                    {t.initials}
                  </span>
                  <span>
                    <cite className="block text-base font-semibold not-italic">{t.name}</cite>
                    <span className="mono-label text-[0.62rem] text-[var(--ink-muted)]">{t.title}</span>
                  </span>
                </footer>
              </blockquote>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
