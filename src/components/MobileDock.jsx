import { useEffect, useState } from "react";

const DOCK_ITEMS = [
  { label: "WORK", href: "#work" },
  { label: "MOTION", href: "#motion" },
  { label: "ABOUT", href: "#about" },
  { label: "SKILLS", href: "#skills" },
  { label: "TOP ↑", href: "#top" },
];

export default function MobileDock() {
  const [activeHref, setActiveHref] = useState("#top");

  useEffect(() => {
    function syncActive() {
      const y = window.scrollY;
      if (y < 180) {
        setActiveHref("#top");
        return;
      }

      const threshold = 160;
      let current = "#top";
      for (const item of DOCK_ITEMS) {
        if (item.href === "#top") continue;
        const el = document.querySelector(item.href);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = item.href;
        }
      }
      setActiveHref(current);
    }

    syncActive();
    window.addEventListener("scroll", syncActive, { passive: true });
    return () => window.removeEventListener("scroll", syncActive);
  }, []);

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-ink border-t-2 border-accent px-2 py-1.5 flex items-center justify-between gap-1"
    >
      {DOCK_ITEMS.map((item) => {
        const active = activeHref === item.href;
        return (
          <a
            key={item.href}
            href={item.href}
            className={`flex-1 min-h-[44px] inline-flex items-center justify-center text-[10px] font-bold uppercase tracking-[0.08em] border ${
              active
                ? "bg-accent text-ink border-ink"
                : "bg-ink text-paper border-paper/30 hover:bg-accent hover:text-ink"
            }`}
          >
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}
