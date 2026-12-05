"use client";

import React from "react";
import Link from "next/link";
import { TRACK_LIST, type PortfolioTrack } from "@/data/tracks";
import type { Locale } from "@/app/[lang]/dictionaries";

type TrackSwitcherProps = {
  currentTrack: PortfolioTrack;
  lang: Locale;
  variant?: "light" | "dark";
  className?: string;
};

export default function TrackSwitcher({
  currentTrack = "all",
  lang,
  variant = "light",
  className = "",
}: TrackSwitcherProps) {
  const isRtl = lang === "ar";
  const isDark = variant === "dark";

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-1 rounded-full p-1 select-none ${
        isDark
          ? "bg-white/5 border border-white/15"
          : "bg-[#EFECE6] border border-[rgba(18,19,22,0.1)]"
      } ${className}`}
      role="navigation"
      aria-label={isRtl ? "المسارات والتخصصات" : "Portfolio specializations"}
    >
      {TRACK_LIST.map((t) => {
        const isActive = currentTrack === t.id;
        const href = t.path(lang);
        const label = isRtl ? t.shortLabelAr : t.shortLabelEn;

        if (isActive) {
          return (
            <span
              key={t.id}
              aria-current="page"
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                isDark
                  ? "bg-[#FF6B4A] text-[#111214]"
                  : "bg-[#111214] text-[#F5F4F0]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isDark ? "bg-[#111214]" : "bg-[#FF6B4A]"
                }`}
                aria-hidden="true"
              />
              {label}
            </span>
          );
        }

        return (
          <Link
            key={t.id}
            href={href}
            prefetch={false}
            className={`inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              isDark
                ? "text-[#A8AAB0] hover:text-[#F5F4F0] hover:bg-white/10"
                : "text-[#54565B] hover:text-[#121316] hover:bg-white/80"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
