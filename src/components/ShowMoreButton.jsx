export default function ShowMoreButton({
  remaining,
  onClick,
  canShowLess = false,
  onShowLess,
}) {
  if (remaining <= 0 && !canShowLess) return null;

  return (
    <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-4">
      {remaining > 0 && (
        <button
          type="button"
          onClick={onClick}
          className="bg-accent text-ink text-xs sm:text-sm font-bold tracking-[0.12em] uppercase px-6 min-h-[44px] inline-flex items-center justify-center brutal-box brutal-box-interactive cursor-pointer"
        >
          SHOW MORE ({remaining}) ↓
        </button>
      )}

      {canShowLess && onShowLess && (
        <button
          type="button"
          onClick={onShowLess}
          className="bg-paper hover:bg-accent text-ink text-xs sm:text-sm font-bold tracking-[0.12em] uppercase px-6 min-h-[44px] inline-flex items-center justify-center brutal-box brutal-box-interactive cursor-pointer"
        >
          SHOW LESS ↑
        </button>
      )}
    </div>
  );
}
