/**
 * Where a card lies in its fan, in hundredths of the fan's width (`cqw` in the styles).
 * The numbers are the prototype's; other card counts follow the same curves.
 */
type DeckCardSpot = { x: number; y: number; width: number };

export type DeckCardPlace = DeckCardSpot & {
  /** Degrees. The same on phones. */
  rotation: number;
  /** Higher ones lie on top. */
  layer: number;
  /** Null when the card is left out on phones. */
  phone: DeckCardSpot | null;
};

export type DeckFanLayout = { height: number; phoneHeight: number; cards: DeckCardPlace[] };

/** Width of a card divided by its height. */
export const DECK_CARD_ASPECT = 0.94;

const PHONE_HERO_LIMIT = 5;

type Hand = {
  /** Width of a card and distance to the next one when the hand is full. */
  width: number;
  step: number;
  /** Fewer cards grow, up to this. */
  maxWidth: number;
  /** Top of each card of the full hand. */
  tops: number[];
  spaceBelow: number;
};

const HERO_HAND: Hand = {
  width: 21.5,
  step: 78.5 / 6,
  maxWidth: 27,
  tops: [10.6, 7.6, 6.1, 5.6, 6.1, 7.6, 10.6],
  spaceBelow: 0.53,
};
const HERO_ROTATIONS = [-10, -6.5, -3, 0.5, 3.5, 6.5, 10];

const PHONE_HERO_HAND: Hand = {
  width: 34,
  step: 16.5,
  maxWidth: 44,
  tops: [13, 10.5, 9.8, 10.5, 13],
  spaceBelow: 2.83,
};

const round = (value: number) => Math.round(value * 100) / 100;

const getCardHeight = (width: number) => width / DECK_CARD_ASPECT;

/** Value of a curve at a position between two of its points. */
function readCurve(points: number[], position: number) {
  // The outer cards of a full hand can miss the ends by a rounding error.
  const inside = Math.min(Math.max(position, 0), points.length - 1);
  const start = Math.floor(inside);
  const end = Math.min(start + 1, points.length - 1);
  return points[start] + (points[end] - points[start]) * (inside - start);
}

/** Lays cards from edge to edge, keeping the overlap, until they would grow past the limit. */
function spreadCards(count: number, hand: Pick<Hand, "width" | "step" | "maxWidth">) {
  const overlap = hand.step / hand.width;
  const width = Math.min(100 / (1 + overlap * (count - 1)), hand.maxWidth);
  const step = width * overlap;
  const start = (100 - width - step * (count - 1)) / 2;
  return { width, lefts: Array.from({ length: count }, (_, index) => start + step * index) };
}

/** `position` is the card's place on the full hand's curve, so fewer cards bend less. */
function layOutHand(count: number, hand: Hand) {
  const { width, lefts } = spreadCards(count, hand);
  const middle = (hand.tops.length - 1) / 2;
  const cards = lefts.map((x) => {
    const position = middle + (x + width / 2 - 50) / hand.step;
    return { x, width, position, y: readCurve(hand.tops, position) };
  });
  const lowest = Math.max(0, ...cards.map((card) => card.y));
  return { cards, height: round(lowest + getCardHeight(width) + hand.spaceBelow) };
}

const toSpot = ({ x, y, width }: DeckCardSpot): DeckCardSpot => ({
  x: round(x),
  y: round(y),
  width: round(width),
});

/** The first fan, 1 to 7 cards. Phones leave out the second card from each end. */
export function getHeroFanLayout(count: number): DeckFanLayout {
  const desktop = layOutHand(count, HERO_HAND);
  const hiddenOnPhones = [1, count - 2].slice(0, Math.max(count - PHONE_HERO_LIMIT, 0));
  const phone = layOutHand(count - hiddenOnPhones.length, PHONE_HERO_HAND);
  const phoneCards = [...phone.cards];

  return {
    height: desktop.height,
    phoneHeight: phone.height,
    cards: desktop.cards.map((card, index) => {
      const phoneCard = hiddenOnPhones.includes(index) ? undefined : phoneCards.shift();
      return {
        ...toSpot(card),
        rotation: round(readCurve(HERO_ROTATIONS, card.position)),
        layer: index + 1,
        phone: phoneCard ? toSpot(phoneCard) : null,
      };
    }),
  };
}

type PlacedCard = DeckCardSpot & { rotation: number; layer: number };

/** Fans that look the same on phones. */
function toSharedLayout(height: number, cards: PlacedCard[]): DeckFanLayout {
  return {
    height,
    phoneHeight: height,
    cards: cards.map(({ rotation, layer, ...card }) => {
      const spot = toSpot(card);
      return { ...spot, rotation: round(rotation), layer, phone: spot };
    }),
  };
}

/** The large panel's fan. */
export function getStoryFanLayout(count: number): DeckFanLayout {
  const { width, lefts } = spreadCards(count, { width: 36, step: 64 / 3, maxWidth: 44 });
  const middle = (count - 1) / 2;
  const cards = lefts.map((x, index) => {
    const distance = index - middle;
    return {
      x,
      y: 9 + distance ** 2 * 1.5,
      width,
      rotation: distance * 4.6,
      layer: index + 1,
    };
  });
  const lowest = 9 + middle ** 2 * 1.5;
  return toSharedLayout(round(lowest + getCardHeight(width) + 3.33), cards);
}

const COVER_FAN = { width: 44, step: 28, height: 64 };

/** An event's cover with a card on each side, or on the left only. The cover is on top. */
export function getCoverFanLayout(count: 2 | 3): DeckFanLayout {
  const { width, step, height } = COVER_FAN;
  const start = (100 - width - step * (count - 1)) / 2;
  const cards = Array.from({ length: count }, (_, index) => {
    const side = index - 1;
    // Alone with one card, the cover leans away from it.
    const coverRotation = count === 2 ? 3 : 0;
    return {
      x: start + step * index,
      y: 12 + Math.abs(side) * 4,
      width,
      rotation: side === 0 ? coverRotation : side * 8,
      layer: [1, 3, 2][index],
    };
  });
  return toSharedLayout(height, cards);
}

/** A cover lying alone on a coloured card. */
export type DeckCoverPlace = {
  height: number;
  place: DeckCardPlace;
  /** Width divided by height, until the cover has loaded and takes its own shape. */
  aspect: number;
};

const toCoverPlace = (height: number, aspect: number, spot: DeckCardSpot): DeckCoverPlace => ({
  height,
  aspect,
  place: { ...spot, rotation: 3, layer: 1, phone: spot },
});

export const NEXT_EVENT_COVER = toCoverPlace(104, 0.807, { x: 18, y: 14, width: 70 });
/** For a past event without cards of its own. */
export const STORY_COVER = toCoverPlace(64, DECK_CARD_ASPECT, { x: 30, y: 10, width: 46 });

export type DeckClosingFanLayout = DeckFanLayout & {
  /** Which card is the empty one. */
  emptyIndex: number;
};

/** The last fan: 0 to 4 drawings with the empty card in the middle, above all of them. */
export function getClosingFanLayout(drawingCount: number): DeckClosingFanLayout {
  const width = 27;
  const step = 18.25;
  const emptyIndex = Math.ceil(drawingCount / 2);
  const start = (100 - width - step * drawingCount) / 2;
  const cards = Array.from({ length: drawingCount + 1 }, (_, index) => {
    const distance = index - emptyIndex;
    const isEmpty = distance === 0;
    return {
      x: start + step * index,
      y: isEmpty ? 7 : 11 + distance ** 2 * 1.5,
      width,
      rotation: distance * 5,
      layer: isEmpty ? 9 : distance < 0 ? index + 1 : 7 - index,
    };
  });
  return { ...toSharedLayout(46, cards), emptyIndex };
}
