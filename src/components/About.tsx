import React from "react";
import Image from "next/image";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import { SplitWords, ScrubWords } from "./SplitWords";
import { CopyEmailButton } from "./CTAInteractions";

const EMAIL = "musamusakannike@gmail.com";

type AboutProps = {
  lang: Locale;
  dict: Dictionary["about"];
  home: Dictionary["home"];
  copyLabel: string;
  copiedLabel: string;
};

export default function About({ lang, dict, home, copyLabel, copiedLabel }: AboutProps) {
  const isRtl = lang === "ar";
  const badge = isRtl ? "فل ستاك • ويب • جوال • " : "FULLSTACK • WEB • MOBILE • ";
  const links = [
    { label: dict.contacts.github, href: "https://github.com/musamusakannike" },
    { label: dict.contacts.linkedin, href: "https://www.linkedin.com/in/musa-musa-kannike-02604b418/" },
    { label: dict.contacts.email, href: `mailto:${EMAIL}` },
  ];

  return (
    <section id="about" className="relative px-5 py-24 sm:px-8 lg:px-12 lg:py-40">
      <div className="mx-auto grid max-w-7xl items-start gap-14 lg:grid-cols-12 lg:gap-10">
        {/* Portrait */}
        <div className="relative lg:col-span-5">
          <div data-anim="mask" className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-[var(--tile)]">
            <div data-parallax="-0.08" className="absolute -inset-y-[9%] inset-x-0">
              <Image
                src="/profile.jpeg"
                alt={isRtl ? "صورة موسى موسى كانيكي" : "Portrait of Musa Musa Kannike"}
                fill
                sizes="(min-width: 1024px) 40vw, 92vw"
                quality={75}
                loading="lazy"
                decoding="async"
                className="object-cover"
              />
            </div>
          </div>
          {/* Spinning badge */}
          <div
            data-anim="pop"
            data-parallax="0.12"
            aria-hidden="true"
            className="absolute -bottom-8 end-2 sm:-end-6 sm:-bottom-10"
            style={{ "--d": "500ms" } as React.CSSProperties}
          >
            <div className="relative grid h-32 w-32 place-items-center rounded-full bg-[var(--brand)] text-white shadow-[0_18px_30px_-14px_rgba(255,90,31,0.7)] sm:h-40 sm:w-40">
              <svg viewBox="0 0 120 120" className="spin-slow absolute inset-0 h-full w-full">
                <defs>
                  <path id="badge-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
                </defs>
                <text className="mono-label fill-white" style={{ fontSize: 10.5, letterSpacing: "0.22em" }}>
                  <textPath href="#badge-circle">{badge.repeat(2)}</textPath>
                </text>
              </svg>
              <span className="font-display text-3xl font-semibold sm:text-4xl">4+</span>
            </div>
          </div>
        </div>

        {/* Copy */}
        <div className="lg:col-span-7 lg:ps-10">
          <p className="mono-label text-[var(--brand-deep)]" data-anim="">{home.intro.tag}</p>
          <h2
            data-anim="words"
            className="font-display mt-5 text-[clamp(2.8rem,8.4vw,7.5rem)] font-semibold leading-[0.95] tracking-[-0.045em]"
          >
            <SplitWords text={home.intro.hi} />
          </h2>
          <p data-anim="" className="mt-4 text-[var(--ink-muted)] text-lg" style={{ "--d": "150ms" } as React.CSSProperties}>
            {home.intro.formal}
          </p>

          <p
            data-scrub=""
            className="font-display mt-10 text-[clamp(1.55rem,2.9vw,2.75rem)] font-medium leading-[1.18] tracking-[-0.02em]"
          >
            <ScrubWords text={home.intro.text} />
          </p>

          <dl className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {dict.statCards.map((s, i) => (
              <div
                key={s.label}
                data-anim=""
                style={{ "--d": `${i * 90}ms` } as React.CSSProperties}
                className="rounded-2xl border border-[var(--line)] bg-white p-5"
              >
                <dt className="sr-only">{s.label}</dt>
                <dd className="m-0">
                  <span data-count="" className="font-display text-4xl font-semibold tracking-tight">{s.value}</span>
                  <span className="mono-label mt-2 block text-[0.62rem] leading-snug text-[var(--ink-muted)]">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>

          <div data-anim="" className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a href="/musa-musa-kannike-fullstack-cv.pdf" download className="btn3d btn3d-dark">
              {dict.downloadCv}
              <span aria-hidden="true">↓</span>
            </a>
            <CopyEmailButton email={EMAIL} label={copyLabel} copiedLabel={copiedLabel} variant="link" />
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target={l.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="link-u mono-label text-[var(--ink)]"
              >
                {l.label} ↗
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
