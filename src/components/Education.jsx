import { site } from "../data/site";
import { useInView } from "../lib/useInView";
import ScrambleTitle from "./ScrambleTitle";

function GradCapIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className="shrink-0"
    >
      <polygon points="12 3 2 9 12 15 22 9 12 3" />
      <path d="M6 12v5c0 2 3 3.5 6 3.5s6-1.5 6-3.5v-5" />
      <line x1="22" y1="9" x2="22" y2="16" />
    </svg>
  );
}

export default function Education() {
  const { number, title, items } = site.education;
  const [sectionRef, isVisible] = useInView();
  const totalCount = String(items.length).padStart(2, "0");

  return (
    <section id="education" ref={sectionRef}>
      <div className="mb-6">
        <div className="flex items-center justify-between gap-3 pb-3">
          <h2 className="font-display uppercase text-ink leading-none text-[clamp(2rem,4.5vw,3rem)] wrap-anywhere">
            <ScrambleTitle text={`${number} — ${title}`} active={isVisible} />
          </h2>
          <GradCapIcon />
        </div>
        <div
          aria-hidden="true"
          className={`border-b-2 sm:border-b-[3px] border-ink reveal-line ${
            isVisible ? "is-visible" : ""
          }`}
        />
      </div>

      <div
        className={`bg-paper brutal-box overflow-hidden reveal-block ${
          isVisible ? "is-visible" : ""
        }`}
      >
        <div className="bg-ink text-paper border-b-2 sm:border-b-[3px] border-ink px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3">
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em]">
            ACADEMIC RECORD // {totalCount}
          </span>
          {items[0]?.year && (
            <span className="bg-accent text-ink text-[10px] sm:text-[11px] font-bold px-2 py-0.5 uppercase tracking-[0.08em]">
              LATEST {items[0].year}
            </span>
          )}
        </div>

        <div className="divide-y-2 sm:divide-y-[3px] divide-ink">
          {items.map((entry, index) => {
            const num = String(index + 1).padStart(2, "0");

            return (
              <div
                key={`${entry.title}-${entry.year}`}
                style={{ animationDelay: `${index * 70}ms` }}
                className={`group relative p-4 sm:p-5 flex items-start justify-between gap-3 sm:gap-4 bg-paper hover:bg-soft ${
                  isVisible ? "stamp-snap" : ""
                }`}
              >
                {/* Crisp left yellow marker rail sliding visible on hover */}
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1.5 bg-accent opacity-0 group-hover:opacity-100"
                />

                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className={`w-7 h-7 sm:w-8 sm:h-8 border-2 border-ink flex items-center justify-center text-[11px] font-bold shrink-0 ${
                      index === 0
                        ? "bg-accent text-ink group-hover:bg-ink group-hover:text-accent"
                        : "bg-soft text-ink group-hover:bg-accent group-hover:text-ink"
                    }`}
                  >
                    {num}
                  </span>
                  <div className="min-w-0 group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0">
                    <h3 className="text-xs sm:text-sm font-bold text-ink wrap-anywhere">
                      {entry.title}
                    </h3>
                    {entry.subtitle && (
                      <p className="text-[11px] sm:text-xs text-ink mt-1 wrap-anywhere">
                        {entry.subtitle}
                      </p>
                    )}
                  </div>
                </div>

                <span className="bg-ink text-paper group-hover:bg-accent group-hover:text-ink border-2 border-ink text-xs font-bold px-2.5 py-1 shrink-0">
                  {entry.year}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
