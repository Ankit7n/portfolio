import { site } from "../data/site";

function isExternalUrl(value) {
  return typeof value === "string" && /^https?:\/\//i.test(value);
}

export default function Footer() {
  const { eyebrow, email, linkedin, github } = site.contact;
  const name = site.hero.nameLines.join(" ");

  return (
    <footer className="bg-ink text-paper border-t-2 sm:border-t-[3px] border-ink">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 sm:py-16">
        <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-paper mb-3">
          {eyebrow}
        </p>

        <a
          href={`mailto:${email}`}
          className="font-display uppercase text-accent text-[clamp(1.45rem,5.2vw,4rem)] leading-tight inline-flex items-center gap-3 min-h-[44px] wrap-anywhere hover:underline focus-visible:outline-[#F2F0E6]"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="square"
            strokeLinejoin="miter"
            aria-hidden="true"
            className="shrink-0 hidden sm:block"
          >
            <rect x="2" y="4" width="20" height="16" />
            <polyline points="2,4 12,13 22,4" />
          </svg>
          <span>{email}</span>
        </a>

        <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-6">
            {isExternalUrl(linkedin.url) ? (
              <a
                href={linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-paper text-xs sm:text-sm font-bold uppercase tracking-[0.12em] min-h-[44px] inline-flex items-center gap-1.5 hover:underline focus-visible:outline-[#F2F0E6]"
              >
                <span>{linkedin.label}</span>
                <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span className="text-paper text-xs sm:text-sm font-bold uppercase tracking-[0.12em] min-h-[44px] inline-flex items-center">
                {linkedin.label} {linkedin.url}
              </span>
            )}

            {isExternalUrl(github.url) ? (
              <a
                href={github.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-paper text-xs sm:text-sm font-bold uppercase tracking-[0.12em] min-h-[44px] inline-flex items-center gap-1.5 hover:underline focus-visible:outline-[#F2F0E6]"
              >
                <span>{github.label}</span>
                <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span className="text-paper text-xs sm:text-sm font-bold uppercase tracking-[0.12em] min-h-[44px] inline-flex items-center">
                {github.label} {github.url}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <p className="font-display uppercase text-accent text-sm sm:text-base tracking-[0.06em]">
              {name}
            </p>
            <a
              href="#top"
              className="bg-accent text-ink hover:bg-paper text-xs font-bold uppercase tracking-[0.12em] px-4 min-h-[44px] inline-flex items-center border-2 border-paper focus-visible:outline-[#F2F0E6]"
            >
              BACK TO TOP ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
