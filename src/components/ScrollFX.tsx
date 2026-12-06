"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useMotion } from "./MotionProvider";

/**
 * One scroll listener drives every scroll-linked effect on the page:
 *  [data-anim]        enter-view reveals (up / mask / words / pop / fade)
 *  [data-parallax]    vertical drift, value = speed factor
 *  [data-mouse]       pointer depth, value = px strength
 *  [data-scrub]       words (.sw) light up as the block scrolls through
 *  [data-progress]    sets --p (0..1) as the block scrolls out of view
 *  [data-stage]       sticky-stage progress -> --p and data-step
 *  [data-stackcard]   previous card scales down as the next one covers it
 *  [data-count]       count-up numbers
 *  [data-cursor]      custom cursor label
 *
 * Everything is visible without JS; hidden start-states only exist once
 * <html class="fx"> is applied here. Reduced-motion skips all of it.
 */

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));

export default function ScrollFX() {
  const pathname = usePathname();
  const { capabilities, setCursorLabel } = useMotion();
  const reduced = capabilities.prefersReducedMotion;
  const tier = capabilities.tier;

  useEffect(() => {
    const root = document.documentElement;

    const counters = Array.from(
      document.querySelectorAll<HTMLElement>("[data-count]")
    );

    const runCount = (el: HTMLElement) => {
      const original = el.dataset.countText ?? el.textContent ?? "";
      const match = original.match(/\d+/);
      if (!match) return;
      const target = Number(match[0]);
      const t0 = performance.now();
      const dur = 1400;
      const step = (now: number) => {
        const k = clamp((now - t0) / dur);
        const eased = 1 - Math.pow(1 - k, 4);
        el.textContent = original.replace(match[0], String(Math.round(target * eased)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if (reduced) {
      root.classList.remove("fx");
      return;
    }

    root.classList.add("fx");

    /* ---------- enter-view reveals ---------- */
    const anims = Array.from(document.querySelectorAll<HTMLElement>("[data-anim]"));
    // A target's own clip-path counts as clipping in IntersectionObserver, so masked
    // elements are observed through their parent instead.
    const targets = new Map<Element, HTMLElement[]>();
    for (const el of anims) {
      const t = el.dataset.anim === "mask" && el.parentElement ? el.parentElement : el;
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
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    targets.forEach((_, t) => io.observe(t));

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

    /* ---------- scroll-linked ---------- */
    const parallax = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    const scrubs = Array.from(document.querySelectorAll<HTMLElement>("[data-scrub]")).map(
      (el) => ({ el, words: Array.from(el.querySelectorAll<HTMLElement>(".sw")), last: -1 })
    );
    const progressEls = Array.from(document.querySelectorAll<HTMLElement>("[data-progress]"));
    const stages = Array.from(document.querySelectorAll<HTMLElement>("[data-stage]"));
    const stackCards = Array.from(document.querySelectorAll<HTMLElement>("[data-stackcard]"));

    const offsets = new WeakMap<HTMLElement, number>();
    const strength = tier === "full" ? 1 : 0.55;
    let lastY = window.scrollY;
    let vel = 0;
    let ticking = false;

    // Start scrubbed words dim so the light-up reads from the first frame.
    for (const s of scrubs) for (const w of s.words) w.style.setProperty("--o", "0.16");

    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      const y = window.scrollY;
      vel += (clamp(y - lastY, -80, 80) / 10 - vel) * 0.25;
      lastY = y;
      root.style.setProperty("--vel", vel.toFixed(2));

      for (const el of parallax) {
        const speed = Number(el.dataset.parallax) * strength;
        const rect = el.getBoundingClientRect();
        const prev = offsets.get(el) ?? 0;
        const natural = rect.top - prev;
        if (natural > vh * 1.4 || natural + rect.height < -vh * 0.4) continue;
        const center = natural + rect.height / 2 - vh / 2;
        const next = -center * speed;
        offsets.set(el, next);
        el.style.setProperty("--py", `${next.toFixed(1)}px`);
      }

      for (const s of scrubs) {
        const r = s.el.getBoundingClientRect();
        if (r.top > vh || r.bottom < 0) continue;
        const p = clamp((vh * 0.88 - r.top) / (vh * 0.4 + r.height * 0.6));
        const n = s.words.length;
        const key = Math.round(p * 400);
        if (key === s.last) continue;
        s.last = key;
        s.words.forEach((w, i) => {
          const wp = clamp((p * (n + 5) - i) / 5);
          w.style.setProperty("--o", (0.16 + 0.84 * wp).toFixed(2));
        });
      }

      for (const el of progressEls) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -50 || r.top > vh) continue;
        el.style.setProperty("--p", clamp(-r.top / Math.max(r.height * 0.9, 1)).toFixed(3));
      }

      for (const el of stages) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const total = Math.max(r.height - vh, 1);
        const p = clamp(-r.top / total);
        const n = Number(el.dataset.stage) || 1;
        el.style.setProperty("--p", p.toFixed(3));
        const step = Math.min(n - 1, Math.floor(p * n));
        if (el.dataset.step !== String(step)) el.dataset.step = String(step);
      }

      stackCards.forEach((el, i) => {
        const next = stackCards[i + 1];
        if (!next || next.parentElement !== el.parentElement) {
          el.style.setProperty("--sp", "0");
          return;
        }
        const r = next.getBoundingClientRect();
        const p = clamp((vh * 0.95 - r.top) / (vh * 0.7));
        el.style.setProperty("--sp", p.toFixed(3));
      });

      if (Math.abs(vel) > 0.05) schedule();
      else root.style.setProperty("--vel", "0");
    };

    const schedule = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    schedule();
    const settle = window.setTimeout(schedule, 400);

    /* ---------- mouse depth (desktop, fine pointer) ---------- */
    const mouseEls =
      tier === "full" && capabilities.isFinePointer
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
    if (mouseEls.length) window.addEventListener("pointermove", onMouse, { passive: true });

    /* ---------- cursor labels ---------- */
    const onOver = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest<HTMLElement>("[data-cursor]");
      setCursorLabel(t ? t.dataset.cursor || null : null);
    };
    document.addEventListener("pointerover", onOver, { passive: true });

    return () => {
      window.clearTimeout(settle);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pointermove", onMouse);
      document.removeEventListener("pointerover", onOver);
      if (mRaf) cancelAnimationFrame(mRaf);
      io.disconnect();
      countIo.disconnect();
      root.classList.remove("fx");
      root.style.removeProperty("--vel");
      for (const el of counters) el.textContent = el.dataset.countText ?? el.textContent;
    };
  }, [pathname, reduced, tier, capabilities.isFinePointer, setCursorLabel]);

  return null;
}
