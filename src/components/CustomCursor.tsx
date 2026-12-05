"use client";

import React, { useEffect, useRef, useState } from "react";
import { useMotion } from "./MotionProvider";

export default function CustomCursor() {
  const { capabilities, cursorLabel, cursorInteractive } = useMotion();
  const cursorRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  const enabled = capabilities.enableCursor && capabilities.tier === "full";

  useEffect(() => {
    if (!enabled) {
      setVisible(false);
      return;
    }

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
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onLeave = (e: PointerEvent) => {
      if (!e.relatedTarget) {
        active = false;
        setVisible(false);
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        active = false;
        setVisible(false);
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerout", onLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  const hasLabel = Boolean(cursorLabel);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[110] pointer-events-none select-none"
      style={{
        opacity: visible ? 1 : 0,
        transition: "opacity 180ms ease",
      }}
    >
      <div
        className="flex items-center justify-center rounded-full bg-[#111214] text-[#F5F4F0] shadow-lg border border-white/15 transition-all duration-200"
        style={{
          transform: "translate3d(-50%, -50%, 0)",
          padding: hasLabel ? "0.45rem 0.9rem" : "0",
          width: hasLabel ? "auto" : cursorInteractive ? "18px" : "10px",
          height: hasLabel ? "auto" : cursorInteractive ? "18px" : "10px",
          marginTop: hasLabel ? "0px" : "18px",
          marginLeft: hasLabel ? "0px" : "18px",
        }}
      >
        {hasLabel ? (
          <span className="text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap font-display">
            {cursorLabel}
          </span>
        ) : null}
      </div>
    </div>
  );
}
