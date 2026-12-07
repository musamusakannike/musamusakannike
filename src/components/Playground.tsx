"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";

type Pos = { x: number; y: number; r: number };
const VARIANTS = ["chip-light", "chip-light", "chip-brand", "chip-light", "chip-dark"];

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function Playground({
  home,
  items,
}: {
  home: Dictionary["home"];
  items: string[];
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pos, setPos] = useState<Pos[]>([]);
  const [mode, setMode] = useState<"mess" | "tidy">("mess");
  const [dragging, setDragging] = useState<number | null>(null);
  const [z, setZ] = useState<number[]>([]);
  const drag = useRef<{ i: number; dx: number; dy: number } | null>(null);
  const zTop = useRef(1);
  const list = items.slice(0, 16);

  const layout = useCallback(
    (m: "mess" | "tidy"): Pos[] => {
      const box = boxRef.current;
      if (!box) return [];
      const W = box.clientWidth;
      const H = box.clientHeight;
      const sizes = list.map((_, i) => {
        const el = chipRefs.current[i];
        return { w: el?.offsetWidth ?? 120, h: el?.offsetHeight ?? 44 };
      });
      if (m === "tidy") {
        const gap = 12;
        const pad = 24;
        let x = pad;
        let y = pad;
        return sizes.map((s) => {
          if (x + s.w > W - pad) {
            x = pad;
            y += s.h + gap + 6;
          }
          const p = { x, y, r: 0 };
          x += s.w + gap;
          return p;
        });
      }
      const rand = rng(list.length * 97 + Math.round(W));
      return sizes.map((s) => ({
        x: rand() * Math.max(W - s.w - 16, 1) + 8,
        y: rand() * Math.max(H - s.h - 16, 1) + 8,
        r: (rand() - 0.5) * 28,
      }));
    },
    [list]
  );

  useLayoutEffect(() => {
    // Needs measured chip sizes, so it must run after the first DOM commit.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPos(layout("mess"));
    setZ(list.map((_, i) => i));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    let t = 0;
    let lastW = box.clientWidth;
    const ro = new ResizeObserver(() => {
      if (box.clientWidth === lastW) return;
      lastW = box.clientWidth;
      window.clearTimeout(t);
      t = window.setTimeout(() => setPos(layout(mode)), 150);
    });
    ro.observe(box);
    return () => {
      ro.disconnect();
      window.clearTimeout(t);
    };
  }, [layout, mode]);

  const toggle = () => {
    const next = mode === "mess" ? "tidy" : "mess";
    setMode(next);
    setPos(layout(next));
  };

  const onDown = (e: React.PointerEvent<HTMLButtonElement>, i: number) => {
    const box = boxRef.current;
    if (!box) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = box.getBoundingClientRect();
    drag.current = { i, dx: e.clientX - rect.left - pos[i].x, dy: e.clientY - rect.top - pos[i].y };
    zTop.current += 1;
    setZ((prev) => prev.map((v, k) => (k === i ? zTop.current : v)));
    setDragging(i);
  };

  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    const box = boxRef.current;
    if (!d || !box) return;
    const rect = box.getBoundingClientRect();
    const el = chipRefs.current[d.i];
    const w = el?.offsetWidth ?? 100;
    const h = el?.offsetHeight ?? 40;
    const x = Math.min(Math.max(e.clientX - rect.left - d.dx, 0), rect.width - w);
    const y = Math.min(Math.max(e.clientY - rect.top - d.dy, 0), rect.height - h);
    setPos((prev) => prev.map((p, k) => (k === d.i ? { ...p, x, y } : p)));
  };

  const onUp = () => {
    drag.current = null;
    setDragging(null);
  };

  const ready = pos.length === list.length;

  return (
    <section id="play" className="bg-[var(--tile)] px-5 py-24 sm:px-8 lg:px-12 lg:py-36">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mono-label text-[var(--brand-deep)]" data-anim="">{home.playground.tag}</p>
            <h2
              data-anim=""
              className="font-display mt-4 max-w-3xl text-[clamp(2.2rem,5.6vw,5.25rem)] font-semibold leading-[0.97] tracking-[-0.045em]"
            >
              {home.playground.heading}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <p className="mono-label hidden text-[var(--ink-muted)] sm:block">{home.playground.hint}</p>
            <button type="button" onClick={toggle} className="btn3d btn3d-dark btn3d-sm">
              {mode === "mess" ? home.playground.tidy : home.playground.mess}
            </button>
          </div>
        </div>

        <div
          ref={boxRef}
          dir="ltr"
          data-anim=""
          className="relative mt-10 h-[30rem] overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--bg)] sm:h-[26rem] lg:h-[28rem]"
          style={{
            backgroundImage: "radial-gradient(rgba(20,20,20,0.12) 1.2px, transparent 1.2px)",
            backgroundSize: "22px 22px",
          }}
        >
          <ul className={`m-0 list-none p-6 ${ready ? "" : "flex flex-wrap gap-3"}`}>
            {list.map((label, i) => {
              const p = pos[i];
              return (
                <li key={`${label}-${i}`} className={ready ? "contents" : ""}>
                  <button
                    ref={(el) => {
                      chipRefs.current[i] = el;
                    }}
                    type="button"
                    tabIndex={-1}
                    onPointerDown={(e) => onDown(e, i)}
                    onPointerMove={onMove}
                    onPointerUp={onUp}
                    onPointerCancel={onUp}
                    className={`chip ${VARIANTS[i % VARIANTS.length]} font-display rounded-full px-5 py-3 text-sm font-semibold sm:text-base ${
                      ready ? "absolute left-0 top-0" : ""
                    }`}
                    style={
                      ready && p
                        ? {
                            transform: `translate3d(${p.x}px, ${p.y}px, 0) rotate(${p.r}deg)`,
                            transition: dragging === i ? "none" : "transform 800ms var(--spring)",
                            zIndex: z[i] ?? 0,
                          }
                        : undefined
                    }
                  >
                    {label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <p className="mono-label mt-4 text-[var(--ink-muted)] sm:hidden">{home.playground.hint}</p>
      </div>
    </section>
  );
}
