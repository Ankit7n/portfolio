export default function BeforeAfterToggle({
  showBefore,
  onChange,
  title,
  size = "sm",
}) {
  const textPadding =
    size === "md"
      ? "px-3 text-[11px] tracking-[0.08em]"
      : "px-2 text-[10px] tracking-[0.06em]";

  return (
    <div
      role="group"
      aria-label={`Before and after view for ${title}`}
      className="border-2 border-ink inline-flex items-stretch shrink-0 bg-paper"
    >
      <button
        type="button"
        disabled={showBefore}
        aria-pressed={showBefore}
        onClick={() => onChange(true)}
        className={`${textPadding} inline-flex items-center font-bold uppercase border-r-2 border-ink min-h-[44px] ${
          showBefore
            ? "bg-ink text-accent cursor-default"
            : "bg-paper text-ink hover:bg-soft cursor-pointer"
        }`}
      >
        BEFORE
      </button>
      <button
        type="button"
        disabled={!showBefore}
        aria-pressed={!showBefore}
        onClick={() => onChange(false)}
        className={`${textPadding} inline-flex items-center font-bold uppercase min-h-[44px] ${
          !showBefore
            ? "bg-accent text-ink cursor-default"
            : "bg-paper text-ink hover:bg-soft cursor-pointer"
        }`}
      >
        AFTER
      </button>
    </div>
  );
}
