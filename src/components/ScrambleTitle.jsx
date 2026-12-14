import { useEffect, useState } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*@";

export default function ScrambleTitle({ text, active }) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (!active || typeof window === "undefined") return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(text);
      return undefined;
    }

    const totalSteps = 10;
    let step = 0;

    const timer = setInterval(() => {
      step += 1;
      const revealCount = Math.floor((step / totalSteps) * text.length);

      const next = text
        .split("")
        .map((char, idx) => {
          if (idx < revealCount) return char;
          if (char === " " || char === "—" || char === "-") return char;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join("");

      setDisplay(next);

      if (step >= totalSteps) {
        clearInterval(timer);
        setDisplay(text);
      }
    }, 32);

    return () => {
      clearInterval(timer);
      setDisplay(text);
    };
  }, [active, text]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{display}</span>
    </>
  );
}
