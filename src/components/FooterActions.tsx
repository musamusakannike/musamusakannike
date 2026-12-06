"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Locale } from "@/app/[lang]/dictionaries";
import { useMotion } from "./MotionProvider";
import Magnetic from "./Magnetic";

export default function FooterActions({
  lang,
  targetLang,
  switchToLabel,
  backToTopLabel,
}: {
  lang: Locale;
  targetLang: Locale;
  switchToLabel: string;
  backToTopLabel: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { scrollTo } = useMotion();

  let languagePath = pathname;
  if (languagePath.startsWith(`/${lang}`)) {
    languagePath = `/${targetLang}${languagePath.slice(lang.length + 1)}`;
  } else {
    languagePath = `/${targetLang}${languagePath}`;
  }
  if (!languagePath.startsWith(`/${targetLang}`)) languagePath = `/${targetLang}`;

  return (
    <>
      <Link
        href={languagePath}
        prefetch={false}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          document.cookie = `NEXT_LOCALE=${targetLang}; path=/; max-age=31536000; SameSite=Lax`;
          router.push(`${languagePath}${window.location.search}${window.location.hash}`);
        }}
        className="rounded-full border border-white/15 hover:border-[#FF6B4A] text-[#F5F4F0] hover:text-[#FF6B4A] px-4 py-2.5 text-xs font-semibold transition-colors duration-200"
      >
        {switchToLabel}
      </Link>

      <Magnetic strength={5}>
        <a
          href="#top"
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            scrollTo(0);
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white hover:text-[#111214] text-[#F5F4F0] px-4 py-2.5 text-xs font-semibold transition-colors duration-200 font-display"
        >
          <span aria-hidden="true">↑</span>
          <span>{backToTopLabel}</span>
        </a>
      </Magnetic>
    </>
  );
}
