import { useEffect, useRef, useState } from "react";

const INTERACTIVE_SELECTOR =
  'button, a, [role="button"], [role="tab"], input, textarea, select, label';
const PING_TAGS = ["+ OK", "SNAP", "SYNC", "DONE"];
const MAX_PINGS = 5;
const PING_TTL_MS = 360;

export default function ClickReticle() {
  const [pings, setPings] = useState([]);
  const tagIdxRef = useRef(0);
  const timersRef = useRef(new Set());

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    function handlePointerDown(event) {
      if (motionQuery.matches) return;
      if (event.button && event.button !== 0) return;

      const x = event.clientX;
      const y = event.clientY;
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      // Ignore synthetic keyboard-triggered (0,0) events
      if (x === 0 && y === 0) return;

      const target =
        event.target instanceof Element
          ? event.target.closest(INTERACTIVE_SELECTOR)
          : null;
      const interactive = Boolean(target);
      const label = interactive
        ? PING_TAGS[tagIdxRef.current++ % PING_TAGS.length]
        : "[+]";

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setPings((prev) => [...prev.slice(-(MAX_PINGS - 1)), { id, x, y, interactive, label }]);

      const timer = window.setTimeout(() => {
        timersRef.current.delete(timer);
        setPings((prev) => prev.filter((item) => item.id !== id));
      }, PING_TTL_MS);
      timersRef.current.add(timer);
    }

    window.addEventListener("pointerdown", handlePointerDown, {
      capture: true,
      passive: true,
    });

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown, {
        capture: true,
      });
      for (const timer of timersRef.current) {
        window.clearTimeout(timer);
      }
      timersRef.current.clear();
    };
  }, []);

  if (pings.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[9998] pointer-events-none overflow-hidden"
    >
      {pings.map((ping) => (
        <div
          key={ping.id}
          style={{ left: `${ping.x}px`, top: `${ping.y}px` }}
          className="fixed -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        >
          <span
            className={`block w-8 h-8 reticle-burst ${
              ping.interactive
                ? "border-2 border-accent bg-ink/15 shadow-[2px_2px_0_#0A0A0A]"
                : "border-2 border-ink"
            }`}
          />
          <span
            className={`absolute left-1/2 -top-4 -translate-x-1/2 px-1 py-0.5 text-[8px] font-bold uppercase tracking-[0.12em] whitespace-nowrap reticle-tag-pop ${
              ping.interactive
                ? "bg-ink text-accent border border-accent"
                : "bg-accent text-ink border border-ink"
            }`}
          >
            {ping.label}
          </span>
        </div>
      ))}
    </div>
  );
}
