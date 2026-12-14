import { useEffect, useRef, useState } from "react";
import { site } from "../data/site";
import { useInView } from "../lib/useInView";
import ScrambleTitle from "./ScrambleTitle";

function SteppedStatValue({ value, active }) {
  const [display, setDisplay] = useState(value);
  const animatedRef = useRef(false);

  useEffect(() => {
    const match = /^(\d+)(.*)$/.exec(String(value));
    if (!active || animatedRef.current || !match) return undefined;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      animatedRef.current = true;
      setDisplay(value);
      return undefined;
    }

    const targetNum = Number(match[1]);
    const suffix = match[2] || "";
    const totalSteps = 8;
    let step = 0;

    setDisplay(`0${suffix}`);
    const timer = window.setInterval(() => {
      step += 1;
      const nextNum = Math.round((targetNum * step) / totalSteps);
      setDisplay(`${nextNum}${suffix}`);
      if (step >= totalSteps) {
        window.clearInterval(timer);
        animatedRef.current = true;
        setDisplay(value);
      }
    }, 55);

    return () => window.clearInterval(timer);
  }, [active, value]);

  return <>{display}</>;
}

export default function AlsoBuilt() {
  const {
    number,
    title,
    label,
    projectTitle,
    liveUrl,
    ctaLabel,
    stats,
    highlights,
  } = site.alsoBuilt;
  const [sectionRef, isVisible] = useInView();

  return (
    <section
      id="also-built"
      ref={sectionRef}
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

      <div
        className={`bg-paper brutal-box p-5 sm:p-7 reveal-block ${
          isVisible ? "is-visible" : ""
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.1em] text-ink wrap-anywhere">
              {label}
            </p>
            <h3 className="text-base sm:text-xl font-bold text-ink mt-1.5 wrap-anywhere">
              {projectTitle}
            </h3>
          </div>

          <a
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-accent text-ink text-xs font-bold tracking-[0.12em] uppercase px-5 min-h-[44px] inline-flex items-center justify-center brutal-box brutal-box-interactive w-fit shrink-0"
          >
            {ctaLabel}
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className={`border-2 border-ink p-4 sm:p-5 ${
                stat.highlight ? "bg-accent" : "bg-paper"
              }`}
            >
              <p className="font-display text-3xl sm:text-4xl text-ink leading-none">
                <SteppedStatValue value={stat.value} active={isVisible} />
              </p>
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.06em] text-ink mt-2 wrap-anywhere">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {highlights?.length > 0 && (
          <div className="mt-4 sm:mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {highlights.map((item) => (
              <div
                key={item.title}
                className="border-2 border-ink bg-soft p-4 flex flex-col gap-1.5"
              >
                <h4 className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.08em] text-ink wrap-anywhere">
                  {item.title}
                </h4>
                <p className="text-xs leading-relaxed text-ink wrap-anywhere">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
