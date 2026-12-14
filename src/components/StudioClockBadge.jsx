import { useStudioClock } from "../lib/useStudioClock";

export default function StudioClockBadge({ compact = false, highlight = false }) {
  const clock = useStudioClock();

  return (
    <div
      aria-label={`Studio local date and time: ${clock.weekday} ${clock.day} ${clock.month} ${clock.year}, ${clock.hour}:${clock.minute}:${clock.second} IST`}
      className={`inline-flex flex-wrap items-center border-2 border-ink bg-paper text-ink text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] ${
        compact ? "" : "shadow-[2px_2px_0_#0A0A0A]"
      }`}
    >
      <span className="px-2 py-1 bg-soft border-r-2 border-ink">
        {clock.weekday}
      </span>
      <span className="px-2 py-1 border-r-2 border-ink">{clock.day}</span>
      <span className="px-2 py-1 border-r-2 border-ink">{clock.month}</span>
      <span className="px-2 py-1 border-r-2 border-ink">{clock.year}</span>
      <span
        className={`px-2 py-1 inline-flex items-center gap-1 ${
          highlight ? "bg-accent text-ink" : "bg-ink text-paper"
        }`}
      >
        <span>
          {clock.hour}:{clock.minute}:
        </span>
        <span className="bg-accent text-ink px-1 border border-ink leading-tight">
          {clock.second}
        </span>
        <span>IST</span>
      </span>
    </div>
  );
}
