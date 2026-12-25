import { useEffect, useRef } from "react";

/** How far the iris can move, in the units of the drawing. */
const REACH_X = 26;
const REACH_Y = 11;
/** At this distance in pixels the eye looks as far to the side as it can. */
const FULL_REACH_PX = 420;

/** Turns an iris to the mouse, wherever it is on the page. Not for touch or reduced motion. */
export function useDeckGaze() {
  const eyeRef = useRef<SVGSVGElement>(null);
  const irisRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const canFollow = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const eye = eyeRef.current;
    if (!eye || !canFollow.matches) return;

    const handlePointerMove = ({ clientX, clientY }: PointerEvent) => {
      const { left, top, width, height } = eye.getBoundingClientRect();
      if (top > window.innerHeight || top + height < 0) return;
      const x = clientX - left - width / 2;
      const y = clientY - top - height / 2;
      const distance = Math.hypot(x, y);
      const share = distance === 0 ? 0 : Math.min(distance / FULL_REACH_PX, 1) / distance;
      irisRef.current?.style.setProperty(
        "translate",
        `${x * share * REACH_X}px ${y * share * REACH_Y}px`,
      );
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, []);

  return { eyeRef, irisRef };
}
