import { useRef } from "react";

const RISE_PX = 5;
const RISE_MS = 460;
const WEDGE_DELAY_MS = 38;

/** Sends a stadium wave through the hall. A new one waits until the last one is over. */
export function useDeckWave() {
  const seatsRef = useRef<SVGSVGElement>(null);
  const isRunningRef = useRef(false);

  const playWave = async () => {
    const blocks = seatsRef.current?.querySelectorAll<SVGPathElement>("[data-wedge]");
    if (!blocks?.length || isRunningRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    isRunningRef.current = true;
    const animations = [...blocks].map((block) =>
      block.animate(
        [
          { transform: "translateY(0)" },
          { transform: `translateY(-${RISE_PX}px)` },
          { transform: "translateY(0)" },
        ],
        {
          duration: RISE_MS,
          delay: Number(block.dataset.wedge) * WEDGE_DELAY_MS,
          easing: "cubic-bezier(0.77, 0, 0.175, 1)",
        },
      ),
    );
    await Promise.allSettled(animations.map((animation) => animation.finished));
    isRunningRef.current = false;
  };

  return { seatsRef, playWave };
}
