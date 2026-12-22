import { useEffect, useLayoutEffect, useRef, useState } from "react";
import BeforeAfterToggle from "./BeforeAfterToggle";
import MediaLoader from "./MediaLoader";

const MIN_ASPECT = 1 / 1.6;
const MAX_ASPECT = 16 / 9;

export function getClampedAspect(width, height) {
  if (!width || !height) return 1;
  const ratio = width / height;
  if (ratio < MIN_ASPECT) return MIN_ASPECT;
  if (ratio > MAX_ASPECT) return MAX_ASPECT;
  return ratio;
}

export default function Tile({
  item,
  index,
  onOpen,
  variant = "work",
  onHoverItem,
}) {
  const isMotion = variant === "motion";
  const videoRef = useRef(null);
  const openBtnRef = useRef(null);
  const cardImgRef = useRef(null);
  const inViewportRef = useRef(false);
  const activeIntentRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [previewProgress, setPreviewProgress] = useState(0);
  const [previewMode, setPreviewMode] = useState("none"); // "auto" | "hover" | "none"
  const [showBefore, setShowBefore] = useState(false);
  const [switchingToSrc, setSwitchingToSrc] = useState("");
  const [loadedSrc, setLoadedSrc] = useState("");
  const [mobileSpotlit, setMobileSpotlit] = useState(false);

  const hasBefore =
    !isMotion && Boolean(item.beforeThumb || item.beforeFull);

  function handleBeforeToggle(nextShowBefore) {
    if (nextShowBefore === showBefore) return;
    const nextSrc = nextShowBefore
      ? item.beforeThumb || item.beforeFull
      : item.thumb;
    setSwitchingToSrc(nextSrc || "");
    setShowBefore(nextShowBefore);
  }

  useEffect(() => {
    if (typeof window === "undefined" || !openBtnRef.current) return undefined;
    const fineHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const mobileWidth = window.matchMedia("(max-width: 767px)");
    if (fineHover.matches && !mobileWidth.matches) {
      setMobileSpotlit(false);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setMobileSpotlit(entry.isIntersecting);
        }
      },
      { rootMargin: "-32% 0px -32% 0px", threshold: 0.1 }
    );

    observer.observe(openBtnRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isMotion || !item.preview || typeof window === "undefined") {
      setPreviewMode("none");
      return undefined;
    }

    const hoverFineQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const mobileWidthQuery = window.matchMedia("(max-width: 767px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    function update() {
      if (motionQuery.matches) {
        setPreviewMode("none");
      } else if (mobileWidthQuery.matches || !hoverFineQuery.matches) {
        setPreviewMode("auto");
      } else {
        setPreviewMode("hover");
      }
    }

    update();
    hoverFineQuery.addEventListener("change", update);
    mobileWidthQuery.addEventListener("change", update);
    motionQuery.addEventListener("change", update);

    return () => {
      hoverFineQuery.removeEventListener("change", update);
      mobileWidthQuery.removeEventListener("change", update);
      motionQuery.removeEventListener("change", update);
    };
  }, [isMotion, item.preview]);

  function startPreview() {
    if (previewMode === "none" || !videoRef.current) return;
    const video = videoRef.current;
    video.muted = true;

    if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      video.load();
    }

    if (video.readyState < 3) {
      setIsBuffering(true);
    }

    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          setIsBuffering(false);
          if (activeIntentRef.current) {
            setIsPlaying(true);
          }
        })
        .catch(() => {
          if (!activeIntentRef.current) {
            setIsBuffering(false);
            setIsPlaying(false);
            return;
          }
          video.load();
          video
            .play()
            .then(() => {
              setIsBuffering(false);
              setIsPlaying(true);
            })
            .catch(() => {
              setIsBuffering(false);
              setIsPlaying(false);
            });
        });
    } else {
      setIsBuffering(false);
      setIsPlaying(true);
    }
  }

  function stopPreview(resetTime = false) {
    if (!videoRef.current) return;
    videoRef.current.pause();
    if (resetTime) {
      setPreviewProgress(0);
      try {
        videoRef.current.currentTime = 0;
      } catch {
        // Ignore if media was evicted while in background
      }
    }
    setIsBuffering(false);
    setIsPlaying(false);
  }

  useEffect(() => {
    if (previewMode !== "auto" || !openBtnRef.current) {
      return undefined;
    }

    const el = openBtnRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          activeIntentRef.current = entry.isIntersecting;
          if (entry.isIntersecting && !document.hidden) {
            startPreview();
          } else {
            stopPreview(false);
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);

    function handleVisibilityOrFocus() {
      if (document.hidden) {
        stopPreview(false);
      } else if (activeIntentRef.current) {
        startPreview();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    window.addEventListener("focus", handleVisibilityOrFocus);

    return () => {
      activeIntentRef.current = false;
      stopPreview(false);
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("focus", handleVisibilityOrFocus);
    };
  }, [previewMode]);

  useEffect(() => {
    if (previewMode !== "hover") return undefined;

    function handleVisibilityOrFocus() {
      if (document.hidden) {
        stopPreview(true);
      } else if (
        activeIntentRef.current ||
        document.activeElement === openBtnRef.current
      ) {
        startPreview();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    window.addEventListener("focus", handleVisibilityOrFocus);

    return () => {
      activeIntentRef.current = false;
      stopPreview(true);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("focus", handleVisibilityOrFocus);
    };
  }, [previewMode]);

  const num = String(index + 1).padStart(2, "0");
  const isPortraitMotion = isMotion && item.orientation === "portrait";
  const aspectRatio = isMotion
    ? isPortraitMotion
      ? 9 / 16
      : 16 / 9
    : getClampedAspect(item.width, item.height);
  const usingBefore = !isMotion && showBefore && Boolean(item.beforeThumb || item.beforeFull);
  const imgSrc = isMotion
    ? item.poster
    : usingBefore
      ? item.beforeThumb || item.beforeFull
      : item.thumb;
  const imgWidth = isMotion
    ? isPortraitMotion
      ? 1080
      : 1280
    : usingBefore && item.beforeWidth
      ? item.beforeWidth
      : item.width;
  const imgHeight = isMotion
    ? isPortraitMotion
      ? 1920
      : 720
    : usingBefore && item.beforeHeight
      ? item.beforeHeight
      : item.height;
  const beforeAspectDiffers =
    usingBefore &&
    item.beforeWidth &&
    item.beforeHeight &&
    Math.abs(item.beforeWidth / item.beforeHeight - aspectRatio) > 0.08;
  const useContain = beforeAspectDiffers;
  const caption = item.category
    ? `${num} / ${item.category} / ${item.tools}`
    : `${num} / ${item.title} / ${item.tools}`;
  const showCardLoader = Boolean(hasBefore && switchingToSrc && switchingToSrc === imgSrc);
  const showBlueprintSkeleton = Boolean(
    imgSrc && !showCardLoader && loadedSrc !== imgSrc
  );

  useLayoutEffect(() => {
    if (!imgSrc) return;
    if (cardImgRef.current?.complete && cardImgRef.current?.naturalWidth > 0) {
      setLoadedSrc(imgSrc);
      if (switchingToSrc === imgSrc) {
        setSwitchingToSrc("");
      }
    }
  }, [imgSrc, switchingToSrc]);

  return (
    <article
      className="group w-full bg-paper brutal-box brutal-box-interactive overflow-hidden card-filter-snap"
      style={{ animationDelay: `${Math.min(index, 5) * 28}ms` }}
    >
      <button
        ref={openBtnRef}
        type="button"
        onClick={() => {
          if (isPlaying) stopPreview(true);
          onOpen(index, openBtnRef.current);
        }}
        onMouseEnter={() => {
          if (onHoverItem) {
            onHoverItem(item);
          }
          if (previewMode === "hover") {
            activeIntentRef.current = true;
            startPreview();
          }
        }}
        onMouseLeave={() => {
          if (onHoverItem) {
            onHoverItem(null);
          }
          if (previewMode === "hover") {
            activeIntentRef.current = false;
            stopPreview(true);
          }
        }}
        onFocus={
          previewMode === "hover"
            ? () => {
                activeIntentRef.current = true;
                startPreview();
              }
            : undefined
        }
        onBlur={
          previewMode === "hover"
            ? () => {
                activeIntentRef.current = false;
                stopPreview(true);
              }
            : undefined
        }
        aria-label={`Open ${item.title}${showBefore ? " (Before)" : ""}`}
        className="w-full text-left block cursor-pointer"
      >
        <div
          className={`relative w-full overflow-hidden ${
            isMotion && !imgSrc ? "bg-ink" : "bg-soft"
          }`}
          style={{ aspectRatio }}
        >
          {imgSrc && (
            <img
              ref={cardImgRef}
              key={imgSrc}
              src={imgSrc}
              alt={`${item.title}${showBefore ? " (Before)" : ""}`}
              width={imgWidth}
              height={imgHeight}
              decoding="async"
              onLoad={() => {
                setLoadedSrc(imgSrc);
                setSwitchingToSrc("");
              }}
              onError={() => {
                setLoadedSrc(imgSrc);
                setSwitchingToSrc("");
              }}
              className={`w-full h-full block max-w-full ${
                useContain
                  ? "object-contain"
                  : "object-cover md:group-hover:scale-[1.04] motion-reduce:md:group-hover:scale-100"
              } ${showCardLoader || showBlueprintSkeleton ? "opacity-0" : "opacity-100"}`}
            />
          )}

          {showBlueprintSkeleton && (
            <div
              role="status"
              aria-live="polite"
              aria-label={`Loading ${item.title}`}
              className="card-blueprint-skeleton absolute inset-0 z-10 bg-soft overflow-hidden pointer-events-none"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(10, 10, 10, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(10, 10, 10, 0.08) 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            >
              <div
                aria-hidden="true"
                className="media-scan-line absolute inset-x-0 h-[3px] bg-accent border-y border-ink/25"
              />
              <span
                aria-hidden="true"
                className="absolute top-2.5 left-2.5 w-3 h-3 border-t-2 border-l-2 border-ink"
              />
              <span
                aria-hidden="true"
                className="absolute top-2.5 right-2.5 w-3 h-3 border-t-2 border-r-2 border-ink"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-2.5 left-2.5 w-3 h-3 border-b-2 border-l-2 border-ink"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-2.5 right-2.5 w-3 h-3 border-b-2 border-r-2 border-ink"
              />
              <div className="absolute bottom-3 left-3 bg-paper border-2 border-ink px-2 py-1 inline-flex items-center gap-1.5 shadow-[2px_2px_0_#0A0A0A]">
                <span
                  aria-hidden="true"
                  className="w-2 h-2 bg-accent border border-ink blink-step shrink-0"
                />
                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink">
                  SYNCING // {num}
                </span>
              </div>
            </div>
          )}

          {showCardLoader && (
            <MediaLoader
              compact
              label={showBefore ? "LOADING BEFORE" : "LOADING AFTER"}
            />
          )}

          {hasBefore && showBefore && (
            <span
              aria-hidden="true"
              className="absolute top-2.5 left-2.5 bg-ink text-accent border-2 border-accent px-2 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.1em] pointer-events-none"
            >
              BEFORE
            </span>
          )}

          {isMotion && previewMode !== "none" && item.preview && (
            <video
              ref={videoRef}
              src={item.preview}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              onPlaying={() => {
                setIsBuffering(false);
                setIsPlaying(true);
              }}
              onCanPlay={() => setIsBuffering(false)}
              onWaiting={() => {
                if (activeIntentRef.current) setIsBuffering(true);
              }}
              onPause={() => setIsPlaying(false)}
              onError={() => {
                setIsBuffering(false);
                setIsPlaying(false);
              }}
              onTimeUpdate={(event) => {
                const vid = event.currentTarget;
                if (vid.duration > 0) {
                  setPreviewProgress((vid.currentTime / vid.duration) * 100);
                }
              }}
              className={`absolute inset-0 w-full h-full max-w-full object-cover md:group-hover:scale-[1.03] motion-reduce:md:group-hover:scale-100 ${
                isPlaying ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            />
          )}

          {isMotion && isBuffering && !isPlaying && (
            <span
              role="status"
              aria-live="polite"
              className="absolute top-2.5 left-2.5 bg-accent text-ink border-2 border-ink px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] inline-flex items-center gap-1.5 shadow-[2px_2px_0_#0A0A0A] pointer-events-none"
            >
              <span
                aria-hidden="true"
                className="w-2 h-2 bg-ink blink-step shrink-0"
              />
              <span>BUFFERING...</span>
            </span>
          )}

          {isMotion && isPlaying && (
            <>
              <span
                aria-hidden="true"
                className="absolute top-2.5 left-2.5 bg-ink text-accent border-2 border-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] pointer-events-none"
              >
                LOOPING
              </span>
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-[3px] bg-accent border-t border-ink pointer-events-none"
                style={{ width: `${previewProgress}%` }}
              />
            </>
          )}

          {isMotion && !isPlaying && (
            <span
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <span className="w-11 h-11 bg-accent brutal-border flex items-center justify-center">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <polygon points="3,2 14,8 3,14" fill="#0A0A0A" />
                </svg>
              </span>
            </span>
          )}
        </div>
      </button>

      <div
        className={`border-t-2 sm:border-t-[3px] border-ink group-hover:bg-accent px-3 py-1.5 min-h-[44px] flex flex-wrap items-center justify-between gap-2 ${
          mobileSpotlit ? "bg-accent" : "bg-paper"
        }`}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => {
            if (isPlaying) stopPreview(true);
            onOpen(index, openBtnRef.current);
          }}
          className="text-[11px] sm:text-xs font-bold tracking-[0.06em] uppercase text-ink text-left wrap-anywhere flex-1 min-h-[44px] py-1 cursor-pointer"
        >
          {caption}
        </button>

        {hasBefore && (
          <BeforeAfterToggle
            showBefore={showBefore}
            onChange={handleBeforeToggle}
            title={item.title}
            size="sm"
          />
        )}
      </div>
    </article>
  );
}
