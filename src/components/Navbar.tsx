"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import {
  PORTFOLIO_TRACKS,
  TRACK_LIST,
  TRACK_DEFINITIONS,
  type PortfolioTrack,
} from "@/data/tracks";
import { useMotion } from "./MotionProvider";
import Magnetic from "./Magnetic";
import useCopyToClipboard from "@/lib/use-copy-to-clipboard";

const EMAIL = "musamusakannike@gmail.com";

type NavbarProps = {
  lang: Locale;
  dict: Dictionary["nav"];
  currentTrack?: PortfolioTrack;
};

export default function Navbar({
  lang,
  dict,
  currentTrack = "all",
}: NavbarProps) {
  const isRtl = lang === "ar";
  const pathname = usePathname();
  const router = useRouter();
  const { scrollTo, capabilities } = useMotion();
  const { copied, copy } = useCopyToClipboard(EMAIL);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");

  const trackDropdownRef = useRef<HTMLDivElement>(null);
  const trackTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const lastYRef = useRef(0);

  const navLinks = [
    { name: dict.about, href: "#about" },
    { name: dict.stack, href: "#stack" },
    { name: dict.projects, href: "#projects" },
    { name: dict.experience, href: "#experience" },
    { name: dict.testimonials, href: "#testimonials" },
  ];

  // Auto-hide floating bar on downward scroll & show on upward scroll
  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y < 90 || trackOpen || mobileOpen) {
        setNavHidden(false);
      } else if (y - lastYRef.current > 10) {
        setNavHidden(true);
      } else if (lastYRef.current - y > 8) {
        setNavHidden(false);
      }
      lastYRef.current = y;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [trackOpen, mobileOpen]);

  // Active section spy
  useEffect(() => {
    const sectionIds = ["about", "stack", "projects", "experience", "testimonials"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: "-40% 0px -45% 0px", threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  // Outside click, Escape restoration, and modal focus containment.
  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (
        trackDropdownRef.current &&
        !trackDropdownRef.current.contains(e.target as Node)
      ) {
        setTrackOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (trackOpen) {
          setTrackOpen(false);
          trackTriggerRef.current?.focus();
        }
        if (mobileOpen) {
          setMobileOpen(false);
          mobileTriggerRef.current?.focus();
        }
      }

      if (e.key === "Tab" && mobileOpen && mobileDrawerRef.current) {
        const focusable = Array.from(
          mobileDrawerRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((element) => element.tabIndex >= 0);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (!mobileDrawerRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [trackOpen, mobileOpen]);

  // Lock background scroll and place keyboard focus inside the open drawer.
  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => {
      mobileDrawerRef.current
        ?.querySelector<HTMLElement>("a[href], button:not([disabled])")
        ?.focus();
    }, 0);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  const trackPrefix =
    currentTrack && currentTrack !== "all" ? `/${currentTrack}` : "";
  const isPortfolioPage =
    pathname === `/${lang}` ||
    pathname === `/${lang}/` ||
    pathname === "/" ||
    PORTFOLIO_TRACKS.some(
      (t) => pathname === `/${lang}/${t}` || pathname === `/${lang}/${t}/`
    );
  const getNavHref = (href: string) =>
    isPortfolioPage ? href : `/${lang}${trackPrefix}${href}`;

  const handleNavClick = (href: string) => {
    const restoreFocus = mobileOpen;
    setMobileOpen(false);
    setTrackOpen(false);
    if (restoreFocus) mobileTriggerRef.current?.focus();

    if (isPortfolioPage) {
      scrollTo(href);
      return;
    }
    router.push(getNavHref(href));
  };

  const handleAnchorClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      setMobileOpen(false);
      return;
    }
    event.preventDefault();
    handleNavClick(href);
  };

  const getLanguagePath = (targetLang: Locale) => {
    let newPath = pathname;
    if (newPath.startsWith(`/${lang}`)) {
      newPath = `/${targetLang}${newPath.slice(lang.length + 1)}`;
    } else {
      newPath = `/${targetLang}${newPath}`;
    }
    return newPath.startsWith(`/${targetLang}`) ? newPath : `/${targetLang}`;
  };

  const handleLanguageSwitch = (targetLang: Locale) => {
    setMobileOpen(false);
    document.cookie = `NEXT_LOCALE=${targetLang}; path=/; max-age=31536000; SameSite=Lax`;
    router.push(
      `${getLanguagePath(targetLang)}${window.location.search}${window.location.hash}`
    );
  };

  const shortTrackLabel = isRtl
    ? TRACK_DEFINITIONS[currentTrack]?.shortLabelAr || "الكل"
    : TRACK_DEFINITIONS[currentTrack]?.shortLabelEn || "All";

  return (
    <>
      <a href="#main-content" className="skip-link">
        {dict.skipToContent}
      </a>

      <header
        className="fixed top-3 sm:top-4 inset-x-0 z-50 px-3 sm:px-6 lg:px-8 pointer-events-none transition-transform duration-500"
        style={{
          transform:
            navHidden && !capabilities.prefersReducedMotion
              ? "translate3d(0, -135%, 0)"
              : "translate3d(0, 0, 0)",
          transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
          {/* Start Pill: Brand */}
          <Link
            href={currentTrack !== "all" ? `/${lang}/${currentTrack}` : `/${lang}`}
            prefetch={false}
            className={`pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-[rgba(18,19,22,0.14)] bg-white/95 xl:bg-white/90 px-2.5 py-1.5 pe-3.5 transition-shadow duration-300 ${
              scrolled ? "shadow-[0_8px_30px_-12px_rgba(18,19,22,0.18)]" : "shadow-sm"
            } xl:backdrop-blur-md`}
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#111214] text-xs font-bold text-[#FF6B4A] font-display shrink-0">
              MK
            </span>
            <span className="text-[13px] sm:text-sm font-bold text-[#121316] whitespace-nowrap font-display">
              {isRtl ? "موسى كانيكي" : "Musa Kannike"}
            </span>
          </Link>

          {/* Center Pill: Navigation + Track Switcher (Desktop) */}
          <nav
            aria-label={isRtl ? "التنقل الرئيسي" : "Main navigation"}
            className={`pointer-events-auto hidden xl:flex items-center gap-0.5 rounded-full border border-[rgba(18,19,22,0.14)] bg-white/90 px-2 py-1.5 backdrop-blur-md transition-shadow duration-300 ${
              scrolled ? "shadow-[0_8px_30px_-12px_rgba(18,19,22,0.18)]" : "shadow-sm"
            }`}
          >
            {navLinks.map((link) => {
              const isActive = activeSection === link.href;
              return (
                <Link
                  key={link.href}
                  href={getNavHref(link.href)}
                  prefetch={false}
                  onClick={(event) => handleAnchorClick(event, link.href)}
                  className={`rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-200 ${
                    isActive
                      ? "bg-[#111214] text-[#F5F4F0]"
                      : "text-[#54565B] hover:text-[#121316] hover:bg-[#EFECE6]/70"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            <span
              className="mx-1 h-4 w-px bg-[rgba(18,19,22,0.14)]"
              aria-hidden="true"
            />

            {/* Track dropdown */}
            <div className="relative" ref={trackDropdownRef}>
              <button
                ref={trackTriggerRef}
                type="button"
                onClick={() => setTrackOpen((v) => !v)}
                aria-expanded={trackOpen}
                aria-controls="track-navigation"
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold text-[#121316] bg-[#EFECE6]/80 hover:bg-[#EFECE6] whitespace-nowrap transition-colors"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#D94126] shrink-0" />
                <span>{shortTrackLabel}</span>
                <svg
                  className={`h-3.5 w-3.5 text-[#54565B] transition-transform duration-200 ${
                    trackOpen ? "rotate-180" : ""
                  }`}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {trackOpen && (
                <div
                  id="track-navigation"
                  className={`absolute top-full mt-2 ${
                    isRtl ? "left-0" : "right-0"
                  } w-52 rounded-2xl border border-[rgba(18,19,22,0.14)] bg-white p-1.5 shadow-[0_20px_45px_-16px_rgba(18,19,22,0.22)] z-50 flex flex-col gap-0.5`}
                >
                  {TRACK_LIST.map((t) => {
                    const isActive = currentTrack === t.id;
                    return (
                      <Link
                        key={t.id}
                        href={t.path(lang)}
                        prefetch={false}
                        onClick={() => setTrackOpen(false)}
                        className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                          isActive
                            ? "bg-[#111214] text-[#F5F4F0]"
                            : "text-[#54565B] hover:bg-[#EFECE6]/70 hover:text-[#121316]"
                        }`}
                      >
                        <span>{isRtl ? t.labelAr : t.labelEn}</span>
                        {isActive && (
                          <span className="text-[#FF6B4A]" aria-hidden="true">
                            ●
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* End Pill: Actions (Desktop) */}
          <div
            className={`pointer-events-auto hidden xl:flex items-center gap-1.5 rounded-full border border-[rgba(18,19,22,0.14)] bg-white/90 p-1.5 backdrop-blur-md transition-shadow duration-300 ${
              scrolled ? "shadow-[0_8px_30px_-12px_rgba(18,19,22,0.18)]" : "shadow-sm"
            }`}
          >
            <Link
              href={getLanguagePath(dict.targetLang as Locale)}
              prefetch={false}
              onClick={(event) => {
                if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                  event.preventDefault();
                  handleLanguageSwitch(dict.targetLang as Locale);
                }
              }}
              aria-label={isRtl ? `التبديل إلى ${dict.switchTo}` : `Switch to ${dict.switchTo}`}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#54565B] hover:text-[#121316] hover:bg-[#EFECE6]/70 whitespace-nowrap transition-colors"
            >
              <svg
                className="h-3.5 w-3.5 text-[#C2351C] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <span>{dict.switchTo}</span>
            </Link>

            <button
              type="button"
              onClick={() => void copy()}
              className="hidden xl:inline-flex items-center gap-1.5 rounded-full bg-[#EFECE6]/80 hover:bg-[#EFECE6] px-3 py-1.5 text-xs font-semibold text-[#121316] whitespace-nowrap transition-colors"
              aria-label={`${dict.copyEmail}: ${EMAIL}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full transition-colors ${
                  copied ? "bg-emerald-600" : "bg-[#D94126]"
                }`}
              />
              <span aria-live="polite">{copied ? dict.copied : dict.copyEmail}</span>
            </button>

            <Magnetic strength={6}>
              <Link
                href={getNavHref("#contact")}
                prefetch={false}
                onClick={(event) => handleAnchorClick(event, "#contact")}
                className="inline-flex items-center justify-center rounded-full bg-[#111214] hover:bg-[#D94126] text-[#F5F4F0] px-4 py-1.5 text-xs font-semibold uppercase whitespace-nowrap transition-colors duration-200 font-display"
              >
                {dict.hireMe}
              </Link>
            </Magnetic>
          </div>

          {/* Mobile Controls */}
          <div className="pointer-events-auto xl:hidden flex items-center gap-2">
            <Link
              href={getLanguagePath(dict.targetLang as Locale)}
              prefetch={false}
              onClick={(event) => {
                if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                  event.preventDefault();
                  handleLanguageSwitch(dict.targetLang as Locale);
                }
              }}
              aria-label={isRtl ? `التبديل إلى ${dict.switchTo}` : `Switch to ${dict.switchTo}`}
              className="rounded-full border border-[rgba(18,19,22,0.14)] bg-white/95 px-3 py-2 text-xs font-semibold text-[#121316] shadow-sm"
            >
              {dict.switchTo}
            </Link>

            <button
              ref={mobileTriggerRef}
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? dict.menuClose : dict.menuOpen}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200 shadow-sm font-display ${
                mobileOpen
                  ? "bg-[#D94126] text-white"
                  : "bg-[#111214] text-[#F5F4F0]"
              }`}
            >
              <span>{mobileOpen ? dict.menuClose : dict.menuOpen}</span>
              <span aria-hidden="true" className="text-sm leading-none">
                {mobileOpen ? "×" : "+"}
              </span>
            </button>
          </div>
        </div>
      </header>

      <noscript>
        <style>{`[aria-controls="mobile-nav-drawer"]{display:none!important}`}</style>
        <nav
          aria-label={isRtl ? "روابط التنقل" : "Navigation links"}
          className="mx-3 mt-20 flex flex-wrap gap-2 rounded-2xl bg-[#111214] p-4 xl:hidden"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={getNavHref(link.href)}
              className="rounded-full border border-white/20 px-3 py-2 text-xs font-semibold text-[#F5F4F0]"
            >
              {link.name}
            </a>
          ))}
          <a
            href={getNavHref("#contact")}
            className="rounded-full bg-[#FF6B4A] px-3 py-2 text-xs font-bold text-[#111214]"
          >
            {dict.hireMe}
          </a>
        </nav>
      </noscript>

      {/* Mobile Scrim Overlay */}
      <div
        aria-hidden="true"
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-40 bg-[#111214]/55 transition-opacity duration-300 xl:hidden ${
          mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Mobile Morph Drawer Sheet */}
      <div
        ref={mobileDrawerRef}
        id="mobile-nav-drawer"
        role="dialog"
        aria-modal={mobileOpen ? "true" : undefined}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        aria-label={isRtl ? "قائمة التنقل" : "Navigation menu"}
        className={`fixed top-18 inset-x-3 sm:inset-x-6 z-50 rounded-3xl bg-[#111214] text-[#F5F4F0] border border-white/15 p-5 sm:p-6 shadow-2xl max-h-[calc(100dvh-5.5rem)] overflow-y-auto transition-all duration-300 xl:hidden ${
          mobileOpen
            ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
            : "opacity-0 -translate-y-3 scale-[0.98] pointer-events-none"
        }`}
        style={{
          transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <div className="flex flex-col gap-5">
          {/* Primary Section Links */}
          <nav className="flex flex-col divide-y divide-white/10">
            {navLinks.map((link, idx) => (
              <Link
                key={link.href}
                href={getNavHref(link.href)}
                prefetch={false}
                tabIndex={mobileOpen ? 0 : -1}
                onClick={(event) => handleAnchorClick(event, link.href)}
                className="flex items-center justify-between py-3.5 text-lg font-semibold text-start text-[#F5F4F0] hover:text-[#FF6B4A] transition-colors font-display"
              >
                <span>{link.name}</span>
                <span className="text-xs text-[#A8AAB0] tabular-nums">
                  0{idx + 1}
                </span>
              </Link>
            ))}
          </nav>

          {/* Specialty Track Grid */}
          <div className="pt-2">
            <span className="block text-[11px] font-semibold uppercase tracking-widest text-[#A8AAB0] mb-2.5 font-display">
              {dict.tracksLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {TRACK_LIST.map((t) => {
                const isActive = currentTrack === t.id;
                return (
                  <Link
                    key={t.id}
                    tabIndex={mobileOpen ? 0 : -1}
                    href={t.path(lang)}
                    prefetch={false}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-xl px-3 py-2.5 text-xs font-semibold text-center transition-colors border ${
                      isActive
                        ? "bg-[#FF6B4A] text-[#111214] border-[#FF6B4A]"
                        : "bg-white/5 text-[#F5F4F0] border-white/10 hover:bg-white/10"
                    }`}
                  >
                    {isRtl ? t.shortLabelAr : t.shortLabelEn}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Drawer CTAs */}
          <div className="flex flex-col gap-2.5 pt-2 border-t border-white/10">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => void copy()}
                className="rounded-full border border-white/20 bg-white/5 px-4 py-3 text-xs font-semibold text-[#F5F4F0] hover:bg-white/10 transition-colors"
              >
                <span aria-live="polite">
                  {copied ? dict.copied : `${dict.copyEmail} Email`}
                </span>
              </button>
              <a
                tabIndex={mobileOpen ? 0 : -1}
                href="/musa-musa-kannike-fullstack-cv.pdf"
                download
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/5 px-4 py-3 text-xs font-semibold text-[#F5F4F0] hover:bg-white/10 transition-colors"
              >
                {dict.downloadCv}
              </a>
            </div>
            <Link
              href={getNavHref("#contact")}
              prefetch={false}
              tabIndex={mobileOpen ? 0 : -1}
              onClick={(event) => handleAnchorClick(event, "#contact")}
              className="w-full rounded-full bg-[#FF6B4A] text-[#111214] py-3.5 text-sm font-bold uppercase font-display text-center"
            >
              {dict.hireMe}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
