import type { DeckTone } from "~/modules/club-site/model/club-content";
import {
  DECK_CARD_ASPECT,
  type DeckCardPlace,
  type DeckFanLayout,
} from "~/modules/club-site/model/deck-fan-layout";
import type { DeckCard } from "~/modules/club-site/model/deck.types";

/** The words above a card. */
export type DeckLabel = {
  text: string;
  tone: DeckTone;
  /** Always shown. The others appear when their card is pointed at or focused. */
  isPinned: boolean;
};

export type DeckBubble = DeckLabel & {
  /** Its turn when the pinned bubbles pop in, from the left. Phones show fewer of them. */
  order: number;
  phoneOrder: number;
  isHiddenOnPhones: boolean;
};

// The narrowest phone in use, where a fan is about this wide.
const PHONE_FAN_WIDTH_PX = 256;
const PHONE_CHARACTER_WIDTH_PX = 7.4;
const PHONE_BUBBLE_PADDING_PX = 26;
const PHONE_BUBBLE_GAP_PX = 6;
/** From the top of a card to the middle of its bubble. */
const PHONE_BUBBLE_LIFT_PX = 28;
/** How far a bubble may stick out beside the fan. `--bubble-margin` in the styles. */
const PHONE_FAN_MARGIN_PX = 10;

type PhoneSpan = { left: number; right: number };

/** Middle of the bubble. A turned card carries it to the side. */
function getPhoneCenter({ phone, rotation }: DeckCardPlace) {
  if (!phone) return null;
  const toPx = (value: number) => (value / 100) * PHONE_FAN_WIDTH_PX;
  const distance = toPx(phone.width) / DECK_CARD_ASPECT / 2 + PHONE_BUBBLE_LIFT_PX;
  return toPx(phone.x + phone.width / 2) + Math.sin((rotation * Math.PI) / 180) * distance;
}

function getPhoneSpan(text: string, center: number): PhoneSpan {
  const width = text.length * PHONE_CHARACTER_WIDTH_PX + PHONE_BUBBLE_PADDING_PX;
  const mostLeft = -PHONE_FAN_MARGIN_PX;
  const mostRight = PHONE_FAN_WIDTH_PX + PHONE_FAN_MARGIN_PX;
  const left = Math.max(mostLeft, Math.min(center - width / 2, mostRight - width));
  return { left, right: left + width };
}

/**
 * Which pinned labels fit side by side on a phone. The outer cards choose first, then the
 * middle one, because the cards between them have no room of their own.
 */
function listPhoneIndexes(
  labels: (DeckLabel | null)[],
  layout: DeckFanLayout,
  firstIndex: number | undefined,
): Set<number> {
  const shown = layout.cards.flatMap((card, index) => {
    const center = getPhoneCenter(card);
    return center === null ? [] : [{ index, center }];
  });
  const candidates = [
    shown.find((card) => card.index === firstIndex),
    shown[0],
    shown[shown.length - 1],
    shown[Math.floor(shown.length / 2)],
    ...shown,
  ].filter((card) => card !== undefined);

  const spanByIndex = new Map<number, PhoneSpan>();
  for (const candidate of candidates) {
    const label = labels[candidate.index];
    if (!label?.isPinned || spanByIndex.has(candidate.index)) continue;
    const span = getPhoneSpan(label.text, candidate.center);
    const fits = [...spanByIndex.values()].every(
      (other) =>
        span.left >= other.right + PHONE_BUBBLE_GAP_PX ||
        span.right <= other.left - PHONE_BUBBLE_GAP_PX,
    );
    if (fits) spanByIndex.set(candidate.index, span);
  }
  return new Set(spanByIndex.keys());
}

export function getDeckLabel(card: DeckCard): DeckLabel | null {
  if (card.kind !== "photo" || !card.label) return null;
  return { text: card.label, tone: card.tone, isPinned: card.isLabelPinned };
}

/** One per card. `firstIndex` is the card whose label a phone must keep, such as a cover. */
export function buildDeckBubbles(
  labels: (DeckLabel | null)[],
  layout: DeckFanLayout,
  firstIndex?: number,
): (DeckBubble | null)[] {
  const phoneIndexes = listPhoneIndexes(labels, layout, firstIndex);
  return labels.map(
    (label, index) =>
      label && {
        ...label,
        order: labels.slice(0, index).filter((earlier) => earlier?.isPinned).length,
        phoneOrder: [...phoneIndexes].filter((earlier) => earlier < index).length,
        isHiddenOnPhones: !phoneIndexes.has(index),
      },
  );
}
