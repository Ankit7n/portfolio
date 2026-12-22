import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "../data/site";
import CursorCoordsBadge from "./CursorCoordsBadge";
import StudioClockBadge from "./StudioClockBadge";
import HeroBackdrop from "./HeroBackdrop";
import HeroOrbitalPortrait from "./HeroOrbitalPortrait";

const DECODE_GLYPHS = ["#", "/", "X", "0", "1", "A", "R", "*"];

export default function Hero({ ready = true, onBookFreelance }) {
  const {
    statusChip,
    nameLines,
    roleLabel,
    introLine,
    primaryCta,
    secondaryCta,
    freelanceCta,
  } = site.hero;
  const fullName = nameLines.join(" ");
  const [cutoutHovered, setCutoutHovered] = useState(false);
  const [cutoutLocked, setCutoutLocked] = useState(false);
  const [isTouchAuto, setIsTouchAuto] = useState(false);
  const showActive = cutoutHovered || cutoutLocked || isTouchAuto;

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const fineHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const mobileWidth = window.matchMedia("(max-width: 767px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    function syncTouchAuto() {
      setIsTouchAuto(
        ready && !reduced.matches && (!fineHover.matches || mobileWidth.matches)
      );
    }

    syncTouchAuto();
    fineHover.addEventListener("change", syncTouchAuto);
    mobileWidth.addEventListener("change", syncTouchAuto);
    reduced.addEventListener("change", syncTouchAuto);
    return () => {
      fineHover.removeEventListener("change", syncTouchAuto);
      mobileWidth.removeEventListener("change", syncTouchAuto);
      reduced.removeEventListener("change", syncTouchAuto);
    };
  }, [ready]);

  const letterRefs = useRef([]);
  const activeRef = useRef(false);
  const orbitNormRef = useRef(0.95);
  const introPlayedRef = useRef(false);
  activeRef.current = showActive;

  const paintWave = useCallback((norm, forcePaint = false) => {
    const entries = letterRefs.current;
    if (!entries.length) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if ((!activeRef.current && !forcePaint) || prefersReduced) {
      for (const entry of entries) {
        if (!entry?.el) continue;
        entry.el.style.backgroundColor = "";
        entry.el.style.transform = "";
        entry.el.style.boxShadow = "";
        entry.el.style.zIndex = "";
        entry.el.style.position = "";
      }
      return;
    }

    // Highlight a crisp 2-3 character window sweeping [0..1] per line alongside the Moon
    for (const entry of entries) {
      if (!entry?.el) continue;
      const dist = Math.abs(entry.lineT - norm);
      if (dist <= 0.14) {
        entry.el.style.backgroundColor = "var(--color-accent)";
        entry.el.style.transform = "translate(-2px, -6px)";
        entry.el.style.boxShadow = "4px 4px 0 var(--color-ink)";
        entry.el.style.position = "relative";
        entry.el.style.zIndex = "2";
      } else if (dist <= 0.25) {
        entry.el.style.backgroundColor = "var(--color-soft)";
        entry.el.style.transform = "translate(-1px, -3px)";
        entry.el.style.boxShadow = "2px 2px 0 var(--color-ink)";
        entry.el.style.position = "relative";
        entry.el.style.zIndex = "1";
      } else {
        entry.el.style.backgroundColor = "";
        entry.el.style.transform = "";
        entry.el.style.boxShadow = "";
        entry.el.style.position = "";
        entry.el.style.zIndex = "";
      }
    }
  }, []);

  // One-time opening domino sweep right when the loader curtain reveals Hero (first load & refresh)
  useEffect(() => {
    if (!ready || introPlayedRef.current) return undefined;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      introPlayedRef.current = true;
      return undefined;
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 560;

    function tick(now) {
      if (activeRef.current) {
        introPlayedRef.current = true;
        return;
      }

      const t = Math.min(1, (now - start) / duration);
      // Sweep [-0.15 -> 1.18] cleanly across all letters left-to-right
      const wavePos = -0.15 + t * 1.33;
      paintWave(wavePos, true);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        introPlayedRef.current = true;
        paintWave(orbitNormRef.current, false);
      }
    }

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (!activeRef.current) {
        paintWave(orbitNormRef.current, false);
      }
    };
  }, [ready, paintWave]);

  const handleOrbitProgress = useCallback(
    (norm) => {
      orbitNormRef.current = norm;
      paintWave(norm);
    },
    [paintWave]
  );

  // Brief stencil glyph decode + domino flash on hover enter; restores cleanly on exit
  useEffect(() => {
    const entries = letterRefs.current;
    if (!showActive) {
      for (const entry of entries) {
        if (!entry?.el) continue;
        entry.el.textContent = entry.char;
      }
      paintWave(orbitNormRef.current);
      return undefined;
    }

    paintWave(orbitNormRef.current);

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    let step = 0;
    const totalSteps = 8;
    const timer = window.setInterval(() => {
      step += 1;
      entries.forEach((entry, idx) => {
        if (!entry?.el) return;
        const threshold = Math.floor((idx / entries.length) * totalSteps);
        if (step <= threshold) {
          entry.el.textContent =
            DECODE_GLYPHS[(idx + step) % DECODE_GLYPHS.length];
        } else {
          entry.el.textContent = entry.char;
        }
      });

      if (step >= totalSteps) {
        window.clearInterval(timer);
      }
    }, 34);

    return () => {
      window.clearInterval(timer);
      for (const entry of entries) {
        if (entry?.el) entry.el.textContent = entry.char;
      }
    };
  }, [showActive, paintWave]);

  let flatIdx = 0;

  return (
    <section id="top" className="relative overflow-hidden">
      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 sm:pt-12 sm:pb-14">
        <div className="relative sm:px-5 sm:py-5">
          <span
            aria-hidden="true"
            className="hidden sm:block absolute top-0 left-0 w-4 h-4 border-t-[3px] border-l-[3px] border-ink pointer-events-none"
          />
          <span
            aria-hidden="true"
            className="hidden sm:block absolute top-0 right-0 w-4 h-4 border-t-[3px] border-r-[3px] border-ink pointer-events-none"
          />
          <span
            aria-hidden="true"
            className="hidden sm:block absolute bottom-0 left-0 w-4 h-4 border-b-[3px] border-l-[3px] border-ink pointer-events-none"
          />
          <span
            aria-hidden="true"
            className="hidden sm:block absolute bottom-0 right-0 w-4 h-4 border-b-[3px] border-r-[3px] border-ink pointer-events-none"
          />

          <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-8">
            <div
              className={`inline-flex items-center gap-2.5 px-3 py-1.5 bg-paper brutal-border text-[11px] sm:text-xs font-bold tracking-[0.12em] uppercase text-ink ${
                ready ? "stamp-snap" : "opacity-0"
              }`}
            >
              <span
                className="w-2.5 h-2.5 bg-accent border border-ink shrink-0 blink-step"
                aria-hidden="true"
              />
              <span className="wrap-anywhere">{statusChip}</span>
            </div>

            <div
              className={`flex flex-wrap items-center gap-2.5 ${
                ready ? "stamp-snap" : "opacity-0"
              }`}
            >
              <StudioClockBadge highlight={showActive} />
              <CursorCoordsBadge ready={ready} />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] gap-6 lg:gap-8 items-center">
            <div className="relative z-20 min-w-0">
              <h1
                aria-label={fullName}
                className="font-display uppercase text-ink leading-[0.94] tracking-[0.01em] text-[clamp(2.25rem,9vw,5.25rem)] lg:text-[clamp(2.5rem,5.8vw,5.4rem)] xl:text-[clamp(3rem,6vw,5.75rem)] wrap-anywhere"
              >
                {nameLines.map((line, lineIndex) => {
                  const nonSpaceChars = line.replace(/\s+/g, "").length;
                  let lineCharCounter = 0;

                  return (
                    <span
                      key={line}
                      aria-hidden="true"
                      className={`block ${ready ? "stamp-snap" : "opacity-0"}`}
                      style={{ animationDelay: `${(lineIndex + 1) * 70}ms` }}
                    >
                      {line.split(" ").map((word, wordIndex, words) => (
                        <span key={`${word}-${wordIndex}`} className="inline-block">
                          {Array.from(word).map((char, charIndex) => {
                            const refIndex = flatIdx++;
                            const lineT =
                              nonSpaceChars > 1
                                ? lineCharCounter / (nonSpaceChars - 1)
                                : 0.5;
                            lineCharCounter += 1;

                            return (
                              <span
                                key={`${char}-${charIndex}`}
                                ref={(el) => {
                                  letterRefs.current[refIndex] = {
                                    el,
                                    char,
                                    lineT,
                                  };
                                }}
                                className="hero-letter"
                              >
                                {char}
                              </span>
                            );
                          })}
                          {wordIndex < words.length - 1 ? "\u00A0" : ""}
                        </span>
                      ))}
                    </span>
                  );
                })}
              </h1>

              <div
                className={`mt-6 sm:mt-8 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 ${
                  ready ? "stamp-snap" : "opacity-0"
                }`}
                style={{ animationDelay: "210ms" }}
              >
                <p className="bg-accent text-ink font-bold uppercase tracking-[0.1em] text-xs sm:text-sm px-4 py-2.5 brutal-box brutal-box-interactive w-fit shrink-0 cursor-default">
                  {roleLabel}
                </p>
                <p className="text-xs sm:text-sm leading-relaxed text-ink max-w-md wrap-anywhere">
                  {introLine}
                </p>
              </div>

              <div
                className={`mt-6 flex flex-wrap items-center gap-3 sm:gap-4 ${
                  ready ? "stamp-snap" : "opacity-0"
                }`}
                style={{ animationDelay: "270ms" }}
              >
                <a
                  href="#work"
                  className="bg-ink text-paper hover:bg-accent hover:text-ink text-xs font-bold tracking-[0.12em] uppercase px-5 min-h-[44px] inline-flex items-center brutal-box brutal-box-interactive"
                >
                  {primaryCta}
                </a>
                <a
                  href="#motion"
                  className="bg-paper text-ink hover:bg-accent text-xs font-bold tracking-[0.12em] uppercase px-5 min-h-[44px] inline-flex items-center brutal-box brutal-box-interactive"
                >
                  {secondaryCta}
                </a>
                {freelanceCta && (
                  <button
                    type="button"
                    onClick={() => onBookFreelance?.("FREELANCE PROJECT")}
                    className="tab-wipe bg-accent text-ink hover:bg-paper text-xs font-bold tracking-[0.12em] uppercase px-5 min-h-[44px] inline-flex items-center brutal-box brutal-box-interactive cursor-pointer"
                  >
                    {freelanceCta}
                  </button>
                )}
              </div>
            </div>

            <div
              className={`w-full max-w-[250px] sm:max-w-[320px] lg:max-w-none mx-auto lg:mx-0 ${
                ready ? "stamp-snap" : "opacity-0"
              }`}
              style={{ animationDelay: "210ms" }}
            >
              <div className="relative w-full">
                <HeroBackdrop active={showActive} />
                <HeroOrbitalPortrait
                  active={showActive}
                  locked={cutoutLocked}
                  autoOrbit={isTouchAuto && !cutoutHovered && !cutoutLocked}
                  onHoverChange={setCutoutHovered}
                  onToggleLock={() => setCutoutLocked((prev) => !prev)}
                  onOrbitProgress={handleOrbitProgress}
                />
              </div>
              {isTouchAuto && (
                <p
                  aria-hidden="true"
                  className="relative z-20 mt-10 mx-auto w-fit px-2.5 py-0.5 bg-soft border-2 border-ink text-[10px] font-bold uppercase tracking-[0.1em] text-ink whitespace-nowrap"
                >
                  DRAG PIC TO STEER MOON ↔
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
