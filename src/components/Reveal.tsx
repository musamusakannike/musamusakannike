"use client";

import React, { useEffect, useRef, useState } from "react";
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
  y = 20,
}: RevealProps) {
  const { capabilities } = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  // Start visible in SSR HTML so content is never permanently hidden if JS fails
  const [hiddenPreReveal, setHiddenPreReveal] = useState(false);
  const [shown, setShown] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || capabilities.prefersReducedMotion) {
      setHiddenPreReveal(false);
      setShown(true);
      return;
    }

    const rect = el.getBoundingClientRect();
    // Only stage reveal if clearly below the current fold
    if (rect.top <= window.innerHeight * 0.94) {
      setHiddenPreReveal(false);
      setShown(true);
      return;
    }

    setHiddenPreReveal(true);
    setShown(false);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -32px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [capabilities.prefersReducedMotion]);

  const effectiveDelay = capabilities.tier === "lite" ? Math.min(delay, 120) : delay;

  const style: React.CSSProperties | undefined = hiddenPreReveal
    ? {
        opacity: shown ? 1 : 0,
        transform: shown ? "translate3d(0, 0, 0)" : `translate3d(0, ${y}px, 0)`,
        transition: `opacity 540ms cubic-bezier(0.22, 1, 0.36, 1) ${effectiveDelay}ms, transform 600ms cubic-bezier(0.22, 1, 0.36, 1) ${effectiveDelay}ms`,
      }
    : undefined;

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
