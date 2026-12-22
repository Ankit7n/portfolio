import { useCallback, useEffect, useMemo, useState } from "react";
import { site } from "../data/site";
import { motion } from "../data/motion";
import { parseToolTokens } from "../lib/portfolioTools";
import { getVideoEmbed } from "../lib/videoEmbed";
import { useInView } from "../lib/useInView";
import MasonryColumns from "./MasonryColumns";
import ShowMoreButton from "./ShowMoreButton";
import Modal from "./Modal";
import ScrambleTitle from "./ScrambleTitle";
import ErrorStamp from "./ErrorStamp";
import SearchBar from "./SearchBar";
import MediaLoader from "./MediaLoader";

function getMotionToolTokens(tools) {
  const parsed = parseToolTokens(tools);
  return parsed.length > 0 ? parsed : ["AFTER EFFECTS"];
}

function MotionModalMedia({ item }) {
  const { embedUrl, isPortrait, error } = getVideoEmbed(item.videoUrl);
  const portraitMode =
    item.orientation === "portrait" ||
    (item.orientation !== "landscape" && isPortrait);
  const [loadedUrl, setLoadedUrl] = useState("");

  useEffect(() => {
    if (error || !embedUrl) return undefined;
    // Safety cap in case a third-party embed delays onload
    const safetyTimer = window.setTimeout(() => setLoadedUrl(embedUrl), 4500);
    return () => window.clearTimeout(safetyTimer);
  }, [embedUrl, error]);

  if (error) {
    return (
      <div className="w-full max-w-3xl aspect-video bg-soft brutal-border flex items-center justify-center p-5">
        <ErrorStamp
          code="ERR // VIDEO EMBED"
          message={error}
          className="max-w-lg"
        />
      </div>
    );
  }

  const showVideoLoader = Boolean(embedUrl && loadedUrl !== embedUrl);

  return (
    <div className="w-full flex flex-col items-center gap-3">
      <div
        className={
          portraitMode
            ? "relative w-full max-w-[300px] sm:max-w-[340px] max-h-[56vh] aspect-[9/16] bg-ink brutal-border overflow-hidden mx-auto"
            : "relative w-full max-w-3xl aspect-video bg-ink brutal-border overflow-hidden"
        }
      >
        <iframe
          key={embedUrl}
          src={embedUrl}
          title={item.title}
          onLoad={() => setLoadedUrl(embedUrl)}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className={`absolute inset-0 w-full h-full border-0 block ${
            showVideoLoader ? "opacity-0" : "opacity-100"
          }`}
        />

        {showVideoLoader && (
          <MediaLoader
            label="BUFFERING MOTION REEL"
            sublabel={`${item.tools}${item.duration ? ` // ${item.duration}` : ""}`}
            compact={portraitMode}
          />
        )}
      </div>

      {item.videoUrl && (
        <a
          href={item.videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-paper hover:bg-accent text-ink text-[11px] font-bold uppercase tracking-[0.1em] px-3.5 min-h-[44px] inline-flex items-center border-2 border-ink"
        >
          WATCH ON SOURCE ↗
        </a>
      )}
    </div>
  );
}

export default function MotionGrid({ externalFilter }) {
  const { number, title, initialCount, stepCount } = site.motionSection;
  const [selectedFilter, setSelectedFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(initialCount);
  const [activeIndex, setActiveIndex] = useState(null);
  const [openerEl, setOpenerEl] = useState(null);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [canHoverBg, setCanHoverBg] = useState(false);
  const [sectionRef, isVisible] = useInView();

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

  const filterChips = useMemo(() => {
    const counts = new Map();
    for (const item of motion) {
      for (const tool of getMotionToolTokens(item.tools)) {
        counts.set(tool, (counts.get(tool) || 0) + 1);
      }
      if (item.orientation === "portrait") {
        counts.set("PORTRAIT", (counts.get("PORTRAIT") || 0) + 1);
      } else {
        counts.set("LANDSCAPE", (counts.get("LANDSCAPE") || 0) + 1);
      }
    }
    return [
      { label: "ALL", count: motion.length },
      ...Array.from(counts.entries()).map(([label, count]) => ({
        label,
        count,
      })),
    ];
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

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return motion.filter((item) => {
      if (selectedFilter === "PORTRAIT" && item.orientation !== "portrait") {
        return false;
      }
      if (selectedFilter === "LANDSCAPE" && item.orientation === "portrait") {
        return false;
      }
      if (
        selectedFilter !== "ALL" &&
        selectedFilter !== "PORTRAIT" &&
        selectedFilter !== "LANDSCAPE" &&
        !getMotionToolTokens(item.tools).includes(selectedFilter)
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = `${item.title} ${item.tools} ${item.description}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [selectedFilter, searchQuery]);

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
      id="motion"
      ref={sectionRef}
      onMouseMove={handleSectionMouseMove}
      onMouseLeave={() => setHoveredItem(null)}
      className="relative max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
    >
      {canHoverBg && activeBgItem && activeBgItem.poster && (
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
              src={activeBgItem.poster}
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
              aria-label="Filter motion clips"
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
            id="motion-search"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="SEARCH MOTION // TITLE, TOOL OR KEYWORD..."
          />
        </div>

        <div className={`reveal-block ${isVisible ? "is-visible" : ""}`}>
          {visibleItems.length > 0 ? (
            <MasonryColumns
              items={visibleItems}
              onOpen={handleOpen}
              variant="motion"
              onHoverItem={canHoverBg ? setHoveredItem : undefined}
            />
          ) : searchQuery.trim() ? (
            <ErrorStamp
              code="ERR // NO MATCH FOUND"
              message={`NO MOTION REEL MATCHES "${searchQuery.trim().toUpperCase()}".`}
            />
          ) : (
            <ErrorStamp
              code="ERR // NO MOTION REELS"
              message="ADD ENTRIES IN SRC/DATA/MOTION.JS OR PICK ANOTHER FILTER."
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
        renderMedia={(item) => <MotionModalMedia item={item} />}
      />
    </section>
  );
}
