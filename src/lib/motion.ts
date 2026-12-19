export type MotionTier = "full" | "lite" | "reduced";

export interface MotionCapabilities {
  tier: MotionTier;
  isFinePointer: boolean;
  prefersReducedMotion: boolean;
  enableSmoothScroll: boolean;
  enableCursor: boolean;
  enableScrub: boolean;
}

export const DEFAULT_CAPABILITIES: MotionCapabilities = {
  tier: "lite",
  isFinePointer: false,
  prefersReducedMotion: false,
  enableSmoothScroll: false,
  enableCursor: false,
  enableScrub: false,
};

export function detectMotionCapabilities(): MotionCapabilities {
  if (typeof window === "undefined") return DEFAULT_CAPABILITIES;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReducedMotion) {
    return {
      tier: "reduced",
      isFinePointer: false,
      prefersReducedMotion: true,
      enableSmoothScroll: false,
      enableCursor: false,
      enableScrub: false,
    };
  }

  const nav = window.navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };

  const lowCpu =
    typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency < 4;
  const lowMem = typeof nav.deviceMemory === "number" && nav.deviceMemory < 4;
  const saveData = Boolean(nav.connection?.saveData);
  const slowNet =
    nav.connection?.effectiveType === "slow-2g" ||
    nav.connection?.effectiveType === "2g";
  const isFinePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;
  const isDesktop = window.innerWidth >= 1024;

  if (lowCpu || lowMem || saveData || slowNet || !isFinePointer || !isDesktop) {
    return {
      tier: "lite",
      isFinePointer,
      prefersReducedMotion: false,
      enableSmoothScroll: false,
      enableCursor: false,
      enableScrub: false,
    };
  }

  return {
    tier: "full",
    isFinePointer: true,
    prefersReducedMotion: false,
    enableSmoothScroll: true,
    enableCursor: true,
    enableScrub: true,
  };
}

/**
 * Scroll-aware post-load frame-rate probe: samples up to 24 frames during the
 * first 2 scroll bursts (plus a brief idle check). Downgrades immediately if
 * median frame time > 28ms or >= 6 frames in a burst exceed 50ms.
 */
export function startFpsGuard(onDowngrade: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  let active = true;
  let rafId = 0;
  let idleTimer = 0;
  let sampling = false;
  let bursts = 0;
  let idleDone = false;
  const maxBursts = 2;

  const stop = () => {
    active = false;
    sampling = false;
    window.removeEventListener("scroll", onScroll);
    window.clearTimeout(idleTimer);
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const runBurst = (isScroll: boolean) => {
    if (!active || sampling || document.hidden) return;
    sampling = true;
    const deltas: number[] = [];
    let jankFrames = 0;
    let last = 0;

    const sample = (now: number) => {
      if (!active) return;
      if (document.hidden) {
        sampling = false;
        return;
      }
      if (last > 0) {
        const dt = now - last;
        if (dt < 200) {
          deltas.push(dt);
          if (dt > 50) jankFrames += 1;
        }
      }
      last = now;

      if (jankFrames >= 6) {
        stop();
        onDowngrade();
        return;
      }

      if (deltas.length < 24) {
        rafId = window.requestAnimationFrame(sample);
        return;
      }

      sampling = false;
      const sorted = [...deltas].sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)];
      if (median > 28) {
        stop();
        onDowngrade();
        return;
      }

      if (isScroll) bursts += 1;
      if (bursts >= maxBursts && idleDone) {
        stop();
      }
    };

    rafId = window.requestAnimationFrame(sample);
  };

  const onScroll = () => {
    if (!active || bursts >= maxBursts) return;
    runBurst(true);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  idleTimer = window.setTimeout(() => {
    idleDone = true;
    if (active && !sampling && !document.hidden) {
      runBurst(false);
    }
  }, 1500);

  return stop;
}
