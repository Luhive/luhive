import { useRef } from "react";

/**
 * Expand/collapse behaviour for a hub section, over state the section owns.
 * Collapsing scrolls the section back into view when its top has scrolled away,
 * so the reader isn't left below a list that just got shorter.
 */
export function useSectionExpansion<T extends HTMLElement>([isExpanded, setIsExpanded]: readonly [
  boolean,
  (isExpanded: boolean) => void,
]) {
  const sectionRef = useRef<T>(null);

  function toggle() {
    const section = sectionRef.current;
    if (isExpanded && section && section.getBoundingClientRect().top < 0) {
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      requestAnimationFrame(() =>
        section.scrollIntoView({
          block: "start",
          behavior: prefersReducedMotion ? "auto" : "smooth",
        }),
      );
    }
    setIsExpanded(!isExpanded);
  }

  return { sectionRef, isExpanded, toggle };
}
