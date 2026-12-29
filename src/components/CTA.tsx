import React from "react";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import { CopyEmailButton, CopyPhoneButton, TimezoneCard } from "./CTAInteractions";
import { SplitWords } from "./SplitWords";

const EMAIL = "musamusakannike@gmail.com";
const PHONE_DISPLAY = "+234 91 3389 6509";
const PHONE_HREF = "tel:+2349133896509";
const WHATSAPP_HREF = "https://wa.me/2349133896509";

const socials = [
  {
    label: "GitHub",
    href: "https://github.com/musamusakannike",
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
      </svg>
    ),
  },
  {
    label: "X / Twitter",
    href: "https://x.com/musa_codes",
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/musa-musa-kannike-02604b418/",
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
];
type CTAProps = {
  lang: Locale;
  dict: Dictionary["cta"];
  home: Dictionary["home"];
};

export default function CTA({ lang, dict, home }: CTAProps) {
  const isRtl = lang === "ar";
  return (
    <section
      id="contact"
      className="relative w-full overflow-hidden rounded-t-[2rem] bg-[#121212] px-5 pb-20 pt-24 text-[#f6f6f3] sm:px-8 lg:rounded-t-[3rem] lg:px-12 lg:pb-28 lg:pt-36"
    >
      <div
        aria-hidden="true"
        data-parallax="0.25"
        className="pointer-events-none absolute -top-48 start-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full rtl:translate-x-1/2"
        style={{
          background:
            "radial-gradient(closest-side, rgba(255,90,31,0.34) 0%, rgba(255,90,31,0.12) 48%, transparent 74%)",
        }}
      />
      <div className="relative mx-auto max-w-7xl">
        <p className="mono-label text-[#ff7a3d]" data-anim="">{dict.tag}</p>
        <h2
          data-anim="words"
          className="font-display mt-6 text-[clamp(3.4rem,13vw,13rem)] font-semibold leading-[0.88] tracking-[-0.055em]"
        >
          <SplitWords text={home.cta.heading} />
        </h2>

        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6" data-anim="">
            <p className="max-w-lg text-lg leading-relaxed text-[#a3a39d] sm:text-xl">{dict.description}</p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a href={`mailto:${EMAIL}`} className="btn3d">
                {dict.sendEmail}
                <span aria-hidden="true" className={isRtl ? "-scale-x-100" : ""}>→</span>
              </a>
              <a
                href={WHATSAPP_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className="btn3d btn3d-whatsapp"
              >
                <svg className="h-4 w-4 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.29-1.65a11.9 11.9 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42Zm-8.45 18.33h-.01a9.89 9.89 0 0 1-5.04-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.86 9.86 0 0 1-1.52-5.27c0-5.46 4.44-9.9 9.91-9.9 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7.01c0 5.46-4.45 9.88-9.91 9.88Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
                </svg>
                {dict.whatsapp}
              </a>
              <CopyEmailButton email={EMAIL} label={dict.copyEmail} copiedLabel={dict.copiedEmail} />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] p-1.5 pe-2">
                <a
                  href={PHONE_HREF}
                  className="inline-flex items-center gap-2.5 rounded-full px-3 py-1.5 text-sm font-medium text-[#f6f6f3] transition-colors hover:text-[var(--brand)]"
                >
                  <svg className="h-4 w-4 shrink-0 text-[var(--brand)]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <span dir="ltr" className="font-mono tracking-wide">{PHONE_DISPLAY}</span>
                </a>
                <span aria-hidden="true" className="h-4 w-px bg-white/15" />
                <CopyPhoneButton
                  phone={PHONE_DISPLAY}
                  ariaLabel={dict.copyPhone}
                  label={dict.copyShort}
                  copiedLabel={dict.copiedShort}
                />
              </div>
            </div>
            <ul className="m-0 mt-8 flex list-none flex-wrap gap-3 p-0">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mono-label inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-[#f6f6f3] transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]"
                  >
                    {s.icon}
                    {s.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/musa-musa-kannike-fullstack-cv.pdf"
                  download
                  className="mono-label inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-[#f6f6f3] transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]"
                >
                  {dict.cv} ↓
                </a>
              </li>
            </ul>
          </div>
          <div className="lg:col-span-5 lg:col-start-8" data-anim="" style={{ "--d": "150ms" } as React.CSSProperties}>
            <TimezoneCard timezoneTitle={dict.timezoneTitle} lagosLabel={dict.lagosLabel} riyadhLabel={dict.riyadhLabel} />
            <p className="mono-label mt-5 inline-flex items-center gap-2 text-[#f6f6f3]">
              <span className="pulse-dot h-2 w-2 rounded-full bg-[var(--brand)]" />
              {dict.availableNow}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
