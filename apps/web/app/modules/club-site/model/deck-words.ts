import type { DeckStory } from "~/modules/club-site/model/deck.types";

/** Part of a card's width that its words can use. */
const TEXT_WIDTH_SHARE = 0.8;
/** An average character, in parts of the font size. */
const CHARACTER_WIDTH = 0.56;
const MAX_STACKED_WORDS = 3;

const splitWords = (text: string) => text.trim().split(/\s+/);

/** Largest size, in the card's own units, that keeps the longest word on one line. */
function getWidestFit(text: string, cardWidth: number) {
  const longestWord = Math.max(...splitWords(text).map((word) => word.length));
  return (cardWidth * TEXT_WIDTH_SHARE) / (longestWord * CHARACTER_WIDTH);
}

/** "Open Day" stands on two lines. Longer texts wrap on their own. */
export function listWordCardLines(words: string): string[] {
  const parts = splitWords(words);
  return parts.length <= MAX_STACKED_WORDS ? parts : [parts.join(" ")];
}

/** Font size of a word card, in the unit of `cardWidth`. */
export function getWordCardFontSize(words: string, cardWidth: number): number {
  const share = splitWords(words).length <= MAX_STACKED_WORDS ? 0.173 : 0.13;
  return Math.min(cardWidth * share, getWidestFit(words, cardWidth));
}

/** Font size for a whole event title on a card, in the unit of `cardWidth`. */
export function getTitleCardFontSize(title: string, cardWidth: number): number {
  const share = title.length <= 30 ? 0.115 : title.length <= 70 ? 0.095 : 0.075;
  return Math.min(cardWidth * share, getWidestFit(title, cardWidth));
}

/** "3 March 2027. A talk and a quiz." */
export function getStorySummary({ dateLabel, text }: Pick<DeckStory, "dateLabel" | "text">) {
  return text ? `${dateLabel}. ${text}` : dateLabel;
}
