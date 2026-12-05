"use client";

import React, { useEffect, useRef } from "react";
import { useMotion } from "./MotionProvider";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
};

export default function Reveal({
  children,
  className = "",
  delay = 0,
  // Kept for API compatibility; CSS .reveal-pending encodes the 18px offset
  y: _y = 20,
}: RevealProps) {
  void _y;
  const { capabilities } = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  const effectiveDelay =
    capabilities.tier === "lite" ? Math.min(delay, 120) : delay;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (capabilities.prefersReducedMotion) {
      el.classList.remove("reveal-pending", "reveal-shown");
      el.style.transitionDelay = "";
      return;
    }

    let initialized = false;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!initialized) {
            initialized = true;
            if (
              entry.isIntersecting ||
              entry.boundingClientRect.top <= window.innerHeight * 0.96
            ) {
              observer.unobserve(el);
              return;
            }
            el.classList.add("reveal-pending");
            if (effectiveDelay > 0) {
              el.style.transitionDelay = `${effectiveDelay}ms`;
            }
            return;
          }

          if (entry.isIntersecting) {
            el.classList.remove("reveal-pending");
            el.classList.add("reveal-shown");
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      el.classList.remove("reveal-pending");
      el.style.transitionDelay = "";
    };
  }, [capabilities.prefersReducedMotion, effectiveDelay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
