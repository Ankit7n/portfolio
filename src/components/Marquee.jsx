import { Fragment, useEffect, useRef } from "react";
import { site } from "../data/site";
import { MARQUEE_TARGETS } from "../lib/portfolioTools";

export default function Marquee({ onJumpSection }) {
  const trackRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    let lastY = window.scrollY;
    let resetTimer = 0;

    function handleScroll() {
      const track = trackRef.current;
      if (!track || typeof track.getAnimations !== "function") return;
      const anim = track.getAnimations()[0];
      if (!anim) return;

      const delta = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      const boost = Math.min(2.8, 1 + delta * 0.04);
      anim.playbackRate = boost;

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        const current = trackRef.current?.getAnimations?.()[0];
        if (current) current.playbackRate = 1;
      }, 180);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(resetTimer);
    };
  }, []);

  function handleWordClick(word) {
    const dest = MARQUEE_TARGETS[word.toUpperCase()] || {
      sectionId: "work",
      filter: "ALL",
    };
    onJumpSection?.(dest.sectionId, dest.filter);
  }

  function renderWordsRow(interactive) {
    return Array.from({ length: 4 }, (_, repeatIdx) => (
      <div key={repeatIdx} className="inline-flex items-center">
        {site.marqueeWords.map((word) => (
          <Fragment key={`${repeatIdx}-${word}`}>
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={interactive ? () => handleWordClick(word) : undefined}
              aria-label={
                interactive
                  ? `Jump to ${word.toLowerCase()} showcase`
                  : undefined
              }
              className="px-2 min-h-[44px] inline-flex items-center font-bold text-xs sm:text-sm tracking-[0.14em] uppercase text-ink hover:bg-ink hover:text-accent cursor-pointer"
            >
              {word}
            </button>
            <span className="px-1 font-bold text-xs sm:text-sm text-ink" aria-hidden="true">
              /
            </span>
          </Fragment>
        ))}
      </div>
    ));
  }

  return (
    <section
      aria-label="Design disciplines — click any category to jump and filter"
      className="marquee-wrapper w-full bg-accent brutal-border-y overflow-hidden py-0.5 select-none"
    >
      <div
        ref={trackRef}
        className="marquee-track whitespace-nowrap"
      >
        <div className="flex shrink-0">{renderWordsRow(true)}</div>
        <div className="flex shrink-0" aria-hidden="true">
          {renderWordsRow(false)}
        </div>
      </div>
    </section>
  );
}
