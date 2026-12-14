import { useEffect, useState } from "react";

export default function CursorCoordsBadge({ ready = true }) {
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return undefined;
    }

    let rafId = 0;
    let latestX = 0;
    let latestY = 0;

    function handleMove(event) {
      latestX = Math.round(event.clientX);
      latestY = Math.round(event.clientY);
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        setCoords({ x: latestX, y: latestY });
        rafId = 0;
      });
    }

    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <span
      aria-hidden="true"
      className={`hidden md:inline-flex items-center px-2.5 py-1 bg-soft border-2 border-ink text-[10px] font-bold tracking-[0.12em] uppercase text-ink ${
        ready ? "stamp-snap" : "opacity-0"
      }`}
    >
      POS // X:{String(coords.x).padStart(4, "0")} Y:
      {String(coords.y).padStart(4, "0")}
    </span>
  );
}
