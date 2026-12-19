"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import { PORTFOLIO_TRACKS, TRACK_LIST, type PortfolioTrack } from "@/data/tracks";
import { useMotion } from "./MotionProvider";

type NavbarProps = {
  lang: Locale;
  dict: Dictionary["nav"];
  currentTrack?: PortfolioTrack;
};

const SECTION_IDS = ["about", "stack", "projects", "experience", "testimonials"];

export default function Navbar({ lang, dict, currentTrack = "all" }: NavbarProps) {
  const isRtl = lang === "ar";
  const pathname = usePathname();
  const router = useRouter();
  const { scrollTo, capabilities } = useMotion();

  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }
  const lastY = useRef(0);
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  }, [open]);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const trackPrefix = currentTrack !== "all" ? `/${currentTrack}` : "";
  const isPortfolioPage =
    pathname === `/${lang}` ||
    pathname === `/${lang}/` ||
    pathname === "/" ||
    PORTFOLIO_TRACKS.some((t) => pathname === `/${lang}/${t}` || pathname === `/${lang}/${t}/`);

  const links = [
    { name: dict.about, href: "#about" },
    { name: dict.stack, href: "#stack" },
    { name: dict.projects, href: "#projects" },
    { name: dict.experience, href: "#experience" },
    { name: dict.testimonials, href: "#testimonials" },
  ];
  const hrefFor = (h: string) => (isPortfolioPage ? h : `/${lang}${trackPrefix}${h}`);

  /* auto-hide on scroll down, show on scroll up */
  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y < 90 || openRef.current) setHidden(false);
      else if (y - lastY.current > 10) setHidden(true);
      else if (lastY.current - y > 8) setHidden(false);
      lastY.current = y;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* scroll-spy */
  useEffect(() => {
    const els = SECTION_IDS.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-40% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  /* menu: lock scroll, Escape, focus trap */
  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const t = window.setTimeout(() => panelRef.current?.querySelector<HTMLElement>("a[href]")?.focus(), 350);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
      if (e.key === "Tab" && panelRef.current) {
        const f = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")
        );
        const all = [triggerRef.current, ...f].filter(Boolean) as HTMLElement[];
        const first = all[0];
        const last = all[all.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.documentElement.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);


  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setOpen(false);
    if (isPortfolioPage) window.setTimeout(() => scrollTo(href), open ? 450 : 0);
    else router.push(hrefFor(href));
  };

  const switchLang = () => {
    const target = dict.targetLang as Locale;
    let p = pathname.startsWith(`/${lang}`) ? `/${target}${pathname.slice(lang.length + 1)}` : `/${target}${pathname}`;
    if (!p.startsWith(`/${target}`)) p = `/${target}`;
    document.cookie = `NEXT_LOCALE=${target}; path=/; max-age=31536000; SameSite=Lax`;
    setOpen(false);
    router.push(`${p}${window.location.search}${window.location.hash}`);
  };

  const homeHref = currentTrack !== "all" ? `/${lang}/${currentTrack}` : `/${lang}`;

  return (
    <>
      <a href="#main-content" className="skip-link">{dict.skipToContent}</a>

      <header
        className="fixed inset-x-0 top-0 z-[70] transition-transform duration-500"
        style={{
          transform: hidden && !open && !capabilities.prefersReducedMotion ? "translate3d(0,-110%,0)" : "translate3d(0,0,0)",
          transitionTimingFunction: "cubic-bezier(0.22,1,0.36,1)",
        }}
      >
        <div
          className={`flex items-center justify-between gap-3 px-5 py-4 transition-[background-color,box-shadow] duration-300 sm:px-8 lg:px-12 ${
            scrolled && !open ? "nav-scrolled" : ""
          }`}
        >
          <Link
            href={homeHref}
            prefetch={false}
            className={`font-display text-xl font-semibold tracking-[-0.04em] transition-colors sm:text-2xl ${open ? "text-[#f6f6f3]" : "text-[var(--ink)]"}`}
          >
            {isRtl ? "موسى كانيكي" : "musa kannike"}
            <span className="text-[var(--brand)]">.</span>
          </Link>

          <nav aria-label={isRtl ? "التنقل الرئيسي" : "Main navigation"} className="hidden items-center gap-1 xl:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={hrefFor(l.href)}
                prefetch={false}
                onClick={(e) => go(e, l.href)}
                className={`mono-label relative px-3 py-2 transition-colors ${
                  open ? "text-[#f6f6f3]/70" : active === l.href ? "text-[var(--ink)]" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {l.name}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-3 -bottom-px h-[2px] origin-left bg-[var(--brand)] transition-transform duration-500 ${
                    active === l.href && !open ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={switchLang}
              className={`mono-label hidden rounded-full border px-3.5 py-2.5 transition-colors sm:inline-block ${
                open
                  ? "border-white/20 text-[#f6f6f3] hover:border-[var(--brand)]"
                  : "border-[var(--border-strong)] text-[var(--ink)] hover:border-[var(--brand)] hover:text-[var(--brand-deep)]"
              }`}
            >
              {dict.switchTo}
            </button>
            <a
              href={hrefFor("#contact")}
              onClick={(e) => go(e, "#contact")}
              className="btn3d btn3d-sm hidden sm:inline-flex"
            >
              {dict.hireMe}
            </a>
            <button
              ref={triggerRef}
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((v) => !v)}
              className={`mono-label inline-flex items-center gap-2.5 rounded-full border px-4 py-2.5 transition-colors ${
                open
                  ? "border-white/25 bg-white/10 text-[#f6f6f3]"
                  : "border-[var(--border-strong)] bg-white text-[var(--ink)] hover:border-[var(--brand)]"
              }`}
            >
              {open ? dict.menuClose : dict.menuOpen}
              <span aria-hidden="true" className={`relative block h-3 w-3 transition-transform duration-500 ${open ? "rotate-45" : ""}`}>
                <span className="absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-current" />
                <span className="absolute inset-y-0 start-1/2 w-[1.5px] -translate-x-1/2 bg-[var(--brand)]" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen menu */}
      <div
        id="site-menu"
        ref={panelRef}
        data-open={open}
        data-lenis-prevent=""
        role="dialog"
        aria-modal="true"
        aria-label={dict.menuOpen}
        className="menu-panel fixed inset-0 z-[60] overflow-y-auto bg-[#121212] px-5 pb-10 pt-28 text-[#f6f6f3] sm:px-8 lg:px-12"
      >
        <div className="mx-auto grid min-h-full max-w-7xl gap-12 lg:grid-cols-12">
          <nav className="lg:col-span-7" aria-label={dict.menuOpen}>
            <ul className="m-0 flex list-none flex-col p-0">
              {links.map((l, i) => (
                <li key={l.href} className="menu-item border-b border-white/10" style={{ "--i": i } as React.CSSProperties}>
                  <Link
                    href={hrefFor(l.href)}
                    prefetch={false}
                    onClick={(e) => go(e, l.href)}
                    tabIndex={open ? 0 : -1}
                    className="group flex items-baseline gap-5 py-3 sm:py-4"
                  >
                    <span className="mono-label w-8 text-[var(--brand)]">0{i + 1}</span>
                    <span className="font-display text-[clamp(2.2rem,6.6vw,5.5rem)] font-semibold leading-none tracking-[-0.045em] transition-[translate,color] duration-500 group-hover:translate-x-3 group-hover:text-[var(--brand)] rtl:group-hover:-translate-x-3">
                      {l.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-10 lg:col-span-4 lg:col-start-9">
            <div className="menu-item" style={{ "--i": 5 } as React.CSSProperties}>
              <p className="mono-label mb-4 text-[#f6f6f3]/50">{dict.tracksLabel}</p>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {TRACK_LIST.map((t) => (
                  <li key={t.id}>
                    <Link
                      href={t.path(lang)}
                      prefetch={false}
                      tabIndex={open ? 0 : -1}
                      onClick={() => setOpen(false)}
                      className={`mono-label inline-block rounded-full border px-4 py-2.5 transition-colors ${
                        currentTrack === t.id
                          ? "border-[var(--brand)] bg-[var(--brand)] text-white"
                          : "border-white/20 hover:border-[var(--brand)]"
                      }`}
                    >
                      {isRtl ? t.labelAr : t.labelEn}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="menu-item flex flex-wrap gap-3" style={{ "--i": 6 } as React.CSSProperties}>
              <a href="/musa-musa-kannike-fullstack-cv.pdf" download tabIndex={open ? 0 : -1} className="btn3d btn3d-sm">
                {dict.downloadCv}
              </a>
              <button type="button" tabIndex={open ? 0 : -1} onClick={switchLang} className="btn3d btn3d-light btn3d-sm">
                {dict.switchTo}
              </button>
            </div>

            <div className="menu-item" style={{ "--i": 7 } as React.CSSProperties}>
              <p className="mono-label mb-3 text-[#f6f6f3]/50">Email</p>
              <a
                href="mailto:musamusakannike@gmail.com"
                tabIndex={open ? 0 : -1}
                dir="ltr"
                className="link-u font-display text-xl font-medium sm:text-2xl"
              >
                musamusakannike@gmail.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
