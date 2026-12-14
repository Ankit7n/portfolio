import { useEffect, useMemo, useState } from "react";
import { site } from "../data/site";
import { getSkillSpotlight, pickRandomSubset } from "../lib/portfolioTools";
import { useInView } from "../lib/useInView";
import ScrambleTitle from "./ScrambleTitle";

function PenIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M12 19l7-7 3 3-7 7-3-3z" />
      <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
      <path d="M2 2l7.586 7.586" />
    </svg>
  );
}

function CodeIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className="shrink-0"
    >
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}

function SkillChip({ label, active, onHover, onSelect }) {
  return (
    <button
      type="button"
      onMouseEnter={onHover}
      onFocus={onHover}
      onClick={onSelect}
      className={`px-2.5 min-h-[44px] inline-flex items-center text-[11px] sm:text-xs font-bold border-2 border-ink text-ink wrap-anywhere cursor-pointer hover:-translate-x-0.5 hover:-translate-y-0.5 motion-reduce:hover:translate-none ${
        active
          ? "bg-accent shadow-[2px_2px_0_#0A0A0A] hover:shadow-[4px_4px_0_#0A0A0A]"
          : "bg-paper hover:bg-accent hover:shadow-[3px_3px_0_#0A0A0A]"
      }`}
    >
      {label}
    </button>
  );
}

export default function Skills({ onJumpSection }) {
  const { number, title, design, dev } = site.skills;
  const [sectionRef, isVisible] = useInView();
  const [spotlight, setSpotlight] = useState(null);

  const allSkillLabels = useMemo(
    () => [...design.items, ...dev.groups.flatMap((group) => group.items)],
    [design.items, dev.groups]
  );

  const [animatedSet, setAnimatedSet] = useState(() =>
    pickRandomSubset(allSkillLabels, 4)
  );

  useEffect(() => {
    if (!isVisible || spotlight || typeof window === "undefined") {
      return undefined;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setAnimatedSet(pickRandomSubset(allSkillLabels, 4));
    }, 700);

    return () => window.clearInterval(timer);
  }, [isVisible, spotlight, allSkillLabels]);

  const designCount = String(design.items.length).padStart(2, "0");
  const devTotalCount = String(
    dev.groups.reduce((sum, group) => sum + group.items.length, 0)
  ).padStart(2, "0");

  function handleHoverChip(label, group) {
    setSpotlight(getSkillSpotlight(label, group));
  }

  function handleSelectChip(label, group) {
    const info = getSkillSpotlight(label, group);
    setSpotlight(info);
    onJumpSection?.(info.target.sectionId, info.target.filter);
  }

  return (
    <section
      id="skills"
      ref={sectionRef}
      onMouseLeave={() => setSpotlight(null)}
      className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
    >
      <div className="mb-6 sm:mb-8">
        <h2 className="font-display uppercase text-ink leading-none text-[clamp(2rem,5vw,3.5rem)] pb-3 wrap-anywhere">
          <ScrambleTitle text={`${number} — ${title}`} active={isVisible} />
        </h2>
        <div
          aria-hidden="true"
          className={`border-b-2 sm:border-b-[3px] border-ink reveal-line ${
            isVisible ? "is-visible" : ""
          }`}
        />
      </div>

      {/* Live project spotlight bar (updates from actual work.js & motion.js counts) */}
      <div
        aria-live="polite"
        className={`mb-5 border-2 border-ink px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 ${
          spotlight ? "bg-accent text-ink" : "bg-soft text-ink"
        }`}
      >
        <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.08em] wrap-anywhere">
          {spotlight
            ? `${spotlight.label.toUpperCase()} // ${spotlight.summary}`
            : "SPOTLIGHT // HOVER OR CLICK ANY SKILL TO SEE PORTFOLIO COUNT & JUMP"}
        </span>
        <span className="bg-ink text-paper px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] shrink-0">
          {spotlight ? "LIVE" : "READY"}
        </span>
      </div>

      <div
        className={`grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-stretch reveal-block ${
          isVisible ? "is-visible" : ""
        }`}
      >
        <div className="bg-paper brutal-box overflow-hidden flex flex-col">
          <div className="bg-accent border-b-2 sm:border-b-[3px] border-ink px-5 py-3 flex items-center justify-between gap-3">
            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-[0.08em] text-ink inline-flex items-center gap-2 wrap-anywhere">
              <PenIcon />
              <span>{design.title}</span>
            </h3>
            <span className="bg-ink text-paper text-xs font-bold px-2.5 py-1 min-w-[2.25rem] text-center shrink-0">
              {designCount}
            </span>
          </div>

          <div className="p-5 sm:p-6 flex flex-wrap gap-2.5 content-start flex-1">
            {design.items.map((item) => {
              const isLit = spotlight
                ? spotlight.label === item
                : animatedSet.has(item);
              return (
                <SkillChip
                  key={item}
                  label={item}
                  active={isLit}
                  onHover={() => handleHoverChip(item, "design")}
                  onSelect={() => handleSelectChip(item, "design")}
                />
              );
            })}
          </div>
        </div>

        <div className="bg-paper brutal-box overflow-hidden flex flex-col">
          <div className="bg-ink text-paper border-b-2 sm:border-b-[3px] border-ink px-5 py-3 flex items-center justify-between gap-3">
            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-[0.08em] text-paper inline-flex items-center gap-2 wrap-anywhere">
              <CodeIcon />
              <span>{dev.title}</span>
            </h3>
            <span className="bg-accent text-ink text-xs font-bold px-2.5 py-1 min-w-[2.25rem] text-center shrink-0">
              {devTotalCount}
            </span>
          </div>

          <div className="divide-y-2 divide-ink flex-1">
            {dev.groups.map((group) => (
              <div
                key={group.label}
                className="px-5 py-3.5 flex flex-wrap items-center gap-2"
              >
                <span className="bg-soft border-2 border-ink px-2 py-0.5 text-[10px] sm:text-[11px] font-bold tracking-[0.08em] uppercase text-ink mr-1">
                  {group.label}
                </span>
                {group.items.map((item) => {
                  const isLit = spotlight
                    ? spotlight.label === item
                    : animatedSet.has(item);
                  return (
                    <SkillChip
                      key={item}
                      label={item}
                      active={isLit}
                      onHover={() => handleHoverChip(item, "dev")}
                      onSelect={() => handleSelectChip(item, "dev")}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
