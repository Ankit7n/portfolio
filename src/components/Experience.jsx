import { useEffect, useRef, useState } from "react";
import { site } from "../data/site";
import { useInView } from "../lib/useInView";
import ScrambleTitle from "./ScrambleTitle";

function BriefcaseIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="2" y="7" width="20" height="14" />
      <path d="M16 7V4H8v3" />
      <line x1="2" y1="13" x2="22" y2="13" />
    </svg>
  );
}

export default function Experience() {
  const { number, title, items } = site.experience;
  const [sectionRef, isVisible] = useInView();
  const trackRef = useRef(null);
  const [timelinePct, setTimelinePct] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTimelinePct(100);
      return undefined;
    }

    let rafId = 0;

    function updateProgress() {
      rafId = 0;
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const triggerY = vh * 0.72;
      const pct = ((triggerY - rect.top) / Math.max(1, rect.height)) * 100;
      setTimelinePct(Math.max(0, Math.min(100, pct)));
    }

    function handleScroll() {
      if (rafId) return;
      rafId = requestAnimationFrame(updateProgress);
    }

    updateProgress();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section id="experience" ref={sectionRef}>
      <div className="mb-6">
        <div className="flex items-center justify-between gap-3 pb-3">
          <h2 className="font-display uppercase text-ink leading-none text-[clamp(2rem,4.5vw,3rem)] wrap-anywhere">
            <ScrambleTitle text={`${number} — ${title}`} active={isVisible} />
          </h2>
          <BriefcaseIcon />
        </div>
        <div
          aria-hidden="true"
          className={`border-b-2 sm:border-b-[3px] border-ink reveal-line ${
            isVisible ? "is-visible" : ""
          }`}
        />
      </div>

      <div
        ref={trackRef}
        className={`relative pl-7 sm:pl-8 flex flex-col gap-5 sm:gap-6 reveal-block ${
          isVisible ? "is-visible" : ""
        }`}
      >
        {/* Scroll-linked yellow fill over brutalist vertical timeline rail */}
        <div
          aria-hidden="true"
          className="absolute left-[8px] sm:left-[10px] top-3 bottom-3 w-[5px] sm:w-[6px] bg-soft border border-ink overflow-hidden"
        >
          <div
            className="w-full bg-accent"
            style={{ height: `${timelinePct}%` }}
          />
        </div>

        {items.map((entry, index) => {
          const num = String(index + 1).padStart(2, "0");
          const isPrimary = entry.highlight || index === 0;
          const threshold =
            items.length > 1 ? (index / (items.length - 1)) * 80 : 0;
          const stepLit = isPrimary || timelinePct >= threshold;

          return (
            <div
              key={entry.title}
              className={`relative group ${isVisible ? "stamp-snap" : ""}`}
              style={{ animationDelay: `${index * 90}ms` }}
            >
              <span
                aria-hidden="true"
                className={`absolute -left-7 sm:-left-8 top-4 w-5 h-5 sm:w-6 sm:h-6 border-2 border-ink flex items-center justify-center text-[9px] font-bold ${
                  stepLit
                    ? "bg-accent text-ink"
                    : "bg-paper text-ink group-hover:bg-accent"
                }`}
              >
                {index + 1}
              </span>

              <article className="bg-paper brutal-box brutal-box-interactive overflow-hidden">
                <div
                  className={`border-b-2 sm:border-b-[3px] border-ink px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 ${
                    isPrimary
                      ? "bg-accent"
                      : "bg-soft group-hover:bg-accent"
                  }`}
                >
                  <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.08em] text-ink wrap-anywhere">
                    {num} // {entry.organization}
                  </p>

                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 uppercase shrink-0 ${
                      isPrimary
                        ? "bg-ink text-paper"
                        : "bg-paper text-ink border-2 border-ink"
                    }`}
                  >
                    {entry.duration}
                  </span>
                </div>

                <div className="p-4 sm:p-5">
                  <h3 className="text-sm sm:text-base font-bold text-ink wrap-anywhere">
                    {entry.title}
                  </h3>

                  <ul className="mt-3 flex flex-col gap-2 text-xs leading-relaxed text-ink">
                    {entry.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <span
                          className="mt-1.5 w-2 h-2 bg-ink group-hover:bg-accent border border-ink shrink-0"
                          aria-hidden="true"
                        />
                        <span className="wrap-anywhere">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </div>
          );
        })}
      </div>
    </section>
  );
}
