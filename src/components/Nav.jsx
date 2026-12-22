import { useEffect, useState } from "react";
import { site } from "../data/site";
import { useOverlayBackHistory } from "../lib/useOverlayBackHistory";
import { prefetchResume } from "../lib/resumeCache";

export default function Nav({ guidesOn = false, onToggleGuides, onOpenResume }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeHref, setActiveHref] = useState("");

  useOverlayBackHistory(menuOpen, () => setMenuOpen(false), "nav-menu");

  useEffect(() => {
    if (!menuOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    function updateScroll() {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setScrollProgress(0);
      } else {
        const pct = Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100));
        setScrollProgress(pct);
      }

      const threshold = 130;
      let current = "";
      for (const link of site.navLinks) {
        const el = document.querySelector(link.href);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= threshold) {
          current = link.href;
        }
      }
      setActiveHref(current);
    }

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-paper brutal-border-b">
      <nav
        aria-label="Primary navigation"
        className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3"
      >
        <a
          href="#top"
          aria-label="Ankit Singh Rawat — Back to top"
          className="logo-brutal font-display text-2xl sm:text-3xl tracking-tight text-ink uppercase min-h-[44px] min-w-[44px] px-2 inline-flex items-center justify-center"
        >
          {site.logo}
        </a>

        <div className="hidden md:flex items-center gap-2 lg:gap-5">
          {site.navLinks.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                className={`tab-wipe text-xs font-bold tracking-[0.12em] uppercase text-ink min-h-[44px] px-2 lg:px-2.5 inline-flex items-center border-2 ${
                  isActive
                    ? "is-active bg-accent border-ink shadow-[2px_2px_0_#0A0A0A]"
                    : "border-transparent hover:bg-accent"
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <button
            type="button"
            aria-pressed={guidesOn}
            onClick={onToggleGuides}
            className={`text-[11px] font-bold tracking-[0.1em] uppercase px-3 min-h-[44px] inline-flex items-center border-2 border-ink cursor-pointer ${
              guidesOn
                ? "bg-accent text-ink shadow-[2px_2px_0_#0A0A0A]"
                : "bg-soft hover:bg-accent text-ink"
            }`}
          >
            GUIDES
          </button>
          <button
            type="button"
            onMouseEnter={() => prefetchResume(site.resumeLink.href)}
            onFocus={() => prefetchResume(site.resumeLink.href)}
            onClick={(e) => onOpenResume?.(e.currentTarget)}
            className="bg-accent text-ink text-xs font-bold tracking-[0.12em] uppercase px-4 min-h-[44px] inline-flex items-center brutal-box brutal-box-interactive cursor-pointer"
          >
            {site.resumeLink.label}
          </button>
        </div>

        <div className="flex md:hidden items-center gap-2.5">
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="bg-paper text-ink text-xs font-bold tracking-[0.12em] uppercase px-3.5 min-w-[78px] min-h-[44px] inline-flex items-center justify-center brutal-box brutal-box-interactive cursor-pointer"
          >
            {menuOpen ? "CLOSE" : "MENU"}
          </button>
          <button
            type="button"
            onMouseEnter={() => prefetchResume(site.resumeLink.href)}
            onFocus={() => prefetchResume(site.resumeLink.href)}
            onClick={(e) => {
              setMenuOpen(false);
              onOpenResume?.(e.currentTarget);
            }}
            className="bg-accent text-ink text-xs font-bold tracking-[0.12em] uppercase px-3.5 min-h-[44px] inline-flex items-center brutal-box brutal-box-interactive cursor-pointer"
          >
            {site.resumeLink.label}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div
          id="mobile-nav-menu"
          className="md:hidden bg-paper border-t-2 border-ink px-4 py-2 flex flex-col"
        >
          {site.navLinks.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`text-sm font-bold tracking-[0.12em] uppercase text-ink min-h-[44px] px-2 flex items-center border-b-2 border-ink ${
                  isActive ? "bg-accent" : "hover:bg-accent"
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <button
            type="button"
            aria-pressed={guidesOn}
            onClick={() => {
              onToggleGuides?.();
              setMenuOpen(false);
            }}
            className={`text-left text-sm font-bold tracking-[0.12em] uppercase text-ink min-h-[44px] px-2 flex items-center justify-between cursor-pointer ${
              guidesOn ? "bg-accent" : "hover:bg-accent"
            }`}
          >
            <span>GUIDES OVERLAY</span>
            <span>{guidesOn ? "ON" : "OFF"}</span>
          </button>
        </div>
      )}

      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-[3px] bg-accent pointer-events-none"
        style={{ width: `${scrollProgress}%` }}
      />
    </header>
  );
}
