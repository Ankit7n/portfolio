import { useState } from "react";
import { site } from "../data/site";

export default function PortraitCard({
  hoverVariant = "creative",
  eager = false,
  className = "",
}) {
  const { alt, defaultId, variants } = site.portrait;
  const variantOrder = [
    defaultId,
    hoverVariant,
    ...Object.keys(variants).filter((id) => id !== defaultId && id !== hoverVariant),
  ];

  const [lockedIndex, setLockedIndex] = useState(0);
  const [hovered, setHovered] = useState(false);

  // At rest (lockedIndex === 0), hover previews hoverVariant; clicking locks/cycles through all looks.
  const activeId =
    lockedIndex === 0 && hovered ? hoverVariant : variantOrder[lockedIndex];
  const active = variants[activeId] || variants[defaultId];
  const isAlternate = activeId !== defaultId;

  function handleCycle() {
    setLockedIndex((prev) => (prev + 1) % variantOrder.length);
  }

  return (
    <button
      type="button"
      onClick={handleCycle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label={`Portrait card: ${active.label}. Click to switch portrait mode.`}
      className={`group w-full text-left bg-paper brutal-box brutal-box-interactive overflow-hidden flex flex-col cursor-pointer ${className}`}
    >
      <div className="relative w-full aspect-square bg-ink overflow-hidden">
        {Object.values(variants).map((item) => {
          const isCurrent = item.id === active.id;
          return (
            <img
              key={item.id}
              src={item.src}
              alt={isCurrent ? `${alt} — ${item.label}` : ""}
              width={item.width}
              height={item.height}
              loading={eager ? "eager" : "lazy"}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 w-full h-full object-cover object-center ${
                isCurrent ? "block" : "hidden"
              }`}
            />
          );
        })}
      </div>

      <div
        className={`w-full border-t-2 sm:border-t-[3px] border-ink px-3 py-2.5 min-h-[44px] flex items-center justify-between gap-2 ${
          isAlternate ? "bg-accent text-ink" : "bg-soft text-ink"
        }`}
      >
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] wrap-anywhere">
          {active.label}
        </span>
        <span className="text-[10px] font-bold uppercase tracking-[0.1em] border border-ink px-1.5 py-0.5 bg-paper text-ink shrink-0">
          {active.shortLabel} // SWAP
        </span>
      </div>
    </button>
  );
}
