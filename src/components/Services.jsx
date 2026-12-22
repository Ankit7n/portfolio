import { site } from "../data/site";
import { useInView } from "../lib/useInView";

export default function Services({ onBookService }) {
  const { eyebrow, availability, ctaLabel, items } = site.services;
  const [sectionRef, isVisible] = useInView();

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-label="Freelance services"
      className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-10 sm:pb-12"
    >
      <div
        className={`bg-paper brutal-box overflow-hidden reveal-block ${
          isVisible ? "is-visible" : ""
        }`}
      >
        <div className="bg-ink text-paper border-b-2 sm:border-b-[3px] border-ink px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-accent">
            <span
              className="w-2.5 h-2.5 bg-accent border border-paper shrink-0 blink-step"
              aria-hidden="true"
            />
            <span>{eyebrow}</span>
          </div>
          <span className="bg-accent text-ink border border-ink px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em]">
            {availability}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y-2 sm:divide-y-0 sm:divide-x-2 divide-ink">
          {items.map((svc, idx) => (
            <div
              key={svc.code}
              className={`p-4 sm:p-5 bg-paper flex flex-col justify-between gap-4 ${
                idx >= 2 ? "sm:border-t-2 lg:border-t-0 border-ink" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="bg-accent border-2 border-ink px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ink">
                    {svc.code}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-ink/75 text-right">
                    {svc.tools}
                  </span>
                </div>
                <h3 className="font-bold text-sm uppercase tracking-[0.04em] text-ink leading-snug">
                  {svc.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink/90">
                  {svc.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onBookService?.(svc.topic)}
                className="tab-wipe w-full bg-soft hover:bg-accent text-ink text-[11px] font-bold uppercase tracking-[0.1em] px-3 min-h-[44px] inline-flex items-center justify-between border-2 border-ink cursor-pointer"
              >
                <span>{ctaLabel}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
