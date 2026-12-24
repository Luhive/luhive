/**
 * How far a visitor has come with one part of the deck. Undefined until JavaScript has
 * looked, which shows the part finished, so nothing depends on it.
 *
 * ahead: below the screen and not seen yet, so it can wait for its entrance.
 * first: on screen for the first time.
 * away: seen, or scrolled past, and fully off the screen.
 * again: back on screen.
 */
export type DeckView = "ahead" | "first" | "away" | "again" | undefined;

type DeckViewChange = {
  /** Any part of it is on screen. */
  isInView: boolean;
  /** Enough of it is on screen for the entrance to be noticed. */
  isSeen: boolean;
  isBelow: boolean;
};

export function getNextDeckView(
  view: DeckView,
  { isInView, isSeen, isBelow }: DeckViewChange,
): DeckView {
  if (!isInView) {
    if (view === undefined && isBelow) return "ahead";
    return view === "ahead" ? "ahead" : "away";
  }
  if (!isSeen) return view;
  if (view === "ahead") return "first";
  return view === "away" ? "again" : view;
}
