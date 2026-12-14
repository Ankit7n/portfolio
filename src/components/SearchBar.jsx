export default function SearchBar({
  id,
  value,
  onChange,
  placeholder = "SEARCH // TITLE OR TOOL...",
}) {
  return (
    <div className="mt-3 flex items-stretch gap-2">
      <label htmlFor={id} className="sr-only">
        {placeholder}
      </label>
      <div className="relative flex-1 min-w-0">
        <input
          id={id}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full min-h-[44px] bg-paper focus:bg-accent border-2 border-ink px-3.5 text-xs font-bold uppercase tracking-[0.06em] text-ink placeholder:text-ink/50"
        />
      </div>
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="px-3.5 min-h-[44px] bg-ink text-accent hover:bg-accent hover:text-ink border-2 border-ink text-[11px] font-bold uppercase tracking-[0.08em] cursor-pointer shrink-0"
        >
          CLEAR ×
        </button>
      )}
    </div>
  );
}
