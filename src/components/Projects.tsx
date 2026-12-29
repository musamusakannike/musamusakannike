import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import type { PortfolioTrack } from "@/data/tracks";
import { SplitWords } from "./SplitWords";

export type ProjectSummaryItem = Omit<
  Dictionary["projectItems"][keyof Dictionary["projectItems"]],
  "detail"
> & { detail?: string[] };

export type PortfolioProject = ProjectSummaryItem & {
  id: number;
  slug: string;
  image: string;
  width: number;
  height: number;
  tracks: PortfolioTrack[];
};

type ProjectsProps = {
  lang: Locale;
  dict: Dictionary["projects"];
  home: Dictionary["home"];
  projects: PortfolioProject[];
  track?: PortfolioTrack;
};

const SURFACES = ["bg-white", "bg-[var(--tile)]", "bg-[#121212] text-[#f6f6f3]"];

export default function Projects({ lang, home, projects, track = "all" }: ProjectsProps) {
  const isRtl = lang === "ar";
  const featured = projects.slice(0, 4);
  const trackQuery = track !== "all" ? `?track=${track}` : "";
  const detailHref = (slug: string) => `/${lang}/projects/${slug}`;

  return (
    <section id="projects" className="px-5 py-24 sm:px-8 lg:px-12 lg:py-40">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:mb-20">
          <h2
            data-anim="words"
            className="font-display text-[clamp(2.6rem,7.4vw,7rem)] font-semibold leading-[0.92] tracking-[-0.05em]"
          >
            <SplitWords text={home.work.heading} />
          </h2>
          <p className="mono-label text-[var(--brand-deep)]" data-anim="">{home.work.tag}</p>
        </div>

        {/* Stacking cards: each pins, the next slides over it */}
        <div className="relative">
          {featured.map((p, i) => {
            const dark = i % 3 === 2;
            return (
              <article
                key={p.slug}
                data-stackcard=""
                className={`stack-card sticky mb-6 overflow-hidden rounded-[28px] border border-[var(--line)] shadow-[0_30px_60px_-40px_rgba(20,20,20,0.35)] lg:mb-10 lg:rounded-[36px] ${SURFACES[i % 3]}`}
                style={{ top: `calc(5.5rem + ${i * 0.9}rem)` }}
              >
                <Link
                  href={detailHref(p.slug)}
                  prefetch={false}
                  data-cursor={home.work.open}
                  aria-label={`${home.work.open}: ${p.name}`}
                  className="grid items-center gap-6 p-5 sm:gap-8 sm:p-8 lg:min-h-[30rem] lg:grid-cols-12 lg:gap-10 lg:p-10"
                >
                  <div className="flex flex-col justify-between gap-6 lg:col-span-5 lg:h-full">
                    <div>
                      <div className="flex items-center gap-4">
                        <span className="font-display text-6xl font-semibold leading-none tracking-tighter text-[var(--brand)] sm:text-7xl">
                          0{i + 1}
                        </span>
                        <span className={`mono-label ${dark ? "text-white/60" : "text-[var(--ink-muted)]"}`}>
                          {p.year} · {p.role}
                        </span>
                      </div>
                      <h3 className="font-display mt-6 text-[clamp(2rem,4.2vw,3.9rem)] font-semibold leading-[0.98] tracking-[-0.04em]">
                        {p.name}
                      </h3>
                      <p className={`mt-3 text-lg font-medium ${dark ? "text-white/80" : "text-[var(--ink)]"}`}>{p.tagline}</p>
                      <p className={`mt-4 max-w-md leading-relaxed ${dark ? "text-white/60" : "text-[var(--ink-secondary)]"}`}>
                        {p.description}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                        {p.tags.slice(0, 4).map((t) => (
                          <li
                            key={t}
                            className={`mono-label rounded-full border px-3 py-1.5 text-[0.62rem] ${dark ? "border-white/20" : "border-[var(--border-strong)]"}`}
                          >
                            {t}
                          </li>
                        ))}
                      </ul>
                      <span className="btn3d btn3d-sm pointer-events-none">
                        {home.work.open}
                        <span aria-hidden="true" className={isRtl ? "-scale-x-100" : ""}>→</span>
                      </span>
                    </div>
                  </div>

                  <div
                    className={`flex items-center justify-center overflow-hidden rounded-[22px] p-2.5 sm:p-4 lg:col-span-7 ${
                      dark
                        ? "bg-white/[0.06] ring-1 ring-white/10"
                        : "bg-[var(--bg)] ring-1 ring-black/5"
                    }`}
                  >
                    <Image
                      src={p.image}
                      alt={`${p.name} — ${p.tagline}`}
                      width={p.width}
                      height={p.height}
                      sizes="(min-width: 1024px) 55vw, 92vw"
                      quality={80}
                      loading="lazy"
                      decoding="async"
                      className="h-auto max-h-[28rem] w-full rounded-[14px] object-contain"
                    />
                  </div>
                </Link>
              </article>
            );
          })}
        </div>

        <div className="mt-10 flex flex-col items-center gap-10 lg:mt-16">
          <Link href={`/${lang}/projects${trackQuery}`} prefetch={false} className="btn3d btn3d-dark">
            {home.work.all}
            <span aria-hidden="true" className={isRtl ? "-scale-x-100" : ""}>→</span>
          </Link>
          <div className="w-full border-t border-[var(--line)] pt-8 text-center">
            <p className="mono-label text-[var(--ink-muted)]">{home.work.logos}</p>
            <ul className="m-0 mt-5 flex list-none flex-wrap items-center justify-center gap-x-8 gap-y-3 p-0">
              {projects.slice(0, 8).map((p) => (
                <li key={p.slug} className="font-display text-xl font-semibold tracking-[-0.03em] text-[var(--ink)]/55 sm:text-2xl">
                  {p.name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
