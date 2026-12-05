"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import { TRACK_LIST, type PortfolioTrack } from "@/data/tracks";
import { useMotion } from "./MotionProvider";
import Magnetic from "./Magnetic";

type FooterProps = {
  lang: Locale;
  dict: Dictionary["footer"];
  navDict: Dictionary["nav"];
  currentTrack?: PortfolioTrack;
  isStandalone?: boolean;
};

export default function Footer({
  lang,
  dict,
  navDict,
  currentTrack = "all",
  isStandalone = false,
}: FooterProps) {
  const isRtl = lang === "ar";
  const pathname = usePathname();
  const router = useRouter();
  const { scrollTo } = useMotion();

  const trackPrefix =
    currentTrack && currentTrack !== "all" ? `/${currentTrack}` : "";

  const handleLanguageSwitch = (targetLang: Locale) => {
    document.cookie = `NEXT_LOCALE=${targetLang}; path=/; max-age=31536000; SameSite=Lax`;
    let newPath = pathname;
    if (newPath.startsWith(`/${lang}`)) {
      newPath = `/${targetLang}${newPath.slice(lang.length + 1)}`;
    } else {
      newPath = `/${targetLang}${newPath}`;
    }
    if (!newPath.startsWith(`/${targetLang}`)) {
      newPath = `/${targetLang}`;
    }
    router.push(newPath);
  };

  const footerLinks = [
    {
      title: isRtl ? "المسارات" : "Specialties",
      links: TRACK_LIST.map((t) => ({
        name: isRtl ? t.labelAr : t.labelEn,
        href: t.path(lang),
        external: false,
      })),
    },
    {
      title: dict.navTitle,
      links: [
        { name: navDict.about, href: `/${lang}${trackPrefix}#about`, external: false },
        { name: navDict.stack, href: `/${lang}${trackPrefix}#stack`, external: false },
        { name: navDict.projects, href: `/${lang}${trackPrefix}#projects`, external: false },
        { name: navDict.experience, href: `/${lang}${trackPrefix}#experience`, external: false },
        { name: navDict.testimonials, href: `/${lang}${trackPrefix}#testimonials`, external: false },
      ],
    },
    {
      title: dict.projectsTitle,
      links: [
        { name: "Terrachow", href: "https://www.terrachow.com/", external: true },
        { name: "360Gadgets Africa", href: "https://360gadgetsafrica.com/", external: true },
        { name: "A1 Info Tech", href: "https://www.a1info.tech/", external: true },
        { name: "GlamConnect", href: "https://glam-sync-mvp.vercel.app/", external: true },
        { name: "Cloudstech", href: "https://www.cloudstech.org/", external: true },
        { name: "SabiLearn", href: "https://www.sabilearn.online", external: true },
        { name: "Quranic", href: "https://quranic.expo.app", external: true },
      ],
    },
    {
      title: dict.connectTitle,
      links: [
        { name: "GitHub", href: "https://github.com/musamusakannike", external: true },
        { name: "X / Twitter", href: "https://x.com/musa_codes", external: true },
        { name: "LinkedIn", href: "https://www.linkedin.com/in/musa-musa-kannike-02604b418/", external: true },
        { name: "Email", href: "mailto:musamusakannike@gmail.com", external: true },
      ],
    },
  ];

  return (
    <footer
      className={`bg-[#111214] text-[#F5F4F0] pt-14 pb-10 px-5 sm:px-8 lg:px-12 border-t border-white/10 w-full ${
        isStandalone ? "rounded-t-[2rem] lg:rounded-t-[3rem]" : ""
      }`}
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        {/* Columns Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-10 lg:gap-6">
          {/* Brand Column */}
          <div className="sm:col-span-2 flex flex-col items-start gap-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#FF6B4A] flex items-center justify-center shrink-0">
                <span className="text-[#111214] font-bold text-sm font-display">
                  MK
                </span>
              </div>
              <div>
                <p className="font-bold text-[#F5F4F0] text-base leading-tight font-display">
                  {isRtl ? "موسى موسى كانيكي" : "Musa Musa Kannike"}
                </p>
                <p className="text-[#FF6B4A] text-xs font-semibold uppercase tracking-widest font-display mt-0.5">
                  {isRtl ? "كودياك" : "Codiac"}
                </p>
              </div>
            </div>

            <p className="text-[#A8AAB0] text-sm leading-relaxed max-w-xs">
              {dict.tagline}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href="/musa-musa-kannike-fullstack-cv.pdf"
                download
                className="rounded-full bg-white/10 hover:bg-[#FF6B4A] hover:text-[#111214] text-[#F5F4F0] px-5 py-2.5 text-xs font-semibold uppercase transition-colors duration-200 font-display"
              >
                {dict.downloadCv}
              </a>

              <button
                type="button"
                onClick={() => handleLanguageSwitch(navDict.targetLang as Locale)}
                className="rounded-full border border-white/15 hover:border-[#FF6B4A] text-[#F5F4F0] hover:text-[#FF6B4A] px-4 py-2.5 text-xs font-semibold transition-colors duration-200"
              >
                {navDict.switchTo}
              </button>

              <Magnetic strength={5}>
                <button
                  type="button"
                  onClick={() => scrollTo(0)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white hover:text-[#111214] text-[#F5F4F0] px-4 py-2.5 text-xs font-semibold transition-colors duration-200 font-display"
                >
                  <span aria-hidden="true">↑</span>
                  <span>{dict.backToTop}</span>
                </button>
              </Magnetic>
            </div>
          </div>

          {/* Link Columns */}
          {footerLinks.map((section) => (
            <div key={section.title} className="flex flex-col items-start">
              <h3 className="font-semibold text-[#F5F4F0] text-xs uppercase tracking-widest mb-4 font-display">
                {section.title}
              </h3>
              <ul className="flex flex-col gap-1 w-full p-0 m-0 list-none">
                {section.links.map((link) => (
                  <li key={link.name}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                        rel={
                          link.href.startsWith("mailto:")
                            ? undefined
                            : "noopener noreferrer"
                        }
                        aria-label={`${link.name} (opens in new tab)`}
                        className="inline-flex items-center min-h-[28px] py-0.5 text-[#A8AAB0] hover:text-[#FF6B4A] transition-colors duration-200 text-sm"
                      >
                        {link.name}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        prefetch={false}
                        className="inline-flex items-center min-h-[28px] py-0.5 text-[#A8AAB0] hover:text-[#FF6B4A] transition-colors duration-200 text-sm"
                      >
                        {link.name}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Monumental Edge-to-Edge Wordmark (Patrick/Decker finale) */}
        <div className="pt-4 border-t border-white/10 overflow-hidden select-none">
          <p
            aria-hidden="true"
            className="text-[clamp(3.75rem,14.5vw,13rem)] font-bold leading-[0.88] tracking-[-0.04em] text-[#F5F4F0]/95 font-display text-center sm:text-start"
          >
            {dict.wordmark}
          </p>
        </div>

        {/* Legal Row */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-4 border-t border-white/10 text-[#A8AAB0] text-xs sm:text-sm">
          <p className="text-center md:text-start">
            © {new Date().getFullYear()} {dict.rights}
          </p>
          <p className="text-center">
            {dict.builtWith}{" "}
            <a
              href="https://www.a1info.tech/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#FF6B4A] underline underline-offset-4 hover:text-white transition-colors"
            >
              A1 info tech
            </a>{" "}
            {dict.uiInspiration}
          </p>
        </div>
      </div>
    </footer>
  );
}
