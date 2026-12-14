import { useEffect, useRef, useState } from "react";

export function useInView(options = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(() => {
    if (typeof window === "undefined") return true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
    return !("IntersectionObserver" in window);
  });

  useEffect(() => {
    if (inView || !ref.current) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: options.threshold ?? 0.01, rootMargin: options.rootMargin ?? "0px" }
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [inView, options.threshold, options.rootMargin]);

  return [ref, inView];
}
