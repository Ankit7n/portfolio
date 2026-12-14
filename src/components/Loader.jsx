import { useEffect, useState } from "react";
import { site } from "../data/site";

const STAGES = [
  { pct: 24, label: "01 // LOADING GRAPHICS" },
  { pct: 58, label: "02 // SYNCING MOTION" },
  { pct: 86, label: "03 // BUILDING STACK" },
  { pct: 100, label: "04 // READY" },
];

const DECODE_GLYPHS = ["#", "/", "X", "0", "1", "*"];
const FULL_NAME = site.hero.nameLines.join(" ");
const NON_SPACE_COUNT = FULL_NAME.replace(/\s+/g, "").length;

export default function Loader({ onComplete }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [decodeStep, setDecodeStep] = useState(0);
  const [opening, setOpening] = useState(false);
  const [done, setDone] = useState(() => {
    if (typeof window === "undefined") return true;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (done) {
      onComplete?.();
      return undefined;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const decodeTimer = window.setInterval(() => {
      setDecodeStep((prev) => {
        if (prev >= NON_SPACE_COUNT) {
          window.clearInterval(decodeTimer);
          return prev;
        }
        return prev + 1;
      });
    }, 44);

    const t1 = setTimeout(() => setStageIndex(1), 200);
    const t2 = setTimeout(() => setStageIndex(2), 420);
    const t3 = setTimeout(() => setStageIndex(3), 650);
    const t4 = setTimeout(() => setOpening(true), 840);
    const t5 = setTimeout(() => {
      setDone(true);
      onComplete?.();
    }, 1100);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearInterval(decodeTimer);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
    };
  }, [done, onComplete]);

  if (done) return null;

  const current = STAGES[stageIndex];
  let nonSpaceIndex = 0;

  return (
    <div
      id="site-loader"
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      className="fixed inset-0 z-50 pointer-events-auto flex flex-col"
    >
      <div
        className={`flex-1 bg-ink border-b-2 sm:border-b-[3px] border-accent ${
          opening ? "loader-curtain-top" : ""
        }`}
      />
      <div
        className={`flex-1 bg-ink ${opening ? "loader-curtain-bottom" : ""}`}
      />

      {!opening && (
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-paper border-[3px] border-accent shadow-[6px_6px_0_#FFE600] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 pb-3 border-b-2 border-ink">
              <span className="font-display text-2xl sm:text-3xl text-ink leading-none">
                {site.logo}
              </span>
              <span className="bg-accent border-2 border-ink px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.1em] text-ink">
                {String(current.pct).padStart(3, "0")}%
              </span>
            </div>

            <p
              aria-label={FULL_NAME}
              className="mt-4 font-display uppercase text-ink text-xl sm:text-2xl leading-tight"
            >
              {Array.from(FULL_NAME).map((char, idx) => {
                if (char === " ") {
                  return <span key={`sp-${idx}`}>{"\u00A0"}</span>;
                }
                const letterPos = nonSpaceIndex++;
                const isDecoded = letterPos < decodeStep;
                const isFrontier =
                  letterPos === decodeStep || letterPos === decodeStep + 1;

                if (isDecoded) {
                  return (
                    <span key={`ch-${idx}`} aria-hidden="true">
                      {char}
                    </span>
                  );
                }

                if (isFrontier) {
                  return (
                    <span
                      key={`ch-${idx}`}
                      aria-hidden="true"
                      className="inline-block bg-accent text-ink border border-ink px-0.5 -translate-y-0.5"
                    >
                      {DECODE_GLYPHS[(letterPos + decodeStep) % DECODE_GLYPHS.length]}
                    </span>
                  );
                }

                return (
                  <span key={`ch-${idx}`} aria-hidden="true" className="opacity-30">
                    _
                  </span>
                );
              })}
            </p>

            <p className="mt-2 text-[11px] sm:text-xs font-bold uppercase tracking-[0.1em] text-ink">
              {current.label}
            </p>

            <div
              className="mt-4 h-6 border-2 border-ink bg-soft p-0.5 flex gap-1"
              aria-hidden="true"
            >
              {Array.from({ length: 10 }, (_, idx) => {
                const filled = (idx + 1) * 10 <= current.pct;
                return (
                  <span
                    key={idx}
                    className={`flex-1 h-full ${
                      filled ? "bg-accent border border-ink" : "bg-transparent"
                    }`}
                  />
                );
              })}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setDone(true);
                  onComplete?.();
                }}
                className="bg-ink text-paper hover:bg-accent hover:text-ink border-2 border-ink text-[11px] font-bold uppercase tracking-[0.12em] px-3 min-h-[44px] cursor-pointer"
              >
                SKIP →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
