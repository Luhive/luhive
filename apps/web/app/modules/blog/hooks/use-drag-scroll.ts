import { useEffect, type RefObject } from "react";

/** A press that moves less than this is a click. */
const DRAG_THRESHOLD_PX = 5;
/** How far a strip glides on after the hand lets go, as time at its last speed. */
const GLIDE_MS = 260;
/** The longest glide, as a part of the strip's width, so that a quick flick skips no photo. */
const MAX_GLIDE = 0.6;
/** A hand that rested this long before letting go does not throw. */
const REST_MS = 60;

/**
 * Lets a mouse hold a strip and drag it sideways, for people whose mouse cannot scroll that way.
 * Touch and pens scroll it on their own. A drag does not open the link it started on.
 */
export function useDragScroll(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const strip = ref.current;
    if (!strip) return;

    let press: { x: number; scrollLeft: number } | null = null;
    let isDragging = false;
    let last = { x: 0, time: 0 };
    let speed = 0;

    const start = (event: PointerEvent) => {
      isDragging = false;
      const isOnCaption = event.target instanceof Element && event.target.closest("figcaption");
      const canScroll = strip.scrollWidth > strip.clientWidth;
      if (event.pointerType !== "mouse" || event.button !== 0 || isOnCaption || !canScroll) return;
      // Catches a strip that is still gliding.
      strip.scrollTo({ left: strip.scrollLeft, behavior: "instant" });
      press = { x: event.clientX, scrollLeft: strip.scrollLeft };
      last = { x: event.clientX, time: event.timeStamp };
      speed = 0;
    };

    const move = (event: PointerEvent) => {
      if (!press) return;
      // The button was let go where the page could not see it.
      if (event.buttons === 0) return end(event);

      const distance = event.clientX - press.x;
      if (!isDragging && Math.abs(distance) < DRAG_THRESHOLD_PX) return;
      isDragging = true;
      strip.scrollLeft = press.scrollLeft - distance;

      const elapsed = event.timeStamp - last.time;
      if (elapsed > 0) speed = 0.6 * ((last.x - event.clientX) / elapsed) + 0.4 * speed;
      last = { x: event.clientX, time: event.timeStamp };
    };

    const end = (event: PointerEvent) => {
      if (!press) return;
      press = null;
      const hasRested = event.timeStamp - last.time > REST_MS;
      const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!isDragging || hasRested || isCalm) return;
      const longest = strip.clientWidth * MAX_GLIDE;
      const glide = Math.max(-longest, Math.min(longest, speed * GLIDE_MS));
      strip.scrollBy({ left: glide, behavior: "smooth" });
    };

    const blockClickAfterDrag = (event: MouseEvent) => {
      if (!isDragging) return;
      isDragging = false;
      event.preventDefault();
      event.stopPropagation();
    };

    // The browser's own drag of a photo or a link, and marking text, would take over.
    const blockWhilePressed = (event: Event) => {
      if (press) event.preventDefault();
    };

    const listeners = new AbortController();
    const { signal } = listeners;
    strip.addEventListener("pointerdown", start, { signal });
    window.addEventListener("pointermove", move, { signal });
    window.addEventListener("pointerup", end, { signal });
    window.addEventListener("pointercancel", end, { signal });
    strip.addEventListener("click", blockClickAfterDrag, { signal, capture: true });
    strip.addEventListener("dragstart", blockWhilePressed, { signal });
    strip.addEventListener("selectstart", blockWhilePressed, { signal });
    return () => listeners.abort();
  }, [ref]);
}
