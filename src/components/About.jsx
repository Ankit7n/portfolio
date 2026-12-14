import { useEffect, useState } from "react";
import { site } from "../data/site";
import { useInView } from "../lib/useInView";
import ScrambleTitle from "./ScrambleTitle";
import AboutMoonPortrait from "./AboutMoonPortrait";

const TOOL_CODES = {
  PHOTOSHOP: "PS",
  ILLUSTRATOR: "AI",
  "AFTER EFFECTS": "AE",
  "PREMIERE PRO": "PR",
};

function LayersIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className="shrink-0"
    >
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 12 12 17 22 12" />
      <polyline points="2 17 12 22 22 17" />
    </svg>
  );
}

function UserBoxIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="3" y="3" width="18" height="18" />
      <circle cx="12" cy="10" r="3" />
      <path d="M7 21v-2a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4v2" />
    </svg>
  );
}

export default function About() {
  const { number, title, paragraph, toolsBox } = site.about;
  const fullName = site.hero.nameLines.join(" ");
  const [sectionRef, isVisible] = useInView();
  const [hovered, setHovered] = useState(false);
  const [locked, setLocked] = useState(false);
  const [touchNight, setTouchNight] = useState(null); // null = follow scroll auto, boolean = tapped override
  const [isTouchMode, setIsTouchMode] = useState(false);
  const [touchInView, setTouchInView] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !sectionRef.current) return undefined;
    const fineHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const mobileWidth = window.matchMedia("(max-width: 767px)");

    function syncTouchMode() {
      const nextTouch = !fineHover.matches || mobileWidth.matches;
      setIsTouchMode(nextTouch);
      if (!nextTouch) {
        setTouchInView(false);
        setTouchNight(null);
      }
    }

    syncTouchMode();
    fineHover.addEventListener("change", syncTouchMode);
    mobileWidth.addEventListener("change", syncTouchMode);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setTouchInView(entry.isIntersecting);
          if (!entry.isIntersecting) {
            setTouchNight(null);
          }
        }
      },
      { threshold: 0.42 }
    );

    observer.observe(sectionRef.current);
    return () => {
      fineHover.removeEventListener("change", syncTouchMode);
      mobileWidth.removeEventListener("change", syncTouchMode);
      observer.disconnect();
    };
  }, [sectionRef]);

  const autoActive = isTouchMode ? touchInView : hovered;
  const portraitActive = isTouchMode
    ? touchNight !== null
      ? touchNight
      : autoActive
    : hovered || locked;

  function handleToggleAboutPortrait() {
    if (isTouchMode) {
      setTouchNight((prev) => !(prev !== null ? prev : autoActive));
    } else {
      setLocked((prev) => !prev);
    }
  }

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-hidden py-12 sm:py-16"
    >
      {/* Blueprint Eclipse background constellation draw + travelling yellow signals */}
      {portraitActive && (
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 520"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none select-none absolute inset-0 w-full h-full z-0"
          fill="none"
        >
          <polyline
            points="60,110 180,65 310,145 240,290 110,410"
            stroke="#0A0A0A"
            strokeOpacity="0.16"
            strokeWidth="1.5"
            className="about-constellation-draw"
          />
          <polyline
            points="60,110 180,65 310,145 240,290 110,410"
            stroke="#FFE600"
            strokeOpacity="0.85"
            strokeWidth="2"
            className="about-constellation-signal"
          />
          <polyline
            points="890,90 1015,50 1130,170 1045,350 930,450"
            stroke="#0A0A0A"
            strokeOpacity="0.16"
            strokeWidth="1.5"
            className="about-constellation-draw"
          />
          <polyline
            points="890,90 1015,50 1130,170 1045,350 930,450"
            stroke="#FFE600"
            strokeOpacity="0.85"
            strokeWidth="2"
            className="about-constellation-signal"
          />
          {[
            [60, 110, "40ms"],
            [180, 65, "120ms"],
            [310, 145, "200ms"],
            [240, 290, "280ms"],
            [110, 410, "360ms"],
            [890, 90, "40ms"],
            [1015, 50, "120ms"],
            [1130, 170, "200ms"],
            [1045, 350, "280ms"],
            [930, 450, "360ms"],
          ].map(([cx, cy, delay]) => (
            <rect
              key={`${cx}-${cy}`}
              x={cx - 3}
              y={cy - 3}
              width="6"
              height="6"
              fill="#FFE600"
              stroke="#0A0A0A"
              strokeWidth="1.5"
              className="about-node-pop"
              style={{ animationDelay: delay }}
            />
          ))}
        </svg>
      )}

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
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
        className={`bg-paper brutal-box overflow-hidden reveal-block ${
          isVisible ? "is-visible" : ""
        }`}
      >
        <div className="bg-ink text-paper border-b-2 sm:border-b-[3px] border-ink px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] inline-flex items-center gap-2 wrap-anywhere">
            <UserBoxIcon />
            <span>PROFILE // {fullName}</span>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-accent text-ink text-[10px] sm:text-[11px] font-bold px-2.5 py-0.5 uppercase tracking-[0.08em]">
              {site.hero.roleLabel}
            </span>
            <span className="border border-paper text-paper text-[10px] sm:text-[11px] font-bold px-2 py-0.5 uppercase tracking-[0.08em]">
              {site.hero.secondaryRoleLabel}
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-[245px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)_minmax(0,1fr)] gap-5 sm:gap-6 items-start lg:items-stretch">
          <div className="w-full max-w-[270px] md:max-w-none mx-auto md:mx-0 flex items-center justify-center">
            <AboutMoonPortrait
              active={portraitActive}
              locked={isTouchMode ? portraitActive : locked}
              onHoverChange={setHovered}
              onToggleLock={handleToggleAboutPortrait}
            />
          </div>

          <div className="border-2 border-ink bg-paper flex flex-col">
            <div className="bg-soft border-b-2 border-ink px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] text-ink">
                ABOUT ME
              </span>
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] text-ink">
                03 // BIO
              </span>
            </div>

            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-5">
              <p className="text-xs sm:text-sm leading-relaxed text-ink wrap-anywhere">
                {paragraph}
              </p>

              <div className="pt-3 border-t-2 border-ink flex flex-wrap items-center gap-2">
                <span className="bg-accent border-2 border-ink px-2.5 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] text-ink">
                  {site.hero.roleLabel}
                </span>
                <span className="bg-soft border-2 border-ink px-2.5 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] text-ink">
                  {site.hero.secondaryRoleLabel}
                </span>
                <span className="bg-paper border-2 border-ink px-2.5 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] text-ink wrap-anywhere">
                  {site.hero.statusChip}
                </span>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 lg:col-span-1 border-2 border-ink bg-paper overflow-hidden flex flex-col">
            <div className="bg-accent border-b-2 border-ink px-4 py-2.5 flex items-center justify-between gap-3">
              <span className="text-[11px] sm:text-xs font-bold tracking-[0.12em] uppercase text-ink inline-flex items-center gap-2">
                <LayersIcon />
                <span>CORE SUITE // 04</span>
              </span>
              <span className="bg-ink text-paper text-[10px] sm:text-[11px] font-bold px-2 py-0.5 uppercase tracking-[0.1em]">
                DESIGN + MOTION
              </span>
            </div>

            <div className="divide-y-2 divide-ink flex-1 flex flex-col justify-between">
              {toolsBox.map((tool, index) => {
                const num = String(index + 1).padStart(2, "0");
                const code = TOOL_CODES[tool] || num;
                const isHighlighted = index % 2 === 0;

                return (
                  <div
                    key={tool}
                    className="px-4 py-3 sm:py-3.5 flex items-center justify-between gap-3 bg-paper hover:bg-accent flex-1"
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="text-[11px] sm:text-xs font-bold text-ink shrink-0">
                        {num}
                      </span>
                      <p className="font-display uppercase text-ink leading-none text-[clamp(1.15rem,2.1vw,1.65rem)] wrap-anywhere">
                        {tool}
                      </p>
                    </div>

                    <span
                      className={`w-9 h-9 border-2 border-ink flex items-center justify-center text-xs font-bold shrink-0 ${
                        isHighlighted
                          ? "bg-ink text-paper"
                          : "bg-soft text-ink"
                      }`}
                    >
                      {code}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
