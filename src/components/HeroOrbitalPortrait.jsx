import { useEffect, useRef } from "react";
import { site } from "../data/site";

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export default function HeroOrbitalPortrait({
  active,
  locked,
  autoOrbit = false,
  onHoverChange,
  onToggleLock,
  onOrbitProgress,
}) {
  const { alt, head, moon } = site.portrait.heroCutout;
  const stageRef = useRef(null);
  const moonLayerRef = useRef(null);
  const isTouchScrubbingRef = useRef(false);
  const animStateRef = useRef({
    curMoon: 0.84,
    targetMoon: 0.84,
    rafId: 0,
  });

  function applyTransforms() {
    const stage = stageRef.current;
    const moonEl = moonLayerRef.current;
    if (!stage || !moonEl) return;

    const { width, height } = stage.getBoundingClientRect();
    const s = animStateRef.current;

    // Moon smoothly arcs horizontally opposite cursor across the upper sky without touching the curls.
    const moonX = s.curMoon * (width * 0.41);
    const moonY = s.curMoon * s.curMoon * (height * 0.14);
    const moonRot = s.curMoon * 16;

    moonEl.style.transform = `translate3d(calc(-50% + ${moonX.toFixed(
      2
    )}px), ${moonY.toFixed(2)}px, 0) rotate(${moonRot.toFixed(2)}deg)`;

    if (onOrbitProgress) {
      const norm = clamp((s.curMoon / 0.92 + 1) / 2, 0, 1);
      onOrbitProgress(norm);
    }
  }

  function startLerpLoop() {
    const s = animStateRef.current;
    if (s.rafId) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      s.curMoon = s.targetMoon;
      applyTransforms();
      return;
    }

    function tick() {
      const state = animStateRef.current;
      state.curMoon += (state.targetMoon - state.curMoon) * 0.16;
      applyTransforms();

      if (Math.abs(state.targetMoon - state.curMoon) < 0.002) {
        state.curMoon = state.targetMoon;
        applyTransforms();
        state.rafId = 0;
        return;
      }

      state.rafId = requestAnimationFrame(tick);
    }

    s.rafId = requestAnimationFrame(tick);
  }

  useEffect(() => {
    applyTransforms();
    const s = animStateRef.current;
    return () => {
      if (s.rafId) {
        cancelAnimationFrame(s.rafId);
        s.rafId = 0;
      }
    };
  }, []);

  // Gentle idle Moon sweep on touch devices when active automatically
  useEffect(() => {
    if (!autoOrbit || typeof window === "undefined") return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    let autoRaf = 0;
    const startTime = performance.now();

    function stepAuto(now) {
      if (!isTouchScrubbingRef.current) {
        const elapsedSec = (now - startTime) / 1000;
        // Slow sinusoidal orbit sweep (~5.5s cycle) across [-0.85 .. +0.85]
        animStateRef.current.targetMoon = Math.cos(elapsedSec * 1.15) * 0.85;
        animStateRef.current.curMoon +=
          (animStateRef.current.targetMoon - animStateRef.current.curMoon) * 0.12;
        applyTransforms();
      }
      autoRaf = requestAnimationFrame(stepAuto);
    }

    autoRaf = requestAnimationFrame(stepAuto);
    return () => cancelAnimationFrame(autoRaf);
  }, [autoOrbit]);

  useEffect(() => {
    if (autoOrbit) return;
    if (!active && !locked) {
      animStateRef.current.targetMoon = 0.84;
      startLerpLoop();
    } else if (locked) {
      if (Math.abs(animStateRef.current.targetMoon - 0.84) < 0.05) {
        animStateRef.current.targetMoon = -0.84;
        startLerpLoop();
      }
    }
  }, [active, locked, autoOrbit]);

  function updateFromClientX(clientX) {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;

    const nx = clamp(((clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    const curvedOpposite = Math.tanh(-nx * 2.1) / Math.tanh(2.1);

    animStateRef.current.targetMoon = clamp(curvedOpposite * 0.92, -0.92, 0.92);
    startLerpLoop();
  }

  function handlePointerMove(event) {
    updateFromClientX(event.clientX);
  }

  function handleMouseEnter(event) {
    onHoverChange(true);
    updateFromClientX(event.clientX);
  }

  function handleMouseLeave() {
    onHoverChange(false);
    if (!locked && !autoOrbit) {
      animStateRef.current.targetMoon = 0.84;
      startLerpLoop();
    }
  }

  function handleTouchStart(event) {
    if (event.touches.length !== 1) return;
    isTouchScrubbingRef.current = true;
    onHoverChange(true);
    updateFromClientX(event.touches[0].clientX);
  }

  function handleTouchMove(event) {
    if (event.touches.length !== 1) return;
    updateFromClientX(event.touches[0].clientX);
  }

  function handleTouchEnd() {
    isTouchScrubbingRef.current = false;
    onHoverChange(false);
  }

  return (
    <button
      ref={stageRef}
      type="button"
      onClick={onToggleLock}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handlePointerMove}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-pressed={locked}
      aria-label={
        active
          ? `${alt} — color and orbital animation active. Click or drag to control moon.`
          : `${alt} — monochrome resting state. Hover, touch-slide, or click to animate.`
      }
      className="relative z-20 block w-full aspect-[11/10] min-h-[44px] bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-[3px] focus-visible:outline-ink focus-visible:outline-offset-4 overflow-visible touch-pan-y"
    >
      {/* Never pass style.transform in JSX so React re-renders never overwrite DOM lerp transforms */}
      <div
        ref={moonLayerRef}
        className="pointer-events-none select-none absolute top-[1%] left-1/2 w-[25%] aspect-square z-30 will-change-transform"
      >
        <img
          src={moon.monoSrc}
          alt=""
          width={moon.width}
          height={moon.height}
          loading="eager"
          aria-hidden="true"
          className={`w-full h-auto max-w-full ${active ? "hidden" : "block"}`}
        />
        <img
          src={moon.colorSrc}
          alt=""
          width={moon.width}
          height={moon.height}
          loading="eager"
          aria-hidden="true"
          className={`w-full h-auto max-w-full ${active ? "block" : "hidden"}`}
        />
      </div>

      {/* Fixed head anchor */}
      <div className="pointer-events-none select-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[78%] z-20">
        <img
          src={head.monoSrc}
          alt={!active ? alt : ""}
          width={head.width}
          height={head.height}
          loading="eager"
          aria-hidden={active}
          className={`w-full h-auto max-w-full ${active ? "hidden" : "block"}`}
        />
        <img
          src={head.colorSrc}
          alt={active ? alt : ""}
          width={head.width}
          height={head.height}
          loading="eager"
          aria-hidden={!active}
          className={`w-full h-auto max-w-full ${active ? "block" : "hidden"}`}
        />
      </div>
    </button>
  );
}
