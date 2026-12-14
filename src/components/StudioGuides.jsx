export default function StudioGuides({ visible }) {
  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 select-none overflow-hidden"
    >
      {/* Top ruler ticks aligned beneath sticky header */}
      <div className="absolute top-[66px] sm:top-[75px] inset-x-0 h-4 border-b border-ink/40 bg-accent/20 flex items-center justify-between px-4 text-[9px] font-bold uppercase tracking-[0.12em] text-ink">
        <span>RULER // 0000PX</span>
        <span className="hidden sm:inline bg-accent border border-ink px-1.5">
          GUIDES // ON (MAX 1200PX)
        </span>
        <span>BLEED // SAFE</span>
      </div>

      {/* Centered 1200px container column overlay matching Masonry breakpoints */}
      <div className="max-w-[1200px] h-full mx-auto px-4 sm:px-6 lg:px-8 border-x border-dashed border-ink/45 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="relative h-full border-x border-dashed border-ink/25">
          <span className="hidden sm:inline-block mt-24 ml-1.5 bg-paper border border-ink px-1 text-[9px] font-bold uppercase tracking-[0.1em] text-ink">
            COL-01
          </span>
        </div>
        <div className="hidden sm:block relative h-full border-x border-dashed border-ink/25">
          <span className="mt-24 ml-1.5 inline-block bg-paper border border-ink px-1 text-[9px] font-bold uppercase tracking-[0.1em] text-ink">
            COL-02
          </span>
        </div>
        <div className="hidden lg:block relative h-full border-x border-dashed border-ink/25">
          <span className="mt-24 ml-1.5 inline-block bg-paper border border-ink px-1 text-[9px] font-bold uppercase tracking-[0.1em] text-ink">
            COL-03
          </span>
        </div>
      </div>

      {/* Vertical center axis crosshair guide */}
      <div className="hidden md:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 border-l border-dashed border-ink/25" />
    </div>
  );
}
