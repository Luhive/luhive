import { type PointerEvent, type RefObject, useEffect, useRef, useState } from "react";
import {
  getDragDegrees,
  getReleaseStep,
  getWheelReach,
  getWheelTurn,
  WHEEL_MAX_REACH,
  type WheelSize,
} from "~/modules/club-site/model/deck-wheel";

const DRAG_START_PX = 6;
/** Only the last moments of a drag say how fast the finger was going. */
const VELOCITY_WINDOW_MS = 80;

type Drag = {
  pointerId: number;
  startX: number;
  /** Degrees when the drag began, also in the middle of a turn. */
  startTurn: number;
  turn: number;
  isMoving: boolean;
  samples: { x: number; time: number }[];
  size: WheelSize;
};

const toTransform = (degrees: number) => `rotate(${degrees}deg)`;

function measureWheel(wheel: HTMLElement, turn: HTMLElement): WheelSize {
  const slot = turn.firstElementChild as HTMLElement;
  return {
    viewWidth: wheel.clientWidth,
    radius: Number.parseFloat(getComputedStyle(turn).transformOrigin.split(" ")[1]),
    photoWidth: slot.offsetWidth,
    photoHeight: slot.offsetHeight,
  };
}

/** Where the wheel is right now. The browser only knows it within one full turn. */
function readTurn(turn: HTMLElement, targetDegrees: number) {
  const matrix = new DOMMatrix(getComputedStyle(turn).transform);
  const degrees = (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI;
  return degrees + 360 * Math.round((targetDegrees - degrees) / 360);
}

function getVelocity(samples: Drag["samples"], now: number) {
  const recent = samples.filter((sample) => now - sample.time <= VELOCITY_WINDOW_MS);
  if (recent.length < 2) return 0;
  const [first, last] = [recent[0], recent[recent.length - 1]];
  return last.time > first.time ? (last.x - first.x) / (last.time - first.time) : 0;
}

/** Turns the wheel by buttons, or by a finger that it follows until it is let go. */
export function useDeckWheel(wheelRef: RefObject<HTMLElement | null>) {
  const turnRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const [step, setStep] = useState(0);
  const [reach, setReach] = useState(WHEEL_MAX_REACH);

  useEffect(() => {
    const wheel = wheelRef.current;
    if (!wheel) return;
    const observer = new ResizeObserver(() => {
      if (turnRef.current) setReach(getWheelReach(measureWheel(wheel, turnRef.current)));
    });
    observer.observe(wheel);
    return () => observer.disconnect();
  }, [wheelRef]);

  const handlePointerDown = (event: PointerEvent) => {
    const wheel = wheelRef.current;
    const turn = turnRef.current;
    // A second finger must not take the wheel over, and a mouse has the buttons.
    if (!wheel || !turn || dragRef.current || event.pointerType === "mouse") return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startTurn: 0,
      turn: 0,
      isMoving: false,
      samples: [{ x: event.clientX, time: event.timeStamp }],
      size: measureWheel(wheel, turn),
    };
  };

  const handlePointerMove = (event: PointerEvent) => {
    const drag = dragRef.current;
    const turn = turnRef.current;
    if (!drag || !turn || event.pointerId !== drag.pointerId) return;

    if (!drag.isMoving) {
      if (Math.abs(event.clientX - drag.startX) < DRAG_START_PX) return;
      drag.isMoving = true;
      drag.startX = event.clientX;
      drag.startTurn = readTurn(turn, getWheelTurn(step));
      wheelRef.current?.setPointerCapture(event.pointerId);
      turn.style.transition = "none";
    }
    drag.samples.push({ x: event.clientX, time: event.timeStamp });
    drag.turn = drag.startTurn + getDragDegrees(event.clientX - drag.startX, drag.size);
    // Set here and not through state: the wheel has to keep up with the finger.
    turn.style.transform = toTransform(drag.turn);
  };

  const handlePointerEnd = (event: PointerEvent) => {
    const drag = dragRef.current;
    const turn = turnRef.current;
    if (!drag || !turn || event.pointerId !== drag.pointerId) return;
    dragRef.current = null;
    if (!drag.isMoving) return;

    const nextStep = getReleaseStep({
      startStep: step,
      turn: drag.turn,
      // The browser cancels the drag when it takes the touch for scrolling.
      pxPerMs: event.type === "pointercancel" ? 0 : getVelocity(drag.samples, event.timeStamp),
      size: drag.size,
    });
    turn.style.transition = "";
    // React leaves the style alone when the step stays the same.
    turn.style.transform = toTransform(getWheelTurn(nextStep));
    setStep(nextStep);
  };

  return {
    turnRef,
    step,
    reach,
    turnStyle: { transform: toTransform(getWheelTurn(step)) },
    showPrevious: () => setStep((current) => current - 1),
    showNext: () => setStep((current) => current + 1),
    dragHandlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerEnd,
      onPointerCancel: handlePointerEnd,
    },
  };
}
