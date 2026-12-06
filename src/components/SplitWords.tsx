import React from "react";

/** Server-rendered word masks; animate via parent [data-anim="words"]. */
export function SplitWords({ text, start = 0 }: { text: string; start?: number }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((w, i) => {
        const last = i === words.length - 1;
        const m = last ? w.match(/^(.*?)([.!?])$/) : null;
        return (
          <React.Fragment key={`${w}-${i}`}>
            <span className="wm">
              <span style={{ "--i": i + start } as React.CSSProperties}>
                {m ? (
                  <>
                    {m[1]}
                    <span className="text-[var(--brand)]">{m[2]}</span>
                  </>
                ) : (
                  w
                )}
              </span>
            </span>{" "}
          </React.Fragment>
        );
      })}
    </>
  );
}

/** Words that light up as the block scrolls through (see ScrollFX [data-scrub]). */
export function ScrubWords({ text }: { text: string }) {
  return (
    <>
      {text.split(/\s+/).filter(Boolean).map((w, i) => (
        <React.Fragment key={`${w}-${i}`}>
          <span className="sw">{w}</span>{" "}
        </React.Fragment>
      ))}
    </>
  );
}

/** Colours a trailing full stop in the brand orange. */
export function BrandDot({ text }: { text: string }) {
  const m = text.match(/^(.*?)([.!?])$/);
  if (!m) return <>{text}</>;
  return (
    <>
      {m[1]}
      <span className="text-[var(--brand)]">{m[2]}</span>
    </>
  );
}
