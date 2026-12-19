"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useMotion } from "./MotionProvider";
import { setCursorLabel } from "@/lib/cursor-store";

/**
 * Tier-aware, zero-layout-thrash scroll & reveal engine.
 *
 *  "reduced": removes .fx, leaves everything static & visible.
 *  "lite":    IntersectionObserver reveals + short count-ups + discrete
 *             cached-offset [data-stage] step swaps only. Zero parallax,
 *             zero velocity skew, zero word scrub, zero rAF scroll loop.
 *  "full":    All rich editorial scroll effects using cached document-relative
 *             offsets (zero getBoundingClientRect calls inside scroll/rAF loops),
 *             marquee-scoped --vel gated by IntersectionObserver, and external
 *             cursor-store updates (zero React context re-renders on hover).
 */

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));

type CachedBox = {
  el: HTMLElement;
  top: number;
  height: number;
  lastVal: string;
};

type ParallaxItem = CachedBox & {
  speed: number;
};

type StageItem = CachedBox & {
  steps: number;
  lastStep: string;
};

type ScrubItem = {
  el: HTMLElement;
  top: number;
  height: number;
  words: HTMLElement[];
  lastOpacities: string[];
  lastKey: number;
};

type StackCardItem = {
  el: HTMLElement;
  nextTop: number | null;
  lastVal: string;
};

export default function ScrollFX() {
  const pathname = usePathname();
  const { capabilities } = useMotion();
  const reduced = capabilities.prefersReducedMotion;
  const tier = capabilities.tier;

  useEffect(() => {
    const root = document.documentElement;
    const counters = Array.from(
      document.querySelectorAll<HTMLElement>("[data-count]")
    );

    if (reduced) {
      root.classList.remove("fx");
      return;
    }

    const isLite = tier !== "full";

    const runCount = (el: HTMLElement) => {
      const original = el.dataset.countText ?? el.textContent ?? "";
      const match = original.match(/\d+/);
      if (!match) return;
      const target = Number(match[0]);
      const t0 = performance.now();
      const dur = isLite ? 700 : 1200;
      const step = (now: number) => {
        const k = clamp((now - t0) / dur);
        const eased = 1 - Math.pow(1 - k, 4);
        el.textContent = original.replace(
          match[0],
          String(Math.round(target * eased))
        );
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    root.classList.add("fx");

    /* ---------- enter-view reveals (both lite & full) ---------- */
    const anims = Array.from(document.querySelectorAll<HTMLElement>("[data-anim]"));
    const targets = new Map<Element, HTMLElement[]>();
    for (const el of anims) {
      const t =
        !isLite && el.dataset.anim === "mask" && el.parentElement
          ? el.parentElement
          : el;
      targets.set(t, [...(targets.get(t) ?? []), el]);
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          targets.get(e.target)?.forEach((el) => el.setAttribute("data-in", ""));
          io.unobserve(e.target);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -5% 0px" }
    );
    targets.forEach((_, t) => io.observe(t));

    /* ---------- count-up numbers (both lite & full) ---------- */
    for (const el of counters) {
      el.dataset.countText = el.dataset.countText ?? el.textContent ?? "";
      el.textContent = (el.dataset.countText ?? "").replace(/\d+/, "0");
    }
    const countIo = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          runCount(e.target as HTMLElement);
          countIo.unobserve(e.target);
        }
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => countIo.observe(el));

    /* ---------- shared cached-offset measurement ---------- */
    const stageEls = Array.from(
      document.querySelectorAll<HTMLElement>("[data-stage]")
    );
    const parallaxEls = isLite
      ? []
      : Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    const scrubEls = isLite
      ? []
      : Array.from(document.querySelectorAll<HTMLElement>("[data-scrub]"));
    const progressEls = isLite
      ? []
      : Array.from(document.querySelectorAll<HTMLElement>("[data-progress]"));
    const stackCardEls = isLite
      ? []
      : Array.from(document.querySelectorAll<HTMLElement>("[data-stackcard]"));
    const marqueeSkewEl = isLite
      ? null
      : document.querySelector<HTMLElement>("[data-marquee-skew]");

    const stages: StageItem[] = stageEls.map((el) => ({
      el,
      top: 0,
      height: 0,
      steps: Number(el.dataset.stage) || 1,
      lastVal: "",
      lastStep: el.dataset.step ?? "0",
    }));

    const parallax: ParallaxItem[] = parallaxEls.map((el) => ({
      el,
      top: 0,
      height: 0,
      speed: Number(el.dataset.parallax) || 0,
      lastVal: "",
    }));

    const scrubs: ScrubItem[] = scrubEls.map((el) => {
      const words = Array.from(el.querySelectorAll<HTMLElement>(".sw"));
      return {
        el,
        top: 0,
        height: 0,
        words,
        lastOpacities: words.map(() => "0.16"),
        lastKey: -1,
      };
    });

    const progress: CachedBox[] = progressEls.map((el) => ({
      el,
      top: 0,
      height: 0,
      lastVal: "",
    }));

    const stackCards: StackCardItem[] = stackCardEls.map((el) => ({
      el,
      nextTop: null,
      lastVal: "",
    }));

    if (!isLite) {
      for (const s of scrubs) {
        for (const w of s.words) w.style.setProperty("--o", "0.16");
      }
    }

    let vh = window.innerHeight;
    let measureRaf = 0;
    let resizeDebounce = 0;

    const measureAll = () => {
      measureRaf = 0;
      const scrollY = window.scrollY;
      vh = window.innerHeight;

      // Batch all geometry reads in one phase (never interleaved with style writes).
      const stageRects = stages.map((s) => s.el.getBoundingClientRect());
      const parallaxRects = parallax.map((p) => {
        const curPy = parseFloat(p.el.style.getPropertyValue("--py")) || 0;
        const curMy = parseFloat(p.el.style.getPropertyValue("--my")) || 0;
        const rect = p.el.getBoundingClientRect();
        return { top: rect.top + scrollY - curPy - curMy, height: rect.height };
      });
      const scrubRects = scrubs.map((s) => s.el.getBoundingClientRect());
      const progressRects = progress.map((p) => p.el.getBoundingClientRect());
      const stackRects = stackCardEls.map((el) => el.getBoundingClientRect());

      stages.forEach((s, i) => {
        s.top = stageRects[i].top + scrollY;
        s.height = stageRects[i].height;
      });
      parallax.forEach((p, i) => {
        p.top = parallaxRects[i].top;
        p.height = parallaxRects[i].height;
      });
      scrubs.forEach((s, i) => {
        s.top = scrubRects[i].top + scrollY;
        s.height = scrubRects[i].height;
      });
      progress.forEach((p, i) => {
        p.top = progressRects[i].top + scrollY;
        p.height = progressRects[i].height;
      });
      stackCards.forEach((card, i) => {
        const nextEl = stackCardEls[i + 1];
        if (!nextEl || nextEl.parentElement !== card.el.parentElement) {
          card.nextTop = null;
        } else {
          card.nextTop = stackRects[i + 1].top + scrollY;
        }
      });

      if (isLite) {
        updateLite();
      } else {
        scheduleFull();
      }
    };

    const requestMeasure = () => {
      if (measureRaf) return;
      measureRaf = requestAnimationFrame(measureAll);
    };

    const scheduleRemeasure = () => {
      window.clearTimeout(resizeDebounce);
      resizeDebounce = window.setTimeout(requestMeasure, 120);
    };

    /* ---------- LITE tier: discrete [data-stage] step swap only ---------- */
    const updateLite = () => {
      if (!stages.length) return;
      const y = window.scrollY;
      for (const s of stages) {
        const relTop = s.top - y;
        const relBottom = relTop + s.height;
        if (relBottom < -vh || relTop > vh * 2) continue;
        const total = Math.max(s.height - vh, 1);
        const p = clamp(-relTop / total);
        const step = String(Math.min(s.steps - 1, Math.floor(p * s.steps)));
        if (step !== s.lastStep) {
          s.lastStep = step;
          s.el.dataset.step = step;
        }
      }
    };

    /* ---------- FULL tier: cached-offset smooth scroll effects ---------- */
    let marqueeVisible = false;
    let marqueeIo: IntersectionObserver | null = null;
    if (!isLite && marqueeSkewEl) {
      marqueeIo = new IntersectionObserver(
        (entries) => {
          marqueeVisible = entries.some((e) => e.isIntersecting);
          if (!marqueeVisible) {
            vel = 0;
            marqueeSkewEl.style.setProperty("--vel", "0");
          }
        },
        { rootMargin: "150px 0px" }
      );
      marqueeIo.observe(marqueeSkewEl);
    }

    // Track stage visibility to pause/resume ambient SVG animations offscreen
    let stageIo: IntersectionObserver | null = null;
    if (!isLite && stages.length) {
      stageIo = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              (e.target as HTMLElement).dataset.inview = "true";
            } else {
              delete (e.target as HTMLElement).dataset.inview;
            }
          }
        },
        { rootMargin: "100px 0px" }
      );
      for (const s of stages) stageIo.observe(s.el);
    }

    let lastY = window.scrollY;
    let vel = 0;
    let ticking = false;

    const updateFull = () => {
      ticking = false;
      const y = window.scrollY;

      if (marqueeVisible && marqueeSkewEl) {
        vel += (clamp(y - lastY, -80, 80) / 10 - vel) * 0.25;
        if (Math.abs(vel) > 0.05) {
          marqueeSkewEl.style.setProperty("--vel", vel.toFixed(2));
        } else {
          vel = 0;
          marqueeSkewEl.style.setProperty("--vel", "0");
        }
      } else {
        vel = 0;
      }
      lastY = y;

      for (const p of parallax) {
        const relTop = p.top - y;
        if (relTop > vh * 1.4 || relTop + p.height < -vh * 0.4) continue;
        const center = relTop + p.height / 2 - vh / 2;
        const nextStr = `${(-center * p.speed).toFixed(1)}px`;
        if (nextStr !== p.lastVal) {
          p.lastVal = nextStr;
          p.el.style.setProperty("--py", nextStr);
        }
      }

      for (const s of scrubs) {
        const relTop = s.top - y;
        const relBottom = relTop + s.height;
        if (relTop > vh || relBottom < 0) continue;
        const p = clamp((vh * 0.88 - relTop) / (vh * 0.4 + s.height * 0.6));
        const key = Math.round(p * 400);
        if (key === s.lastKey) continue;
        s.lastKey = key;
        const n = s.words.length;
        for (let i = 0; i < n; i++) {
          const wp = clamp((p * (n + 5) - i) / 5);
          const nextOp = (0.16 + 0.84 * wp).toFixed(2);
          if (nextOp !== s.lastOpacities[i]) {
            s.lastOpacities[i] = nextOp;
            s.words[i].style.setProperty("--o", nextOp);
          }
        }
      }

      for (const pr of progress) {
        const relTop = pr.top - y;
        const relBottom = relTop + pr.height;
        if (relBottom < -50 || relTop > vh) continue;
        const nextStr = clamp(-relTop / Math.max(pr.height * 0.9, 1)).toFixed(3);
        if (nextStr !== pr.lastVal) {
          pr.lastVal = nextStr;
          pr.el.style.setProperty("--p", nextStr);
        }
      }

      for (const s of stages) {
        const relTop = s.top - y;
        const relBottom = relTop + s.height;
        if (relBottom < -vh || relTop > vh * 2) continue;
        const total = Math.max(s.height - vh, 1);
        const p = clamp(-relTop / total);
        const nextP = p.toFixed(3);
        if (nextP !== s.lastVal) {
          s.lastVal = nextP;
          s.el.style.setProperty("--p", nextP);
        }
        const step = String(Math.min(s.steps - 1, Math.floor(p * s.steps)));
        if (step !== s.lastStep) {
          s.lastStep = step;
          s.el.dataset.step = step;
        }
      }

      for (const card of stackCards) {
        if (card.nextTop === null) {
          if (card.lastVal !== "0") {
            card.lastVal = "0";
            card.el.style.setProperty("--sp", "0");
          }
          continue;
        }
        const nextRelTop = card.nextTop - y;
        const nextStr = clamp((vh * 0.95 - nextRelTop) / (vh * 0.7)).toFixed(3);
        if (nextStr !== card.lastVal) {
          card.lastVal = nextStr;
          card.el.style.setProperty("--sp", nextStr);
        }
      }

      if (marqueeVisible && Math.abs(vel) > 0.05) {
        scheduleFull();
      }
    };

    const scheduleFull = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateFull);
    };

    const onScroll = isLite ? updateLite : scheduleFull;
    const needsScroll = isLite
      ? stages.length > 0
      : parallax.length > 0 ||
        scrubs.length > 0 ||
        progress.length > 0 ||
        stages.length > 0 ||
        stackCards.length > 0 ||
        marqueeSkewEl !== null;

    let bodyRo: ResizeObserver | null = null;
    if (needsScroll) {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", scheduleRemeasure, { passive: true });
      window.addEventListener("load", requestMeasure, { passive: true });
      if (typeof ResizeObserver === "function") {
        bodyRo = new ResizeObserver(scheduleRemeasure);
        bodyRo.observe(document.body);
      }
      requestMeasure();
    }

    /* ---------- mouse depth (desktop "full" + fine pointer only) ---------- */
    const mouseEls =
      !isLite && capabilities.isFinePointer
        ? Array.from(document.querySelectorAll<HTMLElement>("[data-mouse]"))
        : [];
    let mx = 0;
    let my = 0;
    const cur = new Map<HTMLElement, [number, number]>();
    let mRaf = 0;
    const mouseTick = () => {
      mRaf = 0;
      let moving = false;
      for (const el of mouseEls) {
        const s = Number(el.dataset.mouse);
        const [cx, cy] = cur.get(el) ?? [0, 0];
        const tx = mx * s;
        const ty = my * s;
        const nx = cx + (tx - cx) * 0.08;
        const ny = cy + (ty - cy) * 0.08;
        if (Math.abs(tx - nx) > 0.05 || Math.abs(ty - ny) > 0.05) moving = true;
        cur.set(el, [nx, ny]);
        el.style.setProperty("--mx", `${nx.toFixed(2)}px`);
        el.style.setProperty("--my", `${ny.toFixed(2)}px`);
      }
      if (moving) mRaf = requestAnimationFrame(mouseTick);
    };
    const onMouse = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      if (!mRaf) mRaf = requestAnimationFrame(mouseTick);
    };
    if (mouseEls.length) {
      window.addEventListener("pointermove", onMouse, { passive: true });
    }

    /* ---------- cursor labels (desktop "full" only, via external store) ---------- */
    const onOver = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest<HTMLElement>(
        "[data-cursor]"
      );
      setCursorLabel(t ? t.dataset.cursor || null : null);
    };
    if (!isLite && capabilities.isFinePointer) {
      document.addEventListener("pointerover", onOver, { passive: true });
    }

    return () => {
      if (measureRaf) cancelAnimationFrame(measureRaf);
      window.clearTimeout(resizeDebounce);
      if (mRaf) cancelAnimationFrame(mRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", scheduleRemeasure);
      window.removeEventListener("load", requestMeasure);
      window.removeEventListener("pointermove", onMouse);
      document.removeEventListener("pointerover", onOver);
      bodyRo?.disconnect();
      io.disconnect();
      countIo.disconnect();
      marqueeIo?.disconnect();
      stageIo?.disconnect();
      root.classList.remove("fx");
      marqueeSkewEl?.style.removeProperty("--vel");
      for (const s of stageEls) delete s.dataset.inview;
      for (const el of counters) {
        el.textContent = el.dataset.countText ?? el.textContent;
      }
    };
  }, [pathname, reduced, tier, capabilities.isFinePointer]);

  return null;
}
