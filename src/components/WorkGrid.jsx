import { useCallback, useEffect, useMemo, useState } from "react";
import { site } from "../data/site";
import { work } from "../data/work";
import workImages from "../data/work.images.json";
import { parseToolTokens } from "../lib/portfolioTools";
import { useInView } from "../lib/useInView";
import MasonryColumns from "./MasonryColumns";
import ShowMoreButton from "./ShowMoreButton";
import Modal from "./Modal";
import ScrambleTitle from "./ScrambleTitle";
import ErrorStamp from "./ErrorStamp";
import SearchBar from "./SearchBar";

function getFilterTokens(entry) {
  const tokens = new Set(parseToolTokens(entry.tools));

  if (entry.category) {
    const cat = String(entry.category).trim().toUpperCase();
    if (cat && cat !== "DESIGN") {
      tokens.add(cat);
    }
  }

  return Array.from(tokens);
}

function mergeWorkItems(metadataList, imageList) {
  const imageByFile = new Map(imageList.map((img) => [img.file, img]));
  const matchedFiles = new Set();
  const merged = [];

  for (const entry of metadataList) {
    const img = imageByFile.get(entry.file);
    if (!img) continue;
    matchedFiles.add(entry.file);
    const mergedEntry = {
      ...img,
      title: entry.title || "TITLE HERE",
      category: entry.category || "DESIGN",
      tools: entry.tools || "PHOTOSHOP",
      split: entry.split !== undefined ? entry.split : "auto",
      description: entry.description || "",
    };
    mergedEntry.filterTokens = getFilterTokens(mergedEntry);
    merged.push(mergedEntry);
  }

  for (const img of imageList) {
    if (!matchedFiles.has(img.file)) {
      const fallback = {
        ...img,
        title: "TITLE HERE",
        category: "DESIGN",
        tools: "PHOTOSHOP",
        description: "",
      };
      fallback.filterTokens = getFilterTokens(fallback);
      merged.push(fallback);
    }
  }

  return merged;
}

export default function WorkGrid({ externalFilter }) {
  const { number, title, initialCount, stepCount } = site.workSection;
  const [selectedFilter, setSelectedFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(initialCount);
  const [activeIndex, setActiveIndex] = useState(null);
  const [openerEl, setOpenerEl] = useState(null);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [canHoverBg, setCanHoverBg] = useState(false);
  const [sectionRef, isVisible] = useInView();

  const items = useMemo(() => mergeWorkItems(work, workImages), []);

  const filterChips = useMemo(() => {
    const counts = new Map();
    for (const item of items) {
      for (const token of item.filterTokens) {
        counts.set(token, (counts.get(token) || 0) + 1);
      }
    }
    return [
      { label: "ALL", count: items.length },
      ...Array.from(counts.entries()).map(([label, count]) => ({
        label,
        count,
      })),
    ];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedFilter !== "ALL" && !item.filterTokens.includes(selectedFilter)) {
        return false;
      }
      if (!q) return true;
      const haystack = `${item.title} ${item.category} ${item.tools} ${item.description}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [items, selectedFilter, searchQuery]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    function update() {
      setCanHoverBg(hoverQuery.matches && !motionQuery.matches);
    }

    update();
    hoverQuery.addEventListener("change", update);
    motionQuery.addEventListener("change", update);
    return () => {
      hoverQuery.removeEventListener("change", update);
      motionQuery.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!externalFilter?.filter) return;
    const exists = filterChips.some((c) => c.label === externalFilter.filter);
    const nextFilter = exists ? externalFilter.filter : "ALL";
    setSelectedFilter(nextFilter);
    setVisibleCount(initialCount);
    setActiveIndex(null);
    setHoveredItem(null);
  }, [externalFilter, filterChips, initialCount]);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const imageFiles = new Set(workImages.map((img) => img.file));
    for (const entry of work) {
      if (!imageFiles.has(entry.file)) {
        console.warn(
          `[work.js] Missing generated image for "${entry.file}". Add it to public/work/design/original/ and run "npm run images".`
        );
      }
    }
  }, []);

  const visibleItems = filteredItems.slice(0, visibleCount);
  const remaining = filteredItems.length - visibleItems.length;
  const activeBgItem =
    activeIndex !== null ? filteredItems[activeIndex] : hoveredItem;

  function handleSelectFilter(label) {
    setSelectedFilter(label);
    setVisibleCount(initialCount);
    setActiveIndex(null);
    setHoveredItem(null);
  }

  function handleSearchChange(val) {
    setSearchQuery(val);
    setVisibleCount(initialCount);
    setActiveIndex(null);
    setHoveredItem(null);
  }

  function handleOpen(index, buttonEl) {
    setOpenerEl(buttonEl);
    setActiveIndex(index);
  }

  function handleSurprise(event) {
    if (filteredItems.length === 0) return;
    const randomIdx = Math.floor(Math.random() * filteredItems.length);
    handleOpen(randomIdx, event.currentTarget);
  }

  const handleClose = useCallback(() => {
    setHoveredItem(null);
    setActiveIndex(null);
  }, []);

  function handleSectionMouseMove(event) {
    if (!canHoverBg || !activeBgItem) return;
    const x = ((event.clientX / window.innerWidth) - 0.5) * -28;
    const y = ((event.clientY / window.innerHeight) - 0.5) * -28;
    setParallax({ x, y });
  }

  return (
    <section
      id="work"
      ref={sectionRef}
      onMouseMove={handleSectionMouseMove}
      onMouseLeave={() => setHoveredItem(null)}
      className="relative max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
    >
      {canHoverBg && activeBgItem && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
        >
          <div
            className="w-full h-full"
            style={{
              transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
            }}
          >
            <img
              src={activeBgItem.thumb}
              alt=""
              className="w-full h-full object-cover opacity-[0.18] work-bg-drift"
            />
          </div>
        </div>
      )}

      <div className="relative z-[2]">
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3">
            <h2 className="font-display uppercase text-ink leading-none text-[clamp(2rem,5vw,3.5rem)] wrap-anywhere">
              <ScrambleTitle text={`${number} — ${title}`} active={isVisible} />
            </h2>
            <p
              aria-live="polite"
              className="text-[11px] sm:text-xs font-bold tracking-[0.12em] uppercase text-ink"
            >
              SHOWING {visibleItems.length} OF {filteredItems.length}
            </p>
          </div>
          <div
            aria-hidden="true"
            className={`border-b-2 sm:border-b-[3px] border-ink reveal-line ${
              isVisible ? "is-visible" : ""
            }`}
          />

          {filterChips.length > 1 && (
            <div
              role="group"
              aria-label="Filter design work"
              className="mt-4 flex flex-wrap gap-2"
            >
              {filterChips.map((chip) => {
                const active = selectedFilter === chip.label;
                return (
                  <button
                    key={chip.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectFilter(chip.label)}
                    className={`tab-wipe px-3 min-h-[44px] inline-flex items-center gap-1.5 border-2 border-ink text-[11px] sm:text-xs font-bold uppercase tracking-[0.08em] cursor-pointer ${
                      active
                        ? "is-active bg-accent text-ink shadow-[3px_3px_0_#0A0A0A]"
                        : "bg-paper hover:bg-soft text-ink"
                    }`}
                  >
                    <span>{chip.label}</span>
                    <span className="text-[10px]">({chip.count})</span>
                  </button>
                );
              })}
              {filteredItems.length > 0 && (
                <button
                  type="button"
                  onClick={handleSurprise}
                  className="sm:ml-auto px-3.5 min-h-[44px] inline-flex items-center bg-ink text-accent hover:bg-accent hover:text-ink border-2 border-ink text-[11px] sm:text-xs font-bold uppercase tracking-[0.08em] shadow-[3px_3px_0_#0A0A0A] cursor-pointer"
                >
                  SURPRISE ME ↻
                </button>
              )}
            </div>
          )}

          <SearchBar
            id="work-search"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="SEARCH WORK // TITLE, TOOL OR KEYWORD..."
          />
        </div>

        <div className={`reveal-block ${isVisible ? "is-visible" : ""}`}>
          {visibleItems.length > 0 ? (
            <MasonryColumns
              items={visibleItems}
              onOpen={handleOpen}
              onHoverItem={canHoverBg ? setHoveredItem : undefined}
            />
          ) : searchQuery.trim() ? (
            <ErrorStamp
              code="ERR // NO MATCH FOUND"
              message={`NO DESIGN WORK MATCHES "${searchQuery.trim().toUpperCase()}".`}
            />
          ) : (
            <ErrorStamp
              code="ERR // NO DESIGN WORKS"
              message="DROP FILES IN public/work/design/original/ AND RUN npm run images."
            />
          )}

          <ShowMoreButton
            remaining={remaining}
            onClick={() => setVisibleCount((prev) => prev + stepCount)}
            canShowLess={visibleCount > initialCount}
            onShowLess={() => setVisibleCount(initialCount)}
          />
        </div>
      </div>

      <Modal
        items={filteredItems}
        activeIndex={activeIndex}
        onClose={handleClose}
        onNavigate={setActiveIndex}
        openerEl={openerEl}
      />
    </section>
  );
}
