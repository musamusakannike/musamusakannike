"use client";

import React, { useEffect, useRef, useState } from "react";
import useCopyToClipboard from "@/lib/use-copy-to-clipboard";

export function CopyEmailButton({
  email,
  label,
  copiedLabel,
  variant = "dark",
}: {
  email: string;
  label: string;
  copiedLabel: string;
  variant?: "dark" | "link";
}) {
  const { copied, copy } = useCopyToClipboard(email);
  const styles =
    variant === "dark"
      ? "btn3d btn3d-light"
      : "mono-label inline-flex items-center gap-2 text-[var(--ink)] link-u";

  return (
    <button
      type="button"
      onClick={() => void copy()}
      aria-label={copied ? copiedLabel : `${label}: ${email}`}
      className={styles}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${copied ? "bg-emerald-500" : "bg-[var(--brand)]"}`} />
      <span aria-live="polite">{copied ? copiedLabel : variant === "dark" ? email : label}</span>
    </button>
  );
}

export function CopyPhoneButton({
  phone,
  ariaLabel,
  label,
  copiedLabel,
}: {
  phone: string;
  ariaLabel: string;
  label: string;
  copiedLabel: string;
}) {
  const { copied, copy } = useCopyToClipboard(phone);

  return (
    <button
      type="button"
      onClick={() => void copy()}
      aria-label={copied ? copiedLabel : `${ariaLabel}: ${phone}`}
      className="mono-label inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[#a3a39d] transition-colors hover:bg-white/10 hover:text-[#f6f6f3]"
    >
      <span className={`h-1.5 w-1.5 rounded-full ${copied ? "bg-emerald-400" : "bg-[var(--brand)]"}`} />
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
}

export function TimezoneCard({
  timezoneTitle,
  lagosLabel,
  riyadhLabel,
}: {
  timezoneTitle: string;
  lagosLabel: string;
  riyadhLabel: string;
}) {
  const [times, setTimes] = useState({ lagos: "--:--", riyadh: "--:--" });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const tick = () => {
      try {
        const now = new Date();
        const fmt = (tz: string) =>
          new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(now);
        setTimes({ lagos: fmt("Africa/Lagos"), riyadh: fmt("Asia/Riyadh") });
      } catch {
        /* keep placeholder */
      }
    };
    let id: number | null = null;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          tick();
          if (id === null) id = window.setInterval(tick, 30_000);
        } else if (id !== null) {
          window.clearInterval(id);
          id = null;
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (id !== null) window.clearInterval(id);
    };
  }, []);

  return (
    <div ref={ref} className="rounded-3xl border border-white/12 bg-[#1c1c1c] p-6">
      <span className="mono-label mb-4 block text-[#a3a39d]">{timezoneTitle}</span>
      <div className="grid grid-cols-2 gap-3">
        {[
          [lagosLabel, times.lagos],
          [riyadhLabel, times.riyadh],
        ].map(([l, t]) => (
          <div key={l} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <span className="mb-1 block text-xs text-[#a3a39d]">{l}</span>
            <span dir="ltr" className="font-display text-3xl font-semibold tabular-nums text-[#f6f6f3]">{t}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
