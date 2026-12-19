"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useMotion } from "./MotionProvider";
import { getCursorLabel, subscribeCursorLabel } from "@/lib/cursor-store";

export default function CustomCursor() {
  const { capabilities } = useMotion();
  const cursorLabel = useSyncExternalStore(
    subscribeCursorLabel,
    getCursorLabel,
    () => null
  );
  const cursorRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  const enabled = capabilities.enableCursor && capabilities.tier === "full";

  useEffect(() => {
    if (!enabled) return;

    const el = cursorRef.current;
    if (!el) return;

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = 0;
    let active = false;

    const tick = () => {
      rafId = 0;
      const dx = mouseX - curX;
      const dy = mouseY - curY;
      curX += dx * 0.16;
      curY += dy * 0.16;

      el.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;

      if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        el.style.willChange = "auto";
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || document.hidden) return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!active) {
        curX = mouseX;
        curY = mouseY;
        el.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
        active = true;
        setVisible(true);
      }
      if (!rafId) {
        el.style.willChange = "transform";
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stop = () => {
      active = false;
      setVisible(false);
      el.style.willChange = "auto";
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onLeave = (e: PointerEvent) => {
      if (!e.relatedTarget) stop();
    };

    const onVisibility = () => {
      if (document.hidden) stop();
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerout", onLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      if (rafId) window.cancelAnimationFrame(rafId);
      el.style.willChange = "auto";
    };
  }, [enabled]);

  if (!enabled) return null;

  const hasLabel = Boolean(cursorLabel);

  return (
    <div
      ref={cursorRef}
      data-custom-cursor=""
      aria-hidden="true"
      className="fixed top-0 left-0 z-[110] pointer-events-none select-none"
      style={{
        opacity: visible ? 1 : 0,
        transition: "opacity 180ms ease",
      }}
    >
      <span
        className="absolute block h-2.5 w-2.5 rounded-full bg-[#121212] border border-white/20 transition-[transform,opacity] duration-200"
        style={{
          opacity: hasLabel ? 0 : 1,
          transform: `translate3d(14px, 14px, 0) translate(-50%, -50%) scale(${
            hasLabel ? 0.5 : 1
          })`,
        }}
      />
      <span
        className="absolute flex items-center justify-center rounded-full bg-[#121212] text-[#F5F4F0] shadow-lg border border-white/15 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap font-display transition-[transform,opacity] duration-200"
        style={{
          opacity: hasLabel ? 1 : 0,
          transform: `translate3d(18px, 18px, 0) translate(-50%, -50%) scale(${
            hasLabel ? 1 : 0.85
          })`,
        }}
      >
        {cursorLabel}
      </span>
    </div>
  );
}
