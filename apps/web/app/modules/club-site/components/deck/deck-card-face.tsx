import { DeckPhotoFace, DeckWordFace } from "~/modules/club-site/components/deck/deck-card-faces";
import type { DeckCard } from "~/modules/club-site/model/deck.types";

type DeckCardFaceProps = {
  card: DeckCard;
  /** In the fan's units, to fit the words. */
  cardWidth: number;
  isOnRight?: boolean;
};

/** What the club put on a card: a photo or a few words. */
export function DeckCardFace({ card, cardWidth, isOnRight }: DeckCardFaceProps) {
  if (card.kind === "photo") return <DeckPhotoFace photo={card.photo} loading="lazy" />;
  return (
    <DeckWordFace
      words={card.words}
      tone={card.tone}
      cardWidth={cardWidth}
      isOnRight={isOnRight}
    />
  );
}
