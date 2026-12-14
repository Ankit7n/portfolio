import { useEffect, useState } from "react";
import { site } from "../data/site";
import { pickRandomSubset } from "../lib/portfolioTools";

function getOrbitSkills() {
  const designItems = site.skills.design.items.map((item) => ({
    label: item.replace(/^Adobe\s+/i, "").toUpperCase(),
  }));

  const devItems = site.skills.dev.groups.flatMap((g) =>
    g.items.map((item) => ({
      label: item.toUpperCase(),
    }))
  );

  const ringOrder = [
    "PHOTOSHOP",
    "ILLUSTRATOR",
    "AFTER EFFECTS",
    "PREMIERE PRO",
    "FIGMA",
    "REACT.JS",
    "NODE.JS",
    "EXPRESS.JS",
    "MONGODB",
    "JAVASCRIPT",
  ];
  const allByLabel = new Map([...designItems, ...devItems].map((s) => [s.label, s]));
  return ringOrder.map((name) => allByLabel.get(name)).filter(Boolean);
}

const OUTER_SKILLS = getOrbitSkills();
const OUTER_INDEX_POOL = OUTER_SKILLS.map((_, i) => i);

export default function HeroBackdrop({ active }) {
  const [litIndices, setLitIndices] = useState(() =>
    pickRandomSubset(OUTER_INDEX_POOL, 3)
  );

  useEffect(() => {
    if (!active || typeof window === "undefined") return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    setLitIndices(pickRandomSubset(OUTER_INDEX_POOL, 3));
    const timer = window.setInterval(() => {
      setLitIndices(pickRandomSubset(OUTER_INDEX_POOL, 3));
    }, 650);

    return () => window.clearInterval(timer);
  }, [active]);

  if (!active) return null;

  const { moon } = site.portrait.heroCutout;

  return (
    <div
      aria-hidden="true"
      className="moon-skill-orbit pointer-events-none select-none absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 w-[290px] sm:w-[420px] aspect-square flex items-center justify-center z-0"
    >
      {/* Subtle monochrome Moon watermark centered inside orbital reticle */}
      <img
        src={moon.monoSrc}
        alt=""
        width={moon.width}
        height={moon.height}
        className="w-[46%] h-auto opacity-[0.13] contrast-125"
      />

      {/* Dashed concentric SVG orbital tracks */}
      <svg
        viewBox="0 0 400 400"
        className="absolute inset-0 w-full h-full text-ink/25 hero-orbit-spin"
        fill="none"
      >
        <circle
          cx="200"
          cy="200"
          r="190"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="9 7"
        />
        <circle
          cx="200"
          cy="200"
          r="138"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 6"
        />
        <line x1="200" y1="0" x2="200" y2="26" stroke="currentColor" strokeWidth="2" />
        <line x1="200" y1="374" x2="200" y2="400" stroke="currentColor" strokeWidth="2" />
        <line x1="0" y1="200" x2="26" y2="200" stroke="currentColor" strokeWidth="2" />
        <line x1="374" y1="200" x2="400" y2="200" stroke="currentColor" strokeWidth="2" />
      </svg>

      {/* Outer clockwise skill satellites with randomly switching yellow highlights */}
      <div className="absolute inset-0 hero-orbit-spin">
        {OUTER_SKILLS.map((skill, idx) => {
          const deg = (idx / OUTER_SKILLS.length) * 360;
          const isLit = litIndices.has(idx);
          return (
            <div
              key={skill.label}
              className="absolute top-1/2 left-1/2"
              style={{
                transform: `rotate(${deg}deg) translateX(var(--orbit-r)) rotate(-${deg}deg)`,
              }}
            >
              <div className="-translate-x-1/2 -translate-y-1/2">
                <span
                  className={`inline-block hero-orbit-counter px-2 py-0.5 border-2 border-ink text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] whitespace-nowrap ${
                    isLit ? "bg-accent text-ink" : "bg-paper text-ink"
                  }`}
                >
                  {skill.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
