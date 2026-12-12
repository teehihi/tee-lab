import { useEffect, useState, type RefObject } from "react";

/** Persist the section after its first near-viewport render. */
export function useNearViewport(ref: RefObject<HTMLElement | null>, enabled = true) {
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    if (!enabled || hasEntered || !ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { rootMargin: "350px 0px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, enabled, hasEntered]);

  return hasEntered;
}
