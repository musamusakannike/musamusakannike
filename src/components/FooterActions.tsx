"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Locale } from "@/app/[lang]/dictionaries";
import { useMotion } from "./MotionProvider";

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
        className="mono-label rounded-full border border-white/15 px-4 py-3 text-[#f6f6f3] transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]"
      >
        {switchToLabel}
      </Link>
      <a
        href="#top"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          scrollTo(0);
        }}
        className="mono-label inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-3 text-[#f6f6f3] transition-colors hover:bg-white hover:text-[#121212]"
      >
        <span aria-hidden="true">↑</span>
        {backToTopLabel}
      </a>
    </>
  );
}
