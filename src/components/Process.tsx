import React from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { SplitWords } from "./SplitWords";

/* Abstract glyph per step (rings, graph, brackets, arrow, bars) */
const GLYPHS: React.ReactNode[] = [
  <g key="0" fill="none" stroke="currentColor" strokeWidth="3">
    {[26, 50, 74, 98].map((r, i) => (
      <circle key={r} cx="110" cy="110" r={r} opacity={1 - i * 0.2} className="process-pulse-ring origin-center" style={{ animationDelay: `${i * 0.25}s`, transformOrigin: "110px 110px" }} />
    ))}
    <circle cx="110" cy="110" r="8" fill="var(--brand)" stroke="none" />
  </g>,
  <g key="1" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
    <path d="M40 150 L90 70 L150 120 L190 50 M90 70 L100 170 L150 120" />
    {[[40,150],[90,70],[150,120],[190,50],[100,170]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="11" fill={i === 1 ? "var(--brand)" : "var(--tile)"} />
    ))}
  </g>,
  <g key="2" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M78 62 L30 110 L78 158" />
    <path d="M142 62 L190 110 L142 158" />
    <path d="M122 50 L98 170" stroke="var(--brand)" />
  </g>,
  <g key="3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M110 30 C150 60 150 120 128 160 L92 160 C70 120 70 60 110 30 Z" fill="var(--tile)" />
    <circle cx="110" cy="85" r="14" fill="var(--brand)" />
    <path d="M92 160 L72 188 M128 160 L148 188 M110 168 L110 196" strokeDasharray="2 9" />
  </g>,
  <g key="4" stroke="none">
    {[60, 95, 135, 180].map((h, i) => (
      <rect key={i} x={36 + i * 40} y={196 - h} width="26" height={h} rx="6" fill={i === 3 ? "var(--brand)" : "currentColor"} opacity={i === 3 ? 1 : 0.85} />
    ))}
  </g>,
];

type Props = { home: Dictionary["home"]; isRtl: boolean };

export default function Process({ home, isRtl }: Props) {
  const steps = home.process.steps;
  const n = steps.length;

  return (
    <section id="process" className="relative bg-[var(--tile)]">
      <div
        data-stage={n}
        data-step="0"
        className="stage-wrap group/stage"
        style={{ height: `${n * 85 + 100}vh` }}
      >
        <div className="stage-sticky sticky top-0 flex min-h-[100svh] items-center overflow-hidden px-5 py-20 sm:px-8 lg:px-12">
          <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="mono-label text-[var(--brand-deep)]">{home.process.tag}</p>
              <h2
                data-anim="words"
                className="font-display mt-4 max-w-3xl text-[clamp(1.9rem,4.6vw,4.25rem)] font-semibold leading-[1] tracking-[-0.04em]"
              >
                <SplitWords text={home.process.heading} />
              </h2>

              <ol className="mt-8 flex flex-col gap-1 lg:mt-12">
                {steps.map((s, i) => (
                  <li
                    key={s.title}
                    data-stepitem={i}
                    className="stage-step flex items-baseline gap-4 border-t border-[var(--border-hairline)] py-2.5 sm:py-3.5"
                  >
                    <span className="mono-label w-8 shrink-0 text-[var(--brand-deep)]">0{i + 1}</span>
                    <span className="font-display text-[clamp(1.5rem,3.4vw,3rem)] font-semibold leading-none tracking-[-0.035em]">
                      {s.title}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Stage card */}
            <div className="relative lg:col-span-5">
              <div className="relative mx-auto aspect-[1/1] w-full max-w-md overflow-hidden rounded-[28px] bg-white shadow-[0_30px_60px_-30px_rgba(20,20,20,0.3)]">
                {steps.map((s, i) => (
                  <div key={s.title} data-stagepanel={i} className="stage-panel absolute inset-0 flex flex-col justify-between p-6 sm:p-8">
                    <div className="flex items-start justify-between">
                      <span className="font-display text-7xl font-semibold leading-none tracking-tighter text-[var(--brand)] sm:text-8xl">
                        0{i + 1}
                      </span>
                      <span className="mono-label text-[var(--ink-muted)]">{i + 1} / {n}</span>
                    </div>
                    <svg viewBox="0 0 220 220" className="mx-auto h-[46%] w-auto text-[var(--ink)]" aria-hidden="true">
                      {GLYPHS[i]}
                    </svg>
                    <p className="text-base leading-snug text-[var(--ink-secondary)] sm:text-lg">{s.text}</p>
                  </div>
                ))}
              </div>
              <div className="mx-auto mt-5 h-[3px] max-w-md overflow-hidden rounded bg-[var(--border-hairline)]">
                <div className="stage-bar h-full bg-[var(--brand)]" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>{Array.from({ length: n }, (_, i) =>
        `[data-stage][data-step="${i}"] [data-stepitem="${i}"]{opacity:1;translate:${isRtl ? "-14px" : "14px"} 0}` +
        `[data-stage][data-step="${i}"] [data-stagepanel="${i}"]{opacity:1;scale:1;translate:0 0;pointer-events:auto}` +
        `html[data-motion-tier="lite"] [data-stage][data-step="${i}"] .stage-bar{transform:scaleX(${((i + 1) / n).toFixed(3)})}`
      ).join("")}</style>
    </section>
  );
}
