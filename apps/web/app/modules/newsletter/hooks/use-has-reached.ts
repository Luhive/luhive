import { useEffect, useState, type RefObject } from "react";

/** True while the element is on the screen or above it. */
export function useHasReached(ref: RefObject<HTMLElement | null>): boolean {
  const [hasReached, setHasReached] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      setHasReached(entry.isIntersecting || entry.boundingClientRect.top < 0);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  return hasReached;
}
