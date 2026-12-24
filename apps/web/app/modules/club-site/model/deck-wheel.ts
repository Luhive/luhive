export const WHEEL_SLOT_COUNT = 30;
/** Fewer photos would show the same one twice side by side. */
export const WHEEL_MIN_PHOTO_COUNT = 3;
/** What the server renders, before the width is known: enough for the widest screen. */
export const WHEEL_MAX_REACH = 5;

const SLOT_DEGREES = 360 / WHEEL_SLOT_COUNT;
const FLICK_PX_PER_MS = 0.11;
/** How long a released wheel would keep its speed. */
const COAST_MS = 120;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const modulo = (value: number, size: number) => ((value % size) + size) % size;

/** Degrees the wheel is turned by when `step` photos have passed the top. */
export const getWheelTurn = (step: number) => -step * SLOT_DEGREES;

type WheelSlot = {
  slot: number;
  photoIndex: number;
  degrees: number;
  /** Slots between this one and the top. */
  distance: number;
};

/**
 * A slot takes its photo from the turn nearest to the top. So the photos go round in their
 * own order without a seam, and a slot only changes its photo at the bottom, out of view.
 */
export function listWheelSlots(step: number, photoCount: number): WheelSlot[] {
  return Array.from({ length: WHEEL_SLOT_COUNT }, (_, slot) => {
    const turns = Math.round((step - slot) / WHEEL_SLOT_COUNT);
    const position = slot + turns * WHEEL_SLOT_COUNT;
    return {
      slot,
      photoIndex: modulo(position, photoCount),
      degrees: position * SLOT_DEGREES,
      distance: Math.abs(position - step),
    };
  });
}

export type WheelSize = {
  /** Width of the visible part. */
  viewWidth: number;
  /** From the centre of the wheel to the top of a photo. */
  radius: number;
  photoWidth: number;
  photoHeight: number;
};

/** How many photos on each side of the top one are at least partly in view. */
export function getWheelReach({ viewWidth, radius, photoWidth, photoHeight }: WheelSize): number {
  for (let distance = 1; distance <= WHEEL_MAX_REACH; distance++) {
    const angle = toRadians(distance * SLOT_DEGREES);
    const nearestCorner =
      (radius - photoHeight) * Math.sin(angle) - (photoWidth / 2) * Math.cos(angle);
    if (nearestCorner >= viewWidth / 2) return distance - 1;
  }
  return WHEEL_MAX_REACH;
}

/** Degrees that keep the photo under a finger that moved this far. */
export function getDragDegrees(distancePx: number, size: Pick<WheelSize, "radius" | "photoHeight">) {
  return (distancePx / (size.radius - size.photoHeight / 2)) * (180 / Math.PI);
}

/** Where a released wheel stops: the slot it is coasting to, or the next one after a flick. */
export function getReleaseStep({
  startStep,
  turn,
  pxPerMs,
  size,
}: {
  startStep: number;
  /** Degrees at the moment of release. */
  turn: number;
  pxPerMs: number;
  size: Pick<WheelSize, "radius" | "photoHeight">;
}): number {
  const coasted = turn + getDragDegrees(pxPerMs * COAST_MS, size);
  // Adding 0 turns -0 into 0.
  const nearestStep = Math.round(-coasted / SLOT_DEGREES) + 0;
  const isFlick = Math.abs(pxPerMs) > FLICK_PX_PER_MS;
  if (nearestStep !== startStep || !isFlick) return nearestStep;
  return startStep - Math.sign(pxPerMs);
}
