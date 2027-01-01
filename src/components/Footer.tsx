import React from "react";
import Link from "next/link";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import { TRACK_LIST, type PortfolioTrack } from "@/data/tracks";
import FooterActions from "./FooterActions";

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
  const trackPrefix =
    currentTrack && currentTrack !== "all" ? `/${currentTrack}` : "";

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
        { name: "360Gadgets Africa", href: "https://360gadgetsafrica.com/", external: true },
        { name: "Africlana", href: "https://app.africlana.com/", external: true },
        { name: "Cloudstech", href: "https://www.cloudstech.org/", external: true },
        { name: "Terrachow", href: "https://www.terrachow.com/", external: true },
        { name: "A1 Info Tech", href: "https://www.a1info.tech/", external: true },
        { name: "GlamConnect", href: "https://glam-sync-mvp.vercel.app/", external: true },
        { name: "SabiLearn", href: "https://www.sabilearn.online", external: true },
        { name: "Quranic", href: "https://quranic.expo.app", external: true },
        { name: "Turaki", href: "https://turaki.codiac.online", external: true },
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

  const wordmark = isRtl ? "كانيكي." : "kannike.";

  return (
    <footer
      className={`w-full bg-[#121212] px-5 pb-8 text-[#f6f6f3] sm:px-8 lg:px-12 ${
        isStandalone ? "rounded-t-[2rem] pt-16 lg:rounded-t-[3rem]" : "border-t border-white/10 pt-16"
      }`}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-14">
        <div className="grid grid-cols-2 gap-10 lg:grid-cols-12 lg:gap-6">
          <div className="col-span-2 flex flex-col items-start gap-5 lg:col-span-4">
            <p className="font-display text-2xl font-semibold tracking-[-0.03em]">
              {isRtl ? "موسى كانيكي" : "musa kannike"}
              <span className="text-[var(--brand)]">.</span>
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-[#a3a39d]">{dict.tagline}</p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a href="/musa-musa-kannike-fullstack-cv.pdf" download className="btn3d btn3d-sm">
                {dict.downloadCv}
              </a>
              <FooterActions
                lang={lang}
                targetLang={navDict.targetLang as Locale}
                switchToLabel={navDict.switchTo}
                backToTopLabel={dict.backToTop}
              />
            </div>
          </div>

          {footerLinks.map((section) => (
            <div key={section.title} className={`flex flex-col items-start lg:col-span-2`}>
              <h3 className="mono-label mb-4 text-[#f6f6f3]/50">{section.title}</h3>
              <ul className="m-0 flex w-full list-none flex-col gap-1 p-0">
                {section.links.map((link) => (
                  <li key={link.name}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                        rel={link.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                        className="link-u inline-flex min-h-[28px] items-center py-0.5 text-[15px] text-[#f6f6f3] transition-colors hover:text-[var(--brand)]"
                      >
                        {link.name}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        prefetch={false}
                        className="link-u inline-flex min-h-[28px] items-center py-0.5 text-[15px] text-[#f6f6f3] transition-colors hover:text-[var(--brand)]"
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

        {/* Monumental wordmark */}
        <div className="select-none overflow-hidden border-t border-white/10 pt-6">
          <p
            aria-hidden="true"
            data-parallax="-0.05"
            className="font-display text-center text-[clamp(4.5rem,22vw,22rem)] font-semibold leading-[0.82] tracking-[-0.06em] text-[#f6f6f3]"
          >
            {wordmark.slice(0, -1)}
            <span className="text-[var(--brand)]">.</span>
          </p>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#a3a39d] sm:text-sm md:flex-row">
          <p className="text-center md:text-start">© {new Date().getFullYear()} {dict.rights}</p>
          <p className="text-center">
            {dict.builtWith}{" "}
            <a href="https://www.a1info.tech/" target="_blank" rel="noopener noreferrer" className="text-[var(--brand)] underline underline-offset-4 hover:text-white">
              A1 info tech
            </a>{" "}
            {dict.uiInspiration}
          </p>
        </div>
      </div>
    </footer>
  );
}
