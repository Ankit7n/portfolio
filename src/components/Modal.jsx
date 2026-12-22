import { useEffect, useLayoutEffect, useRef, useState } from "react";
import ErrorStamp from "./ErrorStamp";
import MediaLoader from "./MediaLoader";
import { useOverlayBackHistory } from "../lib/useOverlayBackHistory";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
const EDGE_SWIPE_GUARD_PX = 28;

function ModalComparisonToggle({ viewMode, onChange, title, canSplit }) {
  const options = canSplit
    ? [
        { id: "before", label: "BEFORE" },
        { id: "split", label: "SPLIT" },
        { id: "after", label: "AFTER" },
      ]
    : [
        { id: "before", label: "BEFORE" },
        { id: "after", label: "AFTER" },
      ];

  return (
    <div
      role="group"
      aria-label={`Comparison view for ${title}`}
      className="border-2 border-ink inline-flex items-stretch shrink-0 bg-paper"
    >
      {options.map((opt, idx) => {
        const active = viewMode === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            disabled={active}
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            className={`tab-wipe ${opt.id === "before" ? "tab-wipe-dark " : ""}px-3 text-[11px] tracking-[0.08em] inline-flex items-center font-bold uppercase min-h-[44px] ${
              idx < options.length - 1 ? "border-r-2 border-ink" : ""
            } ${
              active
                ? opt.id === "before"
                  ? "is-active bg-ink text-accent cursor-default"
                  : "is-active bg-accent text-ink cursor-default"
                : "bg-paper text-ink hover:bg-soft cursor-pointer"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function SplitCompare({ item, splitPct, onSplitChange, onAllLoaded, onLoadError }) {
  const stageRef = useRef(null);
  const afterImgRef = useRef(null);
  const beforeImgRef = useRef(null);
  const afterSrc = item.full;
  const beforeSrc = item.beforeFull || item.beforeThumb;
  const [loadedPair, setLoadedPair] = useState({ after: false, before: false });

  useLayoutEffect(() => {
    const afterDone = Boolean(
      afterImgRef.current?.complete && afterImgRef.current?.naturalWidth > 0
    );
    const beforeDone = Boolean(
      beforeImgRef.current?.complete && beforeImgRef.current?.naturalWidth > 0
    );
    setLoadedPair({ after: afterDone, before: beforeDone });
    if (afterDone && beforeDone) {
      onAllLoaded?.();
    }
  }, [afterSrc, beforeSrc]);

  function markLoaded(side) {
    setLoadedPair((prev) => {
      if (prev[side]) return prev;
      const next = { ...prev, [side]: true };
      if (next.after && next.before) {
        onAllLoaded?.();
      }
      return next;
    });
  }

  function updateFromClientX(clientX) {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const next = Math.round(((clientX - rect.left) / rect.width) * 100);
    onSplitChange(Math.min(100, Math.max(0, next)));
  }

  return (
    <div
      ref={stageRef}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        updateFromClientX(event.clientX);
      }}
      onPointerMove={(event) => {
        if (event.buttons === 0 && event.pointerType === "mouse") return;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          updateFromClientX(event.clientX);
        }
      }}
      style={{
        aspectRatio: item.width && item.height ? `${item.width} / ${item.height}` : "4 / 3",
      }}
      className="relative max-w-full max-h-full h-full w-auto bg-paper border-2 border-ink overflow-hidden select-none touch-none cursor-ew-resize"
    >
      <img
        ref={afterImgRef}
        key={afterSrc}
        src={afterSrc}
        alt={`${item.title} (After)`}
        width={item.width}
        height={item.height}
        onLoad={() => markLoaded("after")}
        onError={() => onLoadError?.()}
        className="w-full h-full object-contain block pointer-events-none"
      />

      <img
        ref={beforeImgRef}
        key={beforeSrc}
        src={beforeSrc}
        alt={`${item.title} (Before)`}
        width={item.beforeWidth || item.width}
        height={item.beforeHeight || item.height}
        onLoad={() => markLoaded("before")}
        onError={() => onLoadError?.()}
        style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
        className="absolute inset-0 w-full h-full object-contain block pointer-events-none bg-paper"
      />

      <span
        aria-hidden="true"
        className="absolute top-2.5 left-2.5 bg-ink text-accent border-2 border-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] pointer-events-none"
      >
        BEFORE
      </span>
      <span
        aria-hidden="true"
        className="absolute top-2.5 right-2.5 bg-accent text-ink border-2 border-ink px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] pointer-events-none"
      >
        AFTER
      </span>

      <div
        aria-hidden="true"
        style={{ left: `${splitPct}%` }}
        className="absolute inset-y-0 -translate-x-1/2 w-[3px] bg-ink pointer-events-none flex items-center justify-center"
      >
        <span className="bg-accent border-2 border-ink text-ink text-[10px] font-bold px-1.5 py-1 whitespace-nowrap shadow-[2px_2px_0_#0A0A0A]">
          ◀|▶
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={splitPct}
        aria-label={`Drag or use arrow keys to compare before and after for ${item.title}`}
        onChange={(event) => onSplitChange(Number(event.target.value))}
        className="sr-only"
      />
    </div>
  );
}

export default function Modal({
  items,
  activeIndex,
  onClose,
  onNavigate,
  openerEl,
  renderMedia,
}) {
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const jumpInputRef = useRef(null);
  const stageImgRef = useRef(null);
  const swipeStartRef = useRef(null);

  const onCloseRef = useRef(onClose);
  const onNavigateRef = useRef(onNavigate);
  const openerRef = useRef(openerEl);
  onCloseRef.current = onClose;
  onNavigateRef.current = onNavigate;
  openerRef.current = openerEl;

  const [viewMode, setViewMode] = useState("after");
  const [splitPct, setSplitPct] = useState(50);
  const [jumpInput, setJumpInput] = useState("1");
  const [jumpError, setJumpError] = useState(null);
  const [imgError, setImgError] = useState(false);
  const [loadedKey, setLoadedKey] = useState("");

  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < items.length;
  useOverlayBackHistory(isOpen, () => onCloseRef.current?.(), "modal");
  const item = isOpen ? items[activeIndex] : null;
  const hasBefore = Boolean(
    !renderMedia && item && (item.beforeFull || item.beforeThumb)
  );
  const aspectMatches = Boolean(
    !item?.beforeWidth ||
      !item?.beforeHeight ||
      !item?.width ||
      !item?.height ||
      Math.abs(item.width / item.height - item.beforeWidth / item.beforeHeight) <=
        0.08
  );
  const canSplit = Boolean(
    hasBefore &&
      (item?.split === true || (item?.split !== false && aspectMatches))
  );

  const usingBefore = hasBefore && viewMode === "before";
  const activeImgSrc = usingBefore
    ? item?.beforeFull || item?.beforeThumb
    : item?.full;
  const loadKey =
    !isOpen || renderMedia
      ? ""
      : `${activeIndex}:${viewMode}:${activeImgSrc || ""}`;

  const assetLoaded = Boolean(!loadKey || loadedKey === loadKey);

  useEffect(() => {
    setViewMode("after");
    setSplitPct(50);
    setJumpError(null);
    setImgError(false);
    if (activeIndex !== null && activeIndex >= 0) {
      setJumpInput(String(activeIndex + 1));
    }
  }, [activeIndex]);

  useEffect(() => {
    setImgError(false);
  }, [viewMode]);

  // Mark already-cached images loaded synchronously before paint (0ms, zero flicker)
  useLayoutEffect(() => {
    if (!loadKey || viewMode === "split") return;
    if (
      stageImgRef.current?.complete &&
      stageImgRef.current?.naturalWidth > 0
    ) {
      setLoadedKey(loadKey);
    }
  }, [loadKey, viewMode]);

  // Quietly prefetch adjacent full-res items and current before-layer once ready
  useEffect(() => {
    if (!isOpen || renderMedia || !assetLoaded || !item) return;
    const toPrefetch = [];
    const beforeLayer = item.beforeFull || item.beforeThumb;
    if (beforeLayer) toPrefetch.push(beforeLayer);
    if (items.length > 1) {
      const nextItem = items[(activeIndex + 1) % items.length];
      const prevItem = items[(activeIndex - 1 + items.length) % items.length];
      if (nextItem?.full) toPrefetch.push(nextItem.full);
      if (prevItem?.full) toPrefetch.push(prevItem.full);
    }
    for (const src of toPrefetch) {
      const preloader = new window.Image();
      preloader.src = src;
    }
  }, [isOpen, renderMedia, assetLoaded, item, items, activeIndex]);

  // Body scroll lock & initial focus happen ONLY on open/close so moving mouse never steals input focus
  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      if (openerRef.current && typeof openerRef.current.focus === "function") {
        openerRef.current.focus();
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }

      const isInputFocused = document.activeElement?.tagName === "INPUT";

      if (event.key === "ArrowLeft" && !isInputFocused && items.length > 1) {
        event.preventDefault();
        onNavigateRef.current?.((activeIndex - 1 + items.length) % items.length);
        return;
      }

      if (event.key === "ArrowRight" && !isInputFocused && items.length > 1) {
        event.preventDefault();
        onNavigateRef.current?.((activeIndex + 1) % items.length);
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            event.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, activeIndex, items.length]);

  if (!isOpen || !item) return null;

  function handleJumpSubmit(event) {
    event.preventDefault();
    const raw = jumpInput.trim();
    const parsed = Number(raw);
    if (!raw || !Number.isInteger(parsed) || parsed < 1 || parsed > items.length) {
      setJumpError({
        key: Date.now(),
        text: `INVALID INDEX "${raw || "EMPTY"}" — ENTER 1 TO ${items.length}.`,
      });
      jumpInputRef.current?.focus();
      return;
    }
    setJumpError(null);
    onNavigate(parsed - 1);
  }

  const indexLabel = String(activeIndex + 1).padStart(2, "0");
  const metaLine = item.category
    ? `${indexLabel} / ${item.category} / ${item.tools}`
    : `${indexLabel} / ${item.tools}`;

  const activeImgWidth =
    usingBefore && item.beforeWidth ? item.beforeWidth : item.width;
  const activeImgHeight =
    usingBefore && item.beforeHeight ? item.beforeHeight : item.height;
  const showMediaLoader = Boolean(!renderMedia && !imgError && !assetLoaded);
  const modalLoaderLabel =
    viewMode === "before"
      ? "SYNCING LAYER // BEFORE"
      : viewMode === "split"
        ? "ALIGNING SPLIT COMPARE"
        : "FETCHING FULL-RES";

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/70 flex items-center justify-center sm:p-6"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(event) => event.stopPropagation()}
        className={`${
          renderMedia ? "" : "modal-snap "
        }w-full h-[100dvh] sm:h-[90vh] sm:max-w-4xl bg-paper brutal-box flex flex-col overflow-hidden`}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 bg-paper shrink-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <p className="text-[11px] sm:text-xs font-bold tracking-[0.08em] uppercase text-ink wrap-anywhere">
              {metaLine}
            </p>
            {renderMedia && (
              <span className="bg-accent border-2 border-ink px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-ink shrink-0">
                NOW PLAYING
              </span>
            )}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="bg-accent text-ink text-xs font-bold tracking-[0.1em] uppercase px-3.5 min-h-[44px] inline-flex items-center brutal-box brutal-box-interactive cursor-pointer shrink-0"
          >
            CLOSE X
          </button>
        </div>

        <div
          onTouchStart={(event) => {
            if (viewMode === "split" || items.length <= 1 || event.touches.length !== 1) {
              swipeStartRef.current = null;
              return;
            }
            const t = event.touches[0];
            // Leave outer left/right screen edges free for Android/iOS OS back gesture
            if (
              t.clientX <= EDGE_SWIPE_GUARD_PX ||
              t.clientX >= window.innerWidth - EDGE_SWIPE_GUARD_PX
            ) {
              swipeStartRef.current = null;
              return;
            }
            swipeStartRef.current = { x: t.clientX, y: t.clientY };
          }}
          onTouchEnd={(event) => {
            const start = swipeStartRef.current;
            swipeStartRef.current = null;
            if (!start || viewMode === "split" || items.length <= 1) return;
            const t = event.changedTouches[0];
            const dx = t.clientX - start.x;
            const dy = t.clientY - start.y;
            if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3) {
              if (dx < 0) {
                onNavigate((activeIndex + 1) % items.length);
              } else {
                onNavigate((activeIndex - 1 + items.length) % items.length);
              }
            }
          }}
          className="relative flex-1 min-h-0 bg-soft border-y-2 sm:border-y-[3px] border-ink flex items-center justify-center p-2.5 sm:p-5 overflow-hidden"
        >
          {hasBefore && viewMode === "before" && (
            <span
              aria-hidden="true"
              className="absolute top-3 left-3 bg-ink text-accent border-2 border-accent px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.1em]"
            >
              BEFORE
            </span>
          )}
          {renderMedia ? (
            renderMedia(item)
          ) : imgError ? (
            <ErrorStamp
              code="ERR // ASSET FAILED"
              message={`COULD NOT LOAD "${item.title}".`}
              className="max-w-md"
            />
          ) : canSplit && viewMode === "split" ? (
            <SplitCompare
              key={`${item.file || item.title}-split`}
              item={item}
              splitPct={splitPct}
              onSplitChange={setSplitPct}
              onAllLoaded={() => setLoadedKey(loadKey)}
              onLoadError={() => setImgError(true)}
            />
          ) : (
            <img
              ref={stageImgRef}
              key={activeImgSrc}
              src={activeImgSrc}
              alt={`${item.title}${usingBefore ? " (Before)" : ""}`}
              width={activeImgWidth}
              height={activeImgHeight}
              onLoad={() => setLoadedKey(loadKey)}
              onError={() => setImgError(true)}
              className={`max-w-full max-h-full w-auto h-auto object-contain block ${
                showMediaLoader ? "opacity-0" : "opacity-100"
              }`}
            />
          )}

          {showMediaLoader && (
            <MediaLoader
              label={modalLoaderLabel}
              sublabel={`${item.tools} // ${indexLabel}`}
            />
          )}
        </div>

        <div className="p-3.5 sm:p-5 bg-paper flex flex-col gap-3 shrink-0 max-h-[38vh] sm:max-h-[34vh] overflow-y-auto">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 sm:gap-3">
            {hasBefore && (
              <div className="sm:order-last self-start sm:self-auto">
                <ModalComparisonToggle
                  viewMode={viewMode}
                  onChange={setViewMode}
                  title={item.title}
                  canSplit={canSplit}
                />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h3
                id="modal-title"
                className="font-bold text-sm sm:text-base uppercase text-ink wrap-anywhere"
              >
                {item.title}
              </h3>
              {item.description && (
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-ink wrap-anywhere">
                  {item.description}
                </p>
              )}
            </div>
          </div>

          {jumpError && (
            <ErrorStamp
              key={jumpError.key}
              code="ERR // OUT OF RANGE"
              message={jumpError.text}
              compact
            />
          )}

          {items.length > 1 && (
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  onNavigate((activeIndex - 1 + items.length) % items.length)
                }
                className="bg-paper hover:bg-accent text-ink text-[11px] sm:text-xs font-bold tracking-[0.08em] uppercase px-2.5 sm:px-4 min-h-[44px] inline-flex items-center brutal-box brutal-box-interactive cursor-pointer shrink-0"
              >
                ← PREV
              </button>

              <form
                noValidate
                onSubmit={handleJumpSubmit}
                className="inline-flex items-center gap-1.5 min-w-0"
              >
                <label htmlFor="modal-jump-input" className="sr-only">
                  Jump to item number
                </label>
                <input
                  ref={jumpInputRef}
                  id="modal-jump-input"
                  type="text"
                  inputMode="numeric"
                  aria-invalid={Boolean(jumpError)}
                  value={jumpInput}
                  onChange={(e) => {
                    setJumpInput(e.target.value);
                    if (jumpError) setJumpError(null);
                  }}
                  onFocus={(e) => e.currentTarget.select()}
                  className={`w-11 sm:w-14 min-h-[44px] border-2 border-ink text-center text-xs font-bold text-ink px-1 ${
                    jumpError ? "bg-accent" : "bg-paper focus:bg-accent"
                  }`}
                />
                <span className="text-[11px] sm:text-xs font-bold uppercase text-ink shrink-0">
                  / {items.length}
                </span>
                <button
                  type="submit"
                  className="bg-soft hover:bg-accent text-ink border-2 border-ink text-[10px] sm:text-[11px] font-bold uppercase px-2 sm:px-2.5 min-h-[44px] cursor-pointer shrink-0"
                >
                  GO
                </button>
              </form>

              <button
                type="button"
                onClick={() => onNavigate((activeIndex + 1) % items.length)}
                className="bg-paper hover:bg-accent text-ink text-[11px] sm:text-xs font-bold tracking-[0.08em] uppercase px-2.5 sm:px-4 min-h-[44px] inline-flex items-center brutal-box brutal-box-interactive cursor-pointer shrink-0"
              >
                NEXT →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
