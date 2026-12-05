"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";
import type { Locale } from "@/app/[lang]/dictionaries";
import dynamic from "next/dynamic";
import {
  DEFAULT_CAPABILITIES,
  detectMotionCapabilities,
  startFpsGuard,
  type MotionCapabilities,
} from "@/lib/motion";
import IntroCurtain from "./IntroCurtain";

const CustomCursor = dynamic(() => import("./CustomCursor"), { ssr: false });

type MotionContextValue = {
  capabilities: MotionCapabilities;
  lang: Locale;
  cursorLabel: string | null;
  setCursorLabel: (label: string | null) => void;
  cursorInteractive: boolean;
  setCursorInteractive: (active: boolean) => void;
  scrollTo: (target: string | number) => void;
};

const MotionContext = createContext<MotionContextValue>({
  capabilities: DEFAULT_CAPABILITIES,
  lang: "en",
  cursorLabel: null,
  setCursorLabel: () => {},
  cursorInteractive: false,
  setCursorInteractive: () => {},
  scrollTo: () => {},
});

export function useMotion() {
  return useContext(MotionContext);
}

export default function MotionProvider({
  lang,
  children,
}: {
  lang: Locale;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [capabilities, setCapabilities] =
    useState<MotionCapabilities>(DEFAULT_CAPABILITIES);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);
  const [cursorInteractive, setCursorInteractive] = useState(false);
  const [hasNavigated, setHasNavigated] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const prevPathRef = useRef<string>(pathname);
  const teardownRef = useRef<(() => void) | null>(null);

  // Detect capabilities + respond to reduced-motion & resize changes
  useEffect(() => {
    const sync = () => {
      const next = detectMotionCapabilities();
      document.documentElement.dataset.motionTier = next.tier;
      setCapabilities((prev) =>
        prev.tier === next.tier &&
        prev.isFinePointer === next.isFinePointer &&
        prev.prefersReducedMotion === next.prefersReducedMotion &&
        prev.enableSmoothScroll === next.enableSmoothScroll &&
        prev.enableCursor === next.enableCursor &&
        prev.enableScrub === next.enableScrub
          ? prev
          : next
      );
    };

    sync();

    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    reducedMq.addEventListener("change", sync);
    pointerMq.addEventListener("change", sync);
    window.addEventListener("resize", sync, { passive: true });

    return () => {
      reducedMq.removeEventListener("change", sync);
      pointerMq.removeEventListener("change", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  // FPS guard downgrades full -> lite if device struggles
  useEffect(() => {
    if (capabilities.tier !== "full") return;
    return startFpsGuard(() => {
      setCapabilities((prev) => {
        if (prev.tier !== "full") return prev;
        const downgraded: MotionCapabilities = {
          ...prev,
          tier: "lite",
          enableSmoothScroll: false,
          enableCursor: false,
          enableScrub: false,
        };
        document.documentElement.dataset.motionTier = "lite";
        return downgraded;
      });
    });
  }, [capabilities.tier]);

  // Dynamically initialize Lenis + GSAP ScrollTrigger on desktop "full" tier after hydration
  useEffect(() => {
    if (!capabilities.enableSmoothScroll) {
      if (teardownRef.current) {
        teardownRef.current();
        teardownRef.current = null;
      }
      return;
    }

    let cancelled = false;

    const timer = window.setTimeout(async () => {
      try {
        const [{ default: LenisClass }, gsapMod, stMod] = await Promise.all([
          import("lenis"),
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);

        if (cancelled) return;

        const gsap = gsapMod.gsap || gsapMod.default;
        const ScrollTrigger = stMod.ScrollTrigger || stMod.default;
        gsap.registerPlugin(ScrollTrigger);

        const lenis = new LenisClass({
          duration: 1.15,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        });
        lenisRef.current = lenis;

        const onScroll = () => ScrollTrigger.update();
        lenis.on("scroll", onScroll);

        const tick = (time: number) => {
          lenis.raf(time * 1000);
        };
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        teardownRef.current = () => {
          gsap.ticker.remove(tick);
          lenis.off("scroll", onScroll);
          lenis.destroy();
          lenisRef.current = null;
        };
      } catch {
        // Fallback gracefully to native scroll
      }
    }, 100);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (teardownRef.current) {
        teardownRef.current();
        teardownRef.current = null;
      }
    };
  }, [capabilities.enableSmoothScroll]);

  // Handle route change scroll restoration, cursor reset, and ScrollTrigger refresh
  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      setHasNavigated(true);
      setCursorLabel(null);
      setCursorInteractive(false);

      if (!window.location.hash) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { immediate: true });
        } else {
          window.scrollTo({ top: 0, behavior: "instant" });
        }
      }

      const refreshTimer = window.setTimeout(async () => {
        if (capabilities.enableScrub) {
          try {
            const { ScrollTrigger } = await import("gsap/ScrollTrigger");
            ScrollTrigger.refresh();
          } catch {
            // ignore
          }
        }
      }, 150);

      return () => window.clearTimeout(refreshTimer);
    }
  }, [pathname, capabilities.enableScrub]);

  const scrollTo = useCallback(
    (target: string | number) => {
      const reduced = capabilities.prefersReducedMotion;
      if (typeof target === "number") {
        if (lenisRef.current && !reduced) {
          lenisRef.current.scrollTo(target);
        } else {
          window.scrollTo({
            top: target,
            behavior: reduced ? "instant" : "smooth",
          });
        }
        return;
      }

      const el = document.querySelector(target);
      if (!el) return;
      if (lenisRef.current && !reduced) {
        lenisRef.current.scrollTo(el as HTMLElement, { offset: -24 });
      } else {
        el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      }
    },
    [capabilities.prefersReducedMotion]
  );

  const value = useMemo<MotionContextValue>(
    () => ({
      capabilities,
      lang,
      cursorLabel,
      setCursorLabel,
      cursorInteractive,
      setCursorInteractive,
      scrollTo,
    }),
    [capabilities, lang, cursorLabel, cursorInteractive, scrollTo]
  );

  return (
    <MotionContext.Provider value={value}>
      <IntroCurtain
        lang={lang}
        enabled={capabilities.tier === "full" && !capabilities.prefersReducedMotion}
      />
      <div
        key={hasNavigated ? pathname : "initial"}
        className={hasNavigated && !capabilities.prefersReducedMotion ? "route-transition-enter" : undefined}
      >
        {children}
      </div>
      {capabilities.enableCursor && capabilities.tier === "full" ? (
        <CustomCursor />
      ) : null}
    </MotionContext.Provider>
  );
}
