export default function MediaLoader({
  label = "LOADING ASSET",
  sublabel = "SYNCING STUDIO FRAME",
  compact = false,
}) {
  if (compact) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label={label}
        className="absolute inset-0 z-20 bg-ink flex flex-col items-center justify-center p-3 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="media-scan-line absolute inset-x-0 h-[3px] bg-accent pointer-events-none"
        />
        <div className="bg-paper border-2 border-accent shadow-[3px_3px_0_#FFE600] px-3 py-2 w-full max-w-[190px]">
          <div className="flex items-center justify-between gap-2 text-[9px] font-bold uppercase tracking-[0.12em] text-ink">
            <span>{label}</span>
            <span className="w-2 h-2 bg-ink blink-step" aria-hidden="true" />
          </div>
          <div className="mt-1.5 h-2 w-full bg-soft border border-ink overflow-hidden">
            <div className="media-progress-bar h-full bg-accent" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="absolute inset-0 z-20 bg-ink flex flex-col items-center justify-center p-4 overflow-hidden select-none"
    >
      {/* Subtle architectural graph grid inside dark shutter */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, #FFE600 1px, transparent 1px), linear-gradient(to bottom, #FFE600 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Sweeping yellow studio scanner bar */}
      <div
        aria-hidden="true"
        className="media-scan-line absolute inset-x-0 h-[3px] bg-accent pointer-events-none"
      />

      {/* Corner registration brackets */}
      <span
        aria-hidden="true"
        className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-accent pointer-events-none"
      />
      <span
        aria-hidden="true"
        className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-accent pointer-events-none"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-accent pointer-events-none"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-accent pointer-events-none"
      />

      {/* Central brutalist loader card */}
      <div className="relative z-10 w-full max-w-[290px] sm:max-w-[330px] bg-paper border-2 sm:border-[3px] border-accent shadow-[5px_5px_0_#FFE600] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b-2 border-ink">
          <span className="bg-ink text-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]">
            AR // STUDIO SHUTTER
          </span>
          <span
            aria-hidden="true"
            className="media-reticle-spin w-5 h-5 border-2 border-ink bg-accent flex items-center justify-center text-[10px] font-bold leading-none text-ink"
          >
            +
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-ink wrap-anywhere">
            {label}
          </p>
          <span
            aria-hidden="true"
            className="w-2.5 h-2.5 bg-ink blink-step shrink-0"
          />
        </div>

        <div className="mt-2.5 h-3 w-full bg-soft border-2 border-ink overflow-hidden">
          <div className="media-progress-bar h-full bg-accent border-r-2 border-ink" />
        </div>

        {sublabel && (
          <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.12em] text-ink/75 wrap-anywhere">
            {sublabel}
          </p>
        )}
      </div>
    </div>
  );
}
