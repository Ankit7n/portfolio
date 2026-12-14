import { useEffect, useRef, useState } from "react";

export default function CrosshairCursor() {
  const reticleRef = useRef(null);
  const posRef = useRef({ x: -100, y: -100, tx: -100, ty: -100, rafId: 0 });
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoverInteractive, setHoverInteractive] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    function syncCapability() {
      setEnabled(fine.matches && !reduced.matches);
    }
    syncCapability();
    fine.addEventListener("change", syncCapability);
    reduced.addEventListener("change", syncCapability);
    return () => {
      fine.removeEventListener("change", syncCapability);
      reduced.removeEventListener("change", syncCapability);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    function updateDom() {
      const el = reticleRef.current;
      if (!el) return;
      const p = posRef.current;
      el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(
        1
      )}px, 0) translate(-50%, -50%)`;
    }

    function startLoop() {
      const p = posRef.current;
      if (p.rafId) return;
      function tick() {
        const st = posRef.current;
        st.x += (st.tx - st.x) * 0.35;
        st.y += (st.ty - st.y) * 0.35;
        updateDom();
        if (Math.abs(st.tx - st.x) < 0.2 && Math.abs(st.ty - st.y) < 0.2) {
          st.x = st.tx;
          st.y = st.ty;
          updateDom();
          st.rafId = 0;
          return;
        }
        st.rafId = requestAnimationFrame(tick);
      }
      p.rafId = requestAnimationFrame(tick);
    }

    function handleMove(event) {
      const target = event.target;
      if (target && target.tagName === "IFRAME") {
        setVisible(false);
        return;
      }
      setVisible(true);
      const isInteractive = Boolean(
        target?.closest?.("a, button, [role='button'], input, summary")
      );
      setHoverInteractive(isInteractive);

      const p = posRef.current;
      if (p.x < -50) {
        p.x = event.clientX;
        p.y = event.clientY;
      }
      p.tx = event.clientX;
      p.ty = event.clientY;
      startLoop();
    }

    function handleLeave() {
      setVisible(false);
    }

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
      if (posRef.current.rafId) {
        cancelAnimationFrame(posRef.current.rafId);
        posRef.current.rafId = 0;
      }
    };
  }, [enabled]);

  if (!enabled || !visible) return null;

  return (
    <div
      ref={reticleRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-50 will-change-transform"
    >
      <svg
        width={hoverInteractive ? 34 : 26}
        height={hoverInteractive ? 34 : 26}
        viewBox="0 0 32 32"
        fill="none"
      >
        {hoverInteractive ? (
          <>
            <path d="M2 9V2H9" stroke="#0A0A0A" strokeWidth="2.4" />
            <path d="M23 2H30V9" stroke="#0A0A0A" strokeWidth="2.4" />
            <path d="M30 23V30H23" stroke="#0A0A0A" strokeWidth="2.4" />
            <path d="M9 30H2V23" stroke="#0A0A0A" strokeWidth="2.4" />
            <rect
              x="14"
              y="14"
              width="4"
              height="4"
              fill="#FFE600"
              stroke="#0A0A0A"
              strokeWidth="1.2"
            />
          </>
        ) : (
          <>
            <line x1="16" y1="3" x2="16" y2="11" stroke="#0A0A0A" strokeWidth="1.5" />
            <line x1="16" y1="21" x2="16" y2="29" stroke="#0A0A0A" strokeWidth="1.5" />
            <line x1="3" y1="16" x2="11" y2="16" stroke="#0A0A0A" strokeWidth="1.5" />
            <line x1="21" y1="16" x2="29" y2="16" stroke="#0A0A0A" strokeWidth="1.5" />
            <rect x="15" y="15" width="2" height="2" fill="#0A0A0A" />
          </>
        )}
      </svg>
    </div>
  );
}
