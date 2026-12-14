import { useEffect, useState } from "react";

function readKolkataClock() {
  const now = new Date();
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).formatToParts(now);

    const map = {};
    for (const p of parts) {
      if (p.type !== "literal") map[p.type] = p.value;
    }

    const hourNum = Number(map.hour ?? now.getHours());
    return {
      weekday: (map.weekday || "MON").toUpperCase(),
      day: map.day || "01",
      month: (map.month || "JAN").toUpperCase(),
      year: map.year || String(now.getFullYear()),
      hour: map.hour || "00",
      minute: map.minute || "00",
      second: map.second || "00",
      isDayStudio: hourNum >= 9 && hourNum < 22,
    };
  } catch {
    return {
      weekday: "IST",
      day: String(now.getDate()).padStart(2, "0"),
      month: "NOW",
      year: String(now.getFullYear()),
      hour: String(now.getHours()).padStart(2, "0"),
      minute: String(now.getMinutes()).padStart(2, "0"),
      second: String(now.getSeconds()).padStart(2, "0"),
      isDayStudio: true,
    };
  }
}

export function useStudioClock() {
  const [clock, setClock] = useState(readKolkataClock);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClock(readKolkataClock());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return clock;
}
