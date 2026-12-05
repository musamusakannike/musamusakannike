"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import type { PortfolioTrack } from "@/data/tracks";
import { projects as projectsData } from "@/data/projects";
import { useMotion } from "./MotionProvider";
import Magnetic from "./Magnetic";
import Reveal from "./Reveal";

const ExternalIcon = ({ isRtl }: { isRtl: boolean }) => (
  <svg
    className={`w-3.5 h-3.5 ${isRtl ? "me-1 -scale-x-100" : "ms-1"} inline shrink-0`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    aria-hidden="true"
  >
    <path
      d="M7 17L17 7M17 7H7M17 7V17"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export type ProjectSummaryItem = Omit<
  Dictionary["projectItems"][keyof Dictionary["projectItems"]],
  "detail"
> & { detail?: string[] };

type ProjectsProps = {
  lang: Locale;
  dict: Dictionary["projects"];
  projectItems: Record<string, ProjectSummaryItem>;
  track?: PortfolioTrack;
};

export default function Projects({
  lang,
  dict,
  projectItems,
  track = "all",
}: ProjectsProps) {
  const isRtl = lang === "ar";
  const { capabilities, setCursorLabel } = useMotion();
  const [viewMode, setViewMode] = useState<"index" | "grid">("index");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const previewRef = useRef<HTMLDivElement>(null);
  const xToRef = useRef<((v: number) => void) | null>(null);
  const yToRef = useRef<((v: number) => void) | null>(null);

  const relevantProjects = projectsData.filter(
    (p) => track === "all" || p.tracks.includes(track)
  );

  const eyebrowLabel = dict.tag.replace(/^\/\/\s*/, "");
  const enableFollower =
    capabilities.isFinePointer &&
    !capabilities.prefersReducedMotion &&
    viewMode === "index";

  // Setup gsap.quickTo for smooth cursor-tracking project preview
  useEffect(() => {
    if (!enableFollower) {
      xToRef.current = null;
      yToRef.current = null;
      return;
    }

    const follower = previewRef.current;
    if (!follower) return;

    let cancelled = false;
    let cleanup: (() => void) | null = null;

    const timer = window.setTimeout(async () => {
      try {
        const gsapMod = await import("gsap");
        if (cancelled) return;
        const gsap = gsapMod.gsap || gsapMod.default;
        gsap.set(follower, { xPercent: -50, yPercent: -50 });
        const xTo = gsap.quickTo(follower, "x", {
          duration: 0.45,
          ease: "power3.out",
        });
        const yTo = gsap.quickTo(follower, "y", {
          duration: 0.45,
          ease: "power3.out",
        });
        xToRef.current = xTo;
        yToRef.current = yTo;

        cleanup = () => {
          gsap.killTweensOf(follower);
          xToRef.current = null;
          yToRef.current = null;
        };
      } catch {
        // ignore
      }
    }, 80);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cleanup?.();
    };
  }, [enableFollower]);

  const updateFollowerPos = (clientX: number, clientY: number) => {
    if (!enableFollower) return;
    if (xToRef.current && yToRef.current) {
      xToRef.current(clientX);
      yToRef.current(clientY);
    } else if (previewRef.current) {
      previewRef.current.style.transform = `translate3d(${clientX}px, ${clientY}px, 0) translate(-50%, -50%)`;
    }
  };

  const handleListMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    updateFollowerPos(e.clientX, e.clientY);
  };

  return (
    <section
      id="projects"
      className="w-full bg-[#FFFFFF] py-20 lg:py-28 px-5 sm:px-8 lg:px-12 border-b border-[rgba(18,19,22,0.12)]"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex items-center justify-between border-b border-[rgba(18,19,22,0.12)] pb-4 mb-10 lg:mb-14">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#54565B] font-display">
            03 / {eyebrowLabel}
          </span>

          {/* Desktop Index / Grid Toggle */}
          <div
            className="hidden lg:inline-flex items-center rounded-full bg-[#EFECE6] p-1 border border-[rgba(18,19,22,0.1)]"
            role="group"
            aria-label={isRtl ? "طريقة عرض المشاريع" : "Projects layout view"}
          >
            <button
              type="button"
              onClick={() => setViewMode("index")}
              aria-pressed={viewMode === "index"}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                viewMode === "index"
                  ? "bg-[#111214] text-[#F5F4F0]"
                  : "text-[#54565B] hover:text-[#121316]"
              }`}
            >
              {dict.indexView}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-pressed={viewMode === "grid"}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                viewMode === "grid"
                  ? "bg-[#111214] text-[#F5F4F0]"
                  : "text-[#54565B] hover:text-[#121316]"
              }`}
            >
              {dict.gridView}
            </button>
          </div>
        </div>

        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 lg:mb-16">
          <div>
            <h2 className="text-[clamp(1.85rem,3.8vw,3.35rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#121316] font-display">
              {dict.heading}
            </h2>
            <p className="text-[#54565B] text-[clamp(0.975rem,1.1vw,1.0625rem)] leading-[1.7] mt-3 max-w-2xl">
              {dict.subheading}
            </p>
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#686B72] tabular-nums font-display shrink-0">
            {String(relevantProjects.length).padStart(2, "0")}{" "}
            {isRtl ? "مشاريع" : "Projects"}
          </span>
        </Reveal>

        {/* DESKTOP INDEX VIEW (Patrick-inspired editorial rows + cursor preview follower) */}
        <div
          className={viewMode === "index" ? "hidden lg:block relative" : "hidden"}
          onMouseMove={handleListMouseMove}
          onMouseLeave={() => {
            setHoveredIdx(null);
            setCursorLabel(null);
          }}
        >
          <div className="divide-y divide-[rgba(18,19,22,0.12)] border-y border-[rgba(18,19,22,0.12)]">
            {relevantProjects.map((project, index) => {
              const localized =
                projectItems[project.slug as keyof typeof projectItems] ||
                project;
              const isDimmed = hoveredIdx !== null && hoveredIdx !== index;

              return (
                <article
                  key={project.id}
                  onMouseEnter={(e) => {
                    setHoveredIdx(index);
                    updateFollowerPos(e.clientX, e.clientY);
                    setCursorLabel(dict.viewProject);
                  }}
                  onMouseLeave={() => {
                    setCursorLabel(null);
                  }}
                  className={`group py-8 xl:py-9 flex items-center justify-between gap-8 transition-opacity duration-300 ${
                    isDimmed ? "opacity-40" : "opacity-100"
                  }`}
                >
                  <Link
                    href={`/${lang}/projects/${project.slug}`}
                    prefetch={false}
                    className="flex items-baseline gap-7 xl:gap-10 min-w-0 flex-1"
                  >
                    <span className="ghost-index text-[clamp(2.4rem,4vw,3.85rem)] font-bold leading-none tabular-nums font-display shrink-0">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="min-w-0">
                      <h3 className="text-[clamp(1.65rem,3vw,2.85rem)] font-bold leading-tight text-[#121316] font-display transition-transform duration-300 group-hover:translate-x-2 rtl:group-hover:-translate-x-2">
                        {localized.name}
                      </h3>
                      <p className="text-sm text-[#54565B] mt-1.5 flex items-center gap-x-2.5 gap-y-0.5 flex-wrap">
                        <span className="text-[#C2351C] font-semibold">
                          {localized.tagline}
                        </span>
                        <span className="inline-flex items-center gap-2 whitespace-nowrap text-[#54565B]">
                          <span aria-hidden="true" className="text-[#686B72]">
                            ·
                          </span>
                          <span>{localized.role}</span>
                          <span aria-hidden="true" className="text-[#686B72]">
                            ·
                          </span>
                          <span className="tabular-nums">{localized.year}</span>
                        </span>
                      </p>
                    </div>
                  </Link>

                  <div
                    className="flex items-center gap-5 shrink-0"
                    onMouseEnter={() => setCursorLabel(null)}
                    onMouseLeave={() => setCursorLabel(dict.viewProject)}
                  >
                    <div className="hidden xl:flex flex-wrap gap-1.5 max-w-[230px] justify-end">
                      {localized.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[rgba(18,19,22,0.12)] bg-[#F8F7F4] px-3 py-1 text-[11px] font-medium text-[#54565B]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-3">
                      <Link
                        href={`/${lang}/projects/${project.slug}`}
                    prefetch={false}
                        className="rounded-full bg-[#111214] hover:bg-[#D94126] text-[#F5F4F0] px-4 py-2 text-xs font-semibold transition-colors font-display"
                      >
                        {dict.caseStudy}
                      </Link>
                      {localized.links.slice(0, 2).map((link) => (
                        <a
                          key={link.label}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-[#121316] hover:text-[#C2351C] transition-colors inline-flex items-center whitespace-nowrap"
                        >
                          {link.label}
                          <ExternalIcon isRtl={isRtl} />
                        </a>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Floating Cursor Preview Card (desktop fine-pointer only) */}
          {enableFollower && (
            <div
              ref={previewRef}
              aria-hidden="true"
              className="fixed top-0 left-0 z-40 w-[340px] h-[215px] rounded-2xl overflow-hidden border border-[rgba(18,19,22,0.18)] bg-[#EFECE6] shadow-[0_30px_70px_-18px_rgba(18,19,22,0.35)] pointer-events-none select-none"
              style={{
                opacity: hoveredIdx !== null ? 1 : 0,
                transition: "opacity 220ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <div
                className="w-full h-full will-change-transform transition-transform duration-400"
                style={{
                  transform: `translate3d(0, -${(hoveredIdx ?? 0) * 100}%, 0)`,
                  transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                {relevantProjects.map((project) => (
                  <div
                    key={project.id}
                    className="relative w-full h-full shrink-0"
                  >
                    <Image
                      src={project.image}
                      alt=""
                      fill
                      sizes="340px"
                      loading={hoveredIdx !== null ? "eager" : "lazy"}
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* MOBILE / TOUCH ALWAYS + DESKTOP GRID MODE */}
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              : "grid grid-cols-1 md:grid-cols-2 gap-6 lg:hidden"
          }
        >
          {relevantProjects.map((project, index) => {
            const localized =
              projectItems[project.slug as keyof typeof projectItems] || project;
            return (
              <Reveal key={project.id} delay={(index % 3) * 60}>
                <article className="flex flex-col h-full rounded-3xl bg-[#F8F7F4] border border-[rgba(18,19,22,0.12)] overflow-hidden group hover:border-[rgba(18,19,22,0.28)] transition-colors duration-300">
                  <Link
                    href={`/${lang}/projects/${project.slug}`}
                        prefetch={false}
                    className="relative w-full aspect-[16/10] overflow-hidden bg-[#EFECE6] block"
                  >
                    <Image
                      src={project.image}
                      alt={`${localized.name} — ${localized.tagline}`}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      loading="lazy"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-3 start-3 rounded-full bg-[#111214]/85 text-[#F5F4F0] px-2.5 py-1 text-[11px] font-semibold tabular-nums backdrop-blur-xs font-display">
                      {String(index + 1).padStart(2, "0")} · {localized.year}
                    </span>
                  </Link>

                  <div className="flex flex-col gap-3 p-6 flex-1">
                    <div>
                      <h3 className="font-bold text-[#121316] text-xl font-display">
                        <Link
                          href={`/${lang}/projects/${project.slug}`}
                        prefetch={false}
                          className="hover:text-[#C2351C] transition-colors"
                        >
                          {localized.name}
                        </Link>
                      </h3>
                      <p className="text-[#C2351C] text-xs font-semibold mt-0.5">
                        {localized.tagline}
                      </p>
                    </div>

                    <p className="text-[#54565B] text-sm leading-relaxed flex-1">
                      {localized.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {localized.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[rgba(18,19,22,0.12)] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#54565B]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[rgba(18,19,22,0.1)] mt-auto">
                      <Link
                        href={`/${lang}/projects/${project.slug}`}
                        prefetch={false}
                        className="text-xs font-bold text-[#C2351C] hover:text-[#121316] transition-colors uppercase font-display"
                      >
                        {dict.caseStudy}
                      </Link>
                      {localized.links.map((link) => (
                        <a
                          key={link.label}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-[#121316] hover:text-[#C2351C] transition-colors inline-flex items-center"
                        >
                          {link.label}
                          <ExternalIcon isRtl={isRtl} />
                        </a>
                      ))}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* View All Projects Pill */}
        <div className="flex justify-center mt-14">
          <Magnetic>
            <Link
              href={`/${lang}/projects${track && track !== "all" ? `?track=${track}` : ""}`}
              prefetch={false}
              className="inline-flex items-center justify-center rounded-full border border-[rgba(18,19,22,0.22)] bg-[#F8F7F4] hover:bg-[#111214] hover:text-[#F5F4F0] hover:border-[#111214] text-[#121316] font-semibold uppercase text-xs sm:text-sm px-8 py-3.5 transition-colors duration-200 font-display"
            >
              {dict.viewAll}
            </Link>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
