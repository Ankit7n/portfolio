import { useEffect, useRef } from "react";
import { site } from "../data/site";

const RAY_ANGLES = Array.from({ length: 16 }, (_, i) => i * 22.5);

const STARS = [
  { x: 26, y: 36, size: 7, color: "#FFE600", alt: false },
  { x: 64, y: 24, size: 5, color: "#F2F0E6", alt: true },
  { x: 96, y: 60, size: 6, color: "#FFE600", alt: false },
  { x: 32, y: 112, size: 6, color: "#F2F0E6", alt: true },
  { x: 56, y: 158, size: 5, color: "#FFE600", alt: false },
  { x: 164, y: 34, size: 6, color: "#FFE600", alt: true },
  { x: 292, y: 138, size: 7, color: "#FFE600", alt: false },
  { x: 28, y: 212, size: 5, color: "#FFE600", alt: true },
  { x: 294, y: 218, size: 5, color: "#F2F0E6", alt: false },
];

const LEFT_NODES = [
  { x: 24, y: 34, color: "#FFE600", delay: "40ms" },
  { x: 62, y: 22, color: "#F2F0E6", delay: "120ms" },
  { x: 94, y: 58, color: "#FFE600", delay: "200ms" },
  { x: 30, y: 110, color: "#F2F0E6", delay: "290ms" },
  { x: 54, y: 156, color: "#FFE600", delay: "380ms" },
  { x: 162, y: 32, color: "#FFE600", delay: "320ms" },
];

function fourPointStarPath(cx, cy, r) {
  const inner = r * 0.28;
  return `M${cx},${cy - r} L${cx + inner},${cy - inner} L${cx + r},${cy} L${cx + inner},${cy + inner} L${cx},${cy + r} L${cx - inner},${cy + inner} L${cx - r},${cy} L${cx - inner},${cy - inner} Z`;
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

export default function AboutMoonPortrait({
  active,
  locked,
  onHoverChange,
  onToggleLock,
}) {
  const { alt, caption, bust, moon } = site.portrait.aboutCutout;
  const stageRef = useRef(null);
  const starsLayerRef = useRef(null);
  const moonLayerRef = useRef(null);
  const bustLayerRef = useRef(null);
  const animRef = useRef({
    cx: 0,
    cy: 0,
    tx: 0,
    ty: 0,
    rafId: 0,
  });

  function applyDepth() {
    const s = animRef.current;
    if (starsLayerRef.current) {
      starsLayerRef.current.style.transform = `translate3d(${(s.cx * -5).toFixed(
        2
      )}px, ${(s.cy * -4).toFixed(2)}px, 0)`;
    }
    if (moonLayerRef.current) {
      moonLayerRef.current.style.transform = `translate3d(${(s.cx * -9).toFixed(
        2
      )}px, ${(s.cy * -6).toFixed(2)}px, 0)`;
    }
    if (bustLayerRef.current) {
      bustLayerRef.current.style.transform = `translate3d(${(s.cx * 7).toFixed(
        2
      )}px, ${(s.cy * 5).toFixed(2)}px, 0)`;
    }
  }

  function startDepthLoop() {
    const s = animRef.current;
    if (s.rafId) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      s.cx = s.tx;
      s.cy = s.ty;
      applyDepth();
      return;
    }

    function tick() {
      const state = animRef.current;
      state.cx += (state.tx - state.cx) * 0.14;
      state.cy += (state.ty - state.cy) * 0.14;
      applyDepth();

      if (
        Math.abs(state.tx - state.cx) < 0.005 &&
        Math.abs(state.ty - state.cy) < 0.005
      ) {
        state.cx = state.tx;
        state.cy = state.ty;
        applyDepth();
        state.rafId = 0;
        return;
      }
      state.rafId = requestAnimationFrame(tick);
    }

    s.rafId = requestAnimationFrame(tick);
  }

  useEffect(() => {
    applyDepth();
    const s = animRef.current;
    return () => {
      if (s.rafId) {
        cancelAnimationFrame(s.rafId);
        s.rafId = 0;
      }
    };
  }, []);

  useEffect(() => {
    if (!active && !locked) {
      animRef.current.tx = 0;
      animRef.current.ty = 0;
      startDepthLoop();
    }
  }, [active, locked]);

  function handlePointerMove(event) {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    animRef.current.tx = clamp(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -1,
      1
    );
    animRef.current.ty = clamp(
      ((event.clientY - rect.top) / rect.height) * 2 - 1,
      -1,
      1
    );
    startDepthLoop();
  }

  function handleMouseEnter(event) {
    onHoverChange(true);
    handlePointerMove(event);
  }

  function handleMouseLeave() {
    onHoverChange(false);
    if (!locked) {
      animRef.current.tx = 0;
      animRef.current.ty = 0;
      startDepthLoop();
    }
  }

  return (
    <button
      ref={stageRef}
      type="button"
      onClick={onToggleLock}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handlePointerMove}
      onMouseLeave={handleMouseLeave}
      aria-pressed={locked}
      aria-label={
        active
          ? `${alt} — blueprint eclipse night-sky constellations active. Click to reset.`
          : `${alt} — monochrome bust with shining moon. Hover or click to animate.`
      }
      className={`relative flex flex-col justify-end w-full h-full min-h-[295px] aspect-[9/10] cursor-pointer focus-visible:outline-[3px] focus-visible:outline-ink focus-visible:outline-offset-4 overflow-hidden px-2 pt-3 pb-3 ${
        active
          ? "bg-ink border-2 border-ink"
          : "bg-transparent border-2 border-transparent"
      }`}
    >
      {/* Night-Sky Blueprint Eclipse layer (Trim Paths draw + signal pulse + shooting comet + 2.5D depth) */}
      {active && (
        <div
          ref={starsLayerRef}
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 z-0 will-change-transform"
        >
          <svg
            viewBox="0 0 320 355"
            className="w-full h-full"
            fill="none"
          >
            {/* Trim Paths draw-in along primary constellation wireframe */}
            <polyline
              points="26,36 64,24 96,60 32,112 56,158"
              stroke="#FFE600"
              strokeOpacity="0.45"
              strokeWidth="1.4"
              className="about-constellation-draw"
            />
            <polyline
              points="26,36 64,24 96,60 32,112 56,158"
              stroke="#FFE600"
              strokeOpacity="0.95"
              strokeWidth="2"
              className="about-constellation-signal"
            />

            {/* Connecting star bridge up to top-right Moon */}
            <polyline
              points="96,60 164,34 218,52"
              stroke="#F2F0E6"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              className="about-constellation-draw"
              style={{ animationDelay: "160ms" }}
            />
            <polyline
              points="96,60 164,34 218,52"
              stroke="#FFE600"
              strokeOpacity="0.85"
              strokeWidth="1.8"
              className="about-constellation-signal"
            />

            {/* Diagonal vector shooting comet streak */}
            <g className="about-comet-streak">
              <line
                x1="0"
                y1="56"
                x2="58"
                y2="74"
                stroke="#FFE600"
                strokeWidth="2"
              />
              <rect x="56" y="72" width="4" height="4" fill="#F2F0E6" />
            </g>

            {/* Staggered square anchor nodes snapping in as lines arrive */}
            {LEFT_NODES.map((node) => (
              <rect
                key={`${node.x}-${node.y}`}
                x={node.x}
                y={node.y}
                width="4"
                height="4"
                fill={node.color}
                className="about-node-pop"
                style={{ animationDelay: node.delay }}
              />
            ))}

            {/* Twinkling 4-point SVG stars */}
            {STARS.map((star) => (
              <path
                key={`${star.x}-${star.y}`}
                d={fourPointStarPath(star.x, star.y, star.size)}
                fill={star.color}
                className={
                  star.alt ? "about-star-twinkle-alt" : "about-star-twinkle"
                }
              />
            ))}
          </svg>
        </div>
      )}

      {/* Moon + concentric sunburst rays with mid-depth parallax */}
      <div
        ref={moonLayerRef}
        className="pointer-events-none select-none absolute top-[5%] right-[5%] w-[26%] aspect-square z-10 will-change-transform"
      >
        <svg
          viewBox="0 0 200 200"
          aria-hidden="true"
          className={`absolute -inset-[55%] w-[210%] h-[210%] z-0 ${
            active ? "about-rays-spin-fast" : "about-rays-spin"
          }`}
          fill="none"
        >
          <circle
            cx="100"
            cy="100"
            r="62"
            stroke={active ? "#FFE600" : "#0A0A0A"}
            strokeOpacity={active ? "0.45" : "0.2"}
            strokeWidth="1.4"
            strokeDasharray="4 5"
          />
          {RAY_ANGLES.map((deg, idx) => {
            const isMajor = idx % 2 === 0;
            const rStart = 54;
            const rEnd = isMajor ? (active ? 94 : 84) : active ? 80 : 72;
            const rad = (deg * Math.PI) / 180;
            const x1 = (100 + rStart * Math.cos(rad)).toFixed(1);
            const y1 = (100 + rStart * Math.sin(rad)).toFixed(1);
            const x2 = (100 + rEnd * Math.cos(rad)).toFixed(1);
            const y2 = (100 + rEnd * Math.sin(rad)).toFixed(1);

            return (
              <line
                key={deg}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={
                  isMajor ? "#FFE600" : active ? "#F2F0E6" : "#0A0A0A"
                }
                strokeOpacity={
                  active ? (isMajor ? "0.95" : "0.6") : isMajor ? "0.8" : "0.3"
                }
                strokeWidth={isMajor ? (active ? "3" : "2.4") : "1.5"}
              />
            );
          })}
        </svg>

        <div className="relative z-10 w-full h-full about-moon-shine">
          <img
            src={moon.restSrc}
            alt=""
            width={moon.width}
            height={moon.height}
            loading="lazy"
            aria-hidden="true"
            className={`w-full h-auto max-w-full ${active ? "hidden" : "block"}`}
          />
          <img
            src={moon.hoverSrc}
            alt=""
            width={moon.width}
            height={moon.height}
            loading="lazy"
            aria-hidden="true"
            className={`w-full h-auto max-w-full ${active ? "block" : "hidden"}`}
          />
        </div>
      </div>

      {/* Foreground 2.5D bust + CODESIGN stamp */}
      <div
        ref={bustLayerRef}
        className="pointer-events-none select-none relative z-20 w-full flex flex-col items-center will-change-transform"
      >
        <img
          src={bust.monoSrc}
          alt={!active ? alt : ""}
          width={bust.width}
          height={bust.height}
          loading="lazy"
          aria-hidden={active}
          className={`w-[86%] h-auto max-w-full ${active ? "hidden" : "block"}`}
        />
        <img
          src={bust.colorSrc}
          alt={active ? alt : ""}
          width={bust.width}
          height={bust.height}
          loading="lazy"
          aria-hidden={!active}
          className={`w-[86%] h-auto max-w-full ${active ? "block" : "hidden"}`}
        />

        <span
          className={`mt-2 px-3 py-1 border-2 border-ink text-[11px] font-bold uppercase tracking-[0.26em] ${
            active ? "bg-accent text-ink" : "bg-soft text-ink"
          }`}
        >
          {caption}
        </span>
      </div>
    </button>
  );
}
