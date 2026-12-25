import type { LinkProps } from "react-router";
import { DeckCard } from "~/modules/club-site/components/deck/deck-card";
import { DeckCardFace } from "~/modules/club-site/components/deck/deck-card-face";
import { DeckFan } from "~/modules/club-site/components/deck/deck-fan";
import { buildDeckBubbles, getDeckLabel } from "~/modules/club-site/model/deck-bubbles";
import { getStoryFanLayout } from "~/modules/club-site/model/deck-fan-layout";
import type { DeckCard as DeckCardData } from "~/modules/club-site/model/deck.types";

type DeckStoryFanProps = {
  cards: DeckCardData[];
  /** Where the cards lead, such as the photos further down. */
  to?: LinkProps["to"];
};

/** The large panel's cards, without the event's cover. */
export function DeckStoryFan({ cards, to }: DeckStoryFanProps) {
  const layout = getStoryFanLayout(cards.length);
  const bubbles = buildDeckBubbles(cards.map(getDeckLabel), layout);
  return (
    <DeckFan layout={layout} entrance="deal">
      {cards.map((card, index) => (
        <DeckCard
          key={index}
          place={layout.cards[index]}
          order={index}
          bubble={bubbles[index]}
          to={card.kind === "photo" ? to : undefined}
        >
          <DeckCardFace
            card={card}
            cardWidth={layout.cards[index].width}
            isOnRight={index === cards.length - 1 && index > 0}
          />
        </DeckCard>
      ))}
    </DeckFan>
  );
}
