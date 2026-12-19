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
import { setCursorLabel } from "@/lib/cursor-store";
import IntroCurtain from "./IntroCurtain";

const CustomCursor = dynamic(() => import("./CustomCursor"), { ssr: false });

type MotionContextValue = {
  capabilities: MotionCapabilities;
  lang: Locale;
  scrollTo: (target: string | number) => void;
};

const MotionContext = createContext<MotionContextValue>({
  capabilities: DEFAULT_CAPABILITIES,
  lang: "en",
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

  // FPS guard downgrades full -> lite if device struggles during scroll or idle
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

  // Lazily initialize Lenis strictly on desktop "full" tier on first wheel or idle
  useEffect(() => {
    if (!capabilities.enableSmoothScroll) {
      if (teardownRef.current) {
        teardownRef.current();
        teardownRef.current = null;
      }
      return;
    }

    let cancelled = false;
    let started = false;
    let idleId = 0;
    let timeoutId = 0;

    const initLenis = async () => {
      if (cancelled || started) return;
      started = true;
      window.removeEventListener("wheel", onFirstWheel);

      try {
        const { default: LenisClass } = await import("lenis");
        if (cancelled) return;

        const lenis = new LenisClass({
          duration: 1.15,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        });
        lenisRef.current = lenis;

        let rafId = 0;
        const raf = (time: number) => {
          if (cancelled || document.hidden) {
            rafId = 0;
            return;
          }
          lenis.raf(time);
          rafId = window.requestAnimationFrame(raf);
        };

        const startLoop = () => {
          if (!cancelled && !document.hidden && !rafId) {
            rafId = window.requestAnimationFrame(raf);
          }
        };

        const onVisibility = () => {
          if (document.hidden) {
            if (rafId) {
              window.cancelAnimationFrame(rafId);
              rafId = 0;
            }
          } else {
            startLoop();
          }
        };

        document.addEventListener("visibilitychange", onVisibility);
        startLoop();

        teardownRef.current = () => {
          document.removeEventListener("visibilitychange", onVisibility);
          if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
          lenis.destroy();
          lenisRef.current = null;
        };
      } catch {
        // Fallback gracefully to native scroll
      }
    };

    const onFirstWheel = () => {
      void initLenis();
    };

    window.addEventListener("wheel", onFirstWheel, { passive: true, once: true });

    const ric = window.requestIdleCallback as
      | ((cb: () => void, opts?: { timeout: number }) => number)
      | undefined;
    if (typeof ric === "function") {
      idleId = ric(() => void initLenis(), { timeout: 1500 });
    } else {
      timeoutId = window.setTimeout(() => void initLenis(), 1200);
    }

    return () => {
      cancelled = true;
      window.removeEventListener("wheel", onFirstWheel);
      if (idleId && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId) window.clearTimeout(timeoutId);
      if (teardownRef.current) {
        teardownRef.current();
        teardownRef.current = null;
      }
    };
  }, [capabilities.enableSmoothScroll]);

  // Handle route change transition & cursor reset
  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      setHasNavigated(true);
      setCursorLabel(null);
    }
  }, [pathname]);

  // Single deferred IntersectionObserver for all [data-reveal] Server/Client nodes
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!nodes.length) return;

    if (capabilities.prefersReducedMotion) {
      for (const el of nodes) {
        el.classList.remove("reveal-pending", "reveal-shown");
        el.style.transitionDelay = "";
      }
      return;
    }

    let observer: IntersectionObserver | null = null;
    const initialized = new WeakSet<Element>();
    const isLite = capabilities.tier === "lite";

    const timer = window.setTimeout(() => {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const el = entry.target as HTMLElement;
            if (!initialized.has(el)) {
              initialized.add(el);
              if (
                entry.isIntersecting ||
                entry.boundingClientRect.top <= window.innerHeight * 0.96
              ) {
                observer?.unobserve(el);
                continue;
              }
              const rawDelay = Number(el.dataset.revealDelay || 0);
              const effectiveDelay = isLite ? Math.min(rawDelay, 120) : rawDelay;
              el.classList.add("reveal-pending");
              if (effectiveDelay > 0) {
                el.style.transitionDelay = `${effectiveDelay}ms`;
              }
              continue;
            }

            if (entry.isIntersecting) {
              el.classList.remove("reveal-pending");
              el.classList.add("reveal-shown");
              observer?.unobserve(el);
            }
          }
        },
        { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
      );

      for (const el of nodes) {
        observer.observe(el);
      }
    }, 80);

    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
      for (const el of nodes) {
        el.classList.remove("reveal-pending");
        el.style.transitionDelay = "";
      }
    };
  }, [pathname, capabilities.prefersReducedMotion, capabilities.tier]);

  // Run the marquee only while it is near the viewport and the tab is visible.
  useEffect(() => {
    const marquees = Array.from(
      document.querySelectorAll<HTMLElement>("[data-marquee]")
    );
    if (!marquees.length) return;

    const visibility = new WeakMap<Element, boolean>();
    const sync = () => {
      for (const marquee of marquees) {
        const running =
          !document.hidden &&
          !capabilities.prefersReducedMotion &&
          marquee.dataset.marqueeManual !== "paused" &&
          visibility.get(marquee) === true;
        marquee.dataset.marqueeState = running ? "running" : "paused";
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibility.set(entry.target, entry.isIntersecting);
        }
        sync();
      },
      { rootMargin: "120px 0px" }
    );

    const onToggle = (event: Event) => {
      const marquee = event.currentTarget as HTMLElement;
      marquee.dataset.marqueeManual = (event as CustomEvent<boolean>).detail
        ? "paused"
        : "auto";
      sync();
    };

    for (const marquee of marquees) {
      observer.observe(marquee);
      marquee.addEventListener("marquee-toggle", onToggle);
    }
    document.addEventListener("visibilitychange", sync);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      for (const marquee of marquees) {
        marquee.removeEventListener("marquee-toggle", onToggle);
        delete marquee.dataset.marqueeState;
        delete marquee.dataset.marqueeManual;
      }
    };
  }, [pathname, capabilities.prefersReducedMotion]);

  // Desktop-only delegated handler for all [data-magnetic] wrappers (0 mobile cost)
  useEffect(() => {
    if (
      capabilities.tier !== "full" ||
      !capabilities.isFinePointer ||
      capabilities.prefersReducedMotion
    ) {
      return;
    }

    if (!document.querySelector("[data-magnetic]")) return;

    let activeEl: HTMLElement | null = null;
    let activeRect: DOMRect | null = null;
    let pendingEl: HTMLElement | null = null;
    let pointerX = 0;
    let pointerY = 0;
    let rafId = 0;

    const resetEl = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.transition = "transform 480ms cubic-bezier(0.34, 1.45, 0.64, 1)";
      el.style.transform = "translate3d(0px, 0px, 0)";
      el.style.willChange = "auto";
    };

    const clearActive = () => {
      resetEl(activeEl);
      activeEl = null;
      activeRect = null;
      pendingEl = null;
    };

    const render = () => {
      rafId = 0;
      if (!pendingEl) {
        clearActive();
        return;
      }

      if (activeEl !== pendingEl) {
        resetEl(activeEl);
        activeEl = pendingEl;
        // Read layout only when entering a new target, never on every pointer event.
        activeRect = activeEl.getBoundingClientRect();
      }
      if (!activeEl || !activeRect) return;

      const strength = Number(activeEl.dataset.magneticStrength || 8);
      const relX =
        (pointerX - (activeRect.left + activeRect.width / 2)) /
        Math.max(activeRect.width / 2, 1);
      const relY =
        (pointerY - (activeRect.top + activeRect.height / 2)) /
        Math.max(activeRect.height / 2, 1);
      activeEl.style.willChange = "transform";
      activeEl.style.transition = "transform 160ms cubic-bezier(0.22, 1, 0.36, 1)";
      activeEl.style.transform = `translate3d(${(relX * strength).toFixed(2)}px, ${(
        relY * strength
      ).toFixed(2)}px, 0)`;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      pendingEl =
        (e.target as Element | null)?.closest<HTMLElement>("[data-magnetic]") ??
        null;
      if (!rafId) rafId = window.requestAnimationFrame(render);
    };

    const onScroll = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      clearActive();
    };

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("mouseleave", onScroll);
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      clearActive();
    };
  }, [
    pathname,
    capabilities.tier,
    capabilities.isFinePointer,
    capabilities.prefersReducedMotion,
  ]);

  const scrollTo = useCallback(
    (target: string | number) => {
      const useMotion =
        capabilities.tier === "full" && !capabilities.prefersReducedMotion;
      if (typeof target === "number") {
        if (lenisRef.current && useMotion) {
          lenisRef.current.scrollTo(target);
        } else {
          window.scrollTo({
            top: target,
            behavior: useMotion ? "smooth" : "instant",
          });
        }
        return;
      }

      const el = document.querySelector(target);
      if (!el) return;
      if (lenisRef.current && useMotion) {
        lenisRef.current.scrollTo(el as HTMLElement, { offset: -24 });
      } else {
        el.scrollIntoView({ behavior: useMotion ? "smooth" : "auto" });
      }
    },
    [capabilities.prefersReducedMotion, capabilities.tier]
  );

  const value = useMemo<MotionContextValue>(
    () => ({
      capabilities,
      lang,
      scrollTo,
    }),
    [capabilities, lang, scrollTo]
  );

  return (
    <MotionContext.Provider value={value}>
      <IntroCurtain
        lang={lang}
        enabled={capabilities.tier === "full" && !capabilities.prefersReducedMotion}
      />
      <div
        key={pathname}
        className={
          hasNavigated && !capabilities.prefersReducedMotion
            ? "route-transition-enter"
            : undefined
        }
      >
        {children}
      </div>
      {capabilities.enableCursor && capabilities.tier === "full" ? (
        <CustomCursor />
      ) : null}
    </MotionContext.Provider>
  );
}
