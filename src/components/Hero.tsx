import React from "react";
import Image from "next/image";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import type { PortfolioTrack } from "@/data/tracks";
import ScrollLink from "./ScrollLink";
import { BrandDot } from "./SplitWords";

type HeroProps = {
  lang: Locale;
  dict: Dictionary["hero"];
  home: Dictionary["home"];
  currentTrack?: PortfolioTrack;
  images: { src: string; name: string }[];
};

const CARDS = [
  { cls: "start-[4%] top-[11%] w-[23vw] sm:w-[17vw] lg:w-[14vw]", rot: -7, speed: 0.2, mouse: 26, delay: 450 },
  { cls: "start-[16%] bottom-[9%] hidden sm:block w-[13vw]", rot: 5, speed: 0.42, mouse: 42, delay: 600 },
  { cls: "end-[4%] top-[10%] w-[22vw] sm:w-[15vw] lg:w-[13vw]", rot: 6, speed: 0.3, mouse: 34, delay: 520 },
  { cls: "end-[14%] bottom-[8%] hidden sm:block w-[15vw]", rot: -5, speed: 0.55, mouse: 50, delay: 680 },
];

export default function Hero({ lang, dict, home, images }: HeroProps) {
  const isRtl = lang === "ar";
  const lines = [dict.titleLine1, dict.titleLine2, dict.titleLine3];

  return (
    <section
      id="top-hero"
      data-progress=""
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-clip px-5 pb-28 pt-28 text-center"
    >
      {/* Floating project shots: parallax + mouse depth */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {CARDS.map((c, i) => {
          const img = images[i];
          if (!img) return null;
          return (
            <div key={img.src} className={`absolute ${c.cls}`}>
              <div data-parallax={c.speed} data-mouse={c.mouse}>
                <div
                  className="hero-card aspect-[4/5] overflow-hidden rounded-[18px] border-[5px] border-white bg-white shadow-[0_24px_50px_-18px_rgba(20,20,20,0.35)]"
                  style={{ "--rot": `${c.rot}deg`, "--cd": `${c.delay}ms` } as React.CSSProperties}
                >
                  <Image
                    src={img.src}
                    alt=""
                    width={480}
                    height={600}
                    sizes="(min-width: 1024px) 14vw, 27vw"
                    priority={i < 2}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="hero-out relative z-10 flex w-full flex-col items-center">
        <div
          className="hero-fade mono-label inline-flex items-center gap-2.5 rounded-full border border-[var(--line)] bg-white px-3.5 py-2 text-[var(--ink)]"
          style={{ "--fd": "300ms" } as React.CSSProperties}
        >
          <span className="pulse-dot h-2 w-2 rounded-full bg-[var(--brand)]" />
          {dict.availableForHire}
        </div>

        <h1
          data-parallax="0.1"
          className="font-display lowercase-display mt-7 max-w-[96vw] text-[clamp(2.35rem,9.3vw,9.25rem)] font-semibold lowercase leading-[0.95] rtl:text-[clamp(2.1rem,7.2vw,7.2rem)] rtl:leading-[1.15] tracking-[-0.045em]"
        >
          {lines.map((line, i) => (
            <span key={i} className="line-mask">
              <span style={{ "--i": i } as React.CSSProperties}>
                <BrandDot text={isRtl ? line : line.toLowerCase()} />
              </span>
            </span>
          ))}
        </h1>

        <p
          className="hero-fade mt-8 max-w-xl text-[clamp(1.05rem,1.5vw,1.35rem)] font-medium leading-snug text-[var(--ink)]"
          style={{ "--fd": "800ms" } as React.CSSProperties}
        >
          {dict.productEngineer} {home.subline}
        </p>
        <p
          className="hero-fade mono-label mt-3 text-[var(--ink-muted)]"
          style={{ "--fd": "900ms" } as React.CSSProperties}
        >
          {home.thatsMe}
        </p>

        <div
          className="hero-fade mt-9 flex flex-wrap items-center justify-center gap-4"
          style={{ "--fd": "1000ms" } as React.CSSProperties}
        >
          <ScrollLink href="#projects" data-cursor="" className="btn3d">
            {dict.viewWork}
            <span aria-hidden="true" className={isRtl ? "-scale-x-100" : ""}>→</span>
          </ScrollLink>
          <ScrollLink href="#contact" className="btn3d btn3d-light">
            {dict.hireMe}
          </ScrollLink>
        </div>
      </div>

      {/* Bottom bar: stats + scroll cue */}
      <div
        className="hero-fade absolute inset-x-0 bottom-6 z-10 mx-auto flex max-w-6xl items-end justify-between gap-4 px-5 sm:px-8"
        style={{ "--fd": "1200ms" } as React.CSSProperties}
      >
        <dl className="flex gap-6 sm:gap-10">
          {dict.stats.map((s) => (
            <div key={s.label} className="text-start">
              <dt className="sr-only">{s.label}</dt>
              <dd className="m-0">
                <span data-count="" className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                  {s.value}
                </span>
                <span className="mono-label mt-1 block max-w-[8rem] text-[0.62rem] leading-tight text-[var(--ink-muted)]">
                  {s.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
        <ScrollLink
          href="#about"
          aria-label={home.scroll}
          className="mono-label hidden items-center gap-3 text-[var(--ink-muted)] sm:inline-flex"
        >
          {home.scroll}
          <span className="relative block h-10 w-px overflow-hidden bg-[var(--line)]">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollCue_1.8s_var(--ease)_infinite] bg-[var(--brand)]" />
          </span>
        </ScrollLink>
      </div>
    </section>
  );
}
