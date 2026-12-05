"use client";

import React from "react";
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

  const handleLanguageSwitch = () => {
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

  return (
    <>
      <button
        type="button"
        onClick={handleLanguageSwitch}
        className="rounded-full border border-white/15 hover:border-[#FF6B4A] text-[#F5F4F0] hover:text-[#FF6B4A] px-4 py-2.5 text-xs font-semibold transition-colors duration-200"
      >
        {switchToLabel}
      </button>

      <Magnetic strength={5}>
        <button
          type="button"
          onClick={() => scrollTo(0)}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white hover:text-[#111214] text-[#F5F4F0] px-4 py-2.5 text-xs font-semibold transition-colors duration-200 font-display"
        >
          <span aria-hidden="true">↑</span>
          <span>{backToTopLabel}</span>
        </button>
      </Magnetic>
    </>
  );
}
