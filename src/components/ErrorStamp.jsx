export default function ErrorStamp({
  code = "ERR // INVALID",
  message,
  compact = false,
  className = "",
  children = null,
}) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={`error-jolt bg-ink text-accent border-2 border-accent shadow-[3px_3px_0_#0A0A0A] flex items-start gap-2.5 ${
        compact ? "px-3 py-2" : "p-4 sm:p-5"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className="w-6 h-6 bg-accent text-ink border border-ink font-display text-sm leading-none flex items-center justify-center shrink-0 mt-0.5"
      >
        !
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-paper">
          {code}
        </p>
        <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.06em] text-accent wrap-anywhere">
          {message}
        </p>
        {children && (
          <div className="mt-2.5 flex flex-wrap gap-2">{children}</div>
        )}
      </div>
    </div>
  );
}
