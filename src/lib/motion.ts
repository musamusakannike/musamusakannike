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
    connection?: { saveData?: boolean };
  };

  const lowCpu =
    typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 4;
  const lowMem = typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4;
  const saveData = Boolean(nav.connection?.saveData);
  const isFinePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;
  const isDesktop = window.innerWidth >= 1024;

  if (lowCpu || lowMem || saveData || !isFinePointer || !isDesktop) {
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
 * Lightweight post-load frame-rate probe: samples 40 animation frames after idle
 * and triggers downgrade callback if median frame time indicates device struggle (>28ms).
 */
export function startFpsGuard(onDowngrade: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  let rafId = 0;
  let timerId = 0;
  let active = true;
  const deltas: number[] = [];
  let last = 0;

  const sample = (now: number) => {
    if (!active) return;
    if (last > 0) {
      const dt = now - last;
      if (dt < 200) deltas.push(dt);
    }
    last = now;

    if (deltas.length < 40) {
      rafId = window.requestAnimationFrame(sample);
    } else {
      const sorted = [...deltas].sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)];
      if (median > 28) {
        onDowngrade();
      }
    }
  };

  timerId = window.setTimeout(() => {
    if (active && !document.hidden) {
      rafId = window.requestAnimationFrame(sample);
    }
  }, 1500);

  return () => {
    active = false;
    window.clearTimeout(timerId);
    if (rafId) window.cancelAnimationFrame(rafId);
  };
}
