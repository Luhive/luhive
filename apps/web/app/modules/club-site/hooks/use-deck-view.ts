import { useEffect, useRef, useState } from "react";
import { type DeckView, getNextDeckView } from "~/modules/club-site/model/deck-view";

/**
 * Tells one part of the deck when it is seen, for its entrance. Undefined on the server and
 * until the browser has looked, so the page is complete without JavaScript.
 */
export function useDeckView<Element extends HTMLElement>(seenRatio = 0.25) {
  const ref = useRef<Element>(null);
  const [view, setView] = useState<DeckView>(undefined);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const { isIntersecting, intersectionRatio, boundingClientRect, rootBounds } = entry;
        const change = {
          isInView: isIntersecting,
          isSeen: intersectionRatio >= seenRatio,
          isBelow: boundingClientRect.top >= (rootBounds?.height ?? window.innerHeight),
        };
        setView((current) => getNextDeckView(current, change));
      },
      { threshold: [0, seenRatio] },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [seenRatio]);

  return { ref, view };
}
