"use client";

import { useState } from "react";

export default function MarqueeToggle({
  pauseLabel,
  resumeLabel,
}: {
  pauseLabel: string;
  resumeLabel: string;
}) {
  const [paused, setPaused] = useState(false);

  return (
    <button
      type="button"
      aria-pressed={paused}
      aria-label={paused ? resumeLabel : pauseLabel}
      title={paused ? resumeLabel : pauseLabel}
      onClick={(event) => {
        const next = !paused;
        setPaused(next);
        const track = event.currentTarget
          .closest("[data-marquee-root]")
          ?.querySelector("[data-marquee]");
        track?.dispatchEvent(new CustomEvent("marquee-toggle", { detail: next }));
      }}
      className="marquee-toggle absolute end-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#111214] text-xs text-[#F5F4F0] transition-colors hover:border-[#FF6B4A] hover:text-[#FF6B4A]"
    >
      <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
    </button>
  );
}
