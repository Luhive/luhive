import type { CSSProperties } from "react";
import type { DeckCardPlace } from "~/modules/club-site/model/deck-fan-layout";

export const deckCardClassName =
  "deck-card outline-offset-4 focus-visible:outline-3 focus-visible:outline-(--club-primary)";

/** The variables that `.deck-card` turns into a place. */
export function getDeckCardStyle(place: DeckCardPlace, order: number): CSSProperties {
  const phone = place.phone ?? place;
  return {
    "--desktop-x": place.x,
    "--desktop-y": place.y,
    "--desktop-w": place.width,
    "--phone-x": phone.x,
    "--phone-y": phone.y,
    "--phone-w": phone.width,
    "--r": place.rotation,
    "--layer": place.layer,
    "--order": order,
  } as CSSProperties;
}
