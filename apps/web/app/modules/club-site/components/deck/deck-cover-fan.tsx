import type { LinkProps } from "react-router";
import { DeckCard } from "~/modules/club-site/components/deck/deck-card";
import { DeckCardFace } from "~/modules/club-site/components/deck/deck-card-face";
import { DeckCoverFace } from "~/modules/club-site/components/deck/deck-card-faces";
import { DeckCoverPair } from "~/modules/club-site/components/deck/deck-cover-pair";
import { DeckFan } from "~/modules/club-site/components/deck/deck-fan";
import {
  buildDeckBubbles,
  type DeckLabel,
  getDeckLabel,
} from "~/modules/club-site/model/deck-bubbles";
import {
  DECK_CARD_ASPECT,
  getCoverFanLayout,
  STORY_COVER,
} from "~/modules/club-site/model/deck-fan-layout";
import type { DeckStory } from "~/modules/club-site/model/deck.types";

type DeckCoverFanProps = { story: DeckStory; to: LinkProps["to"]; className?: string };

function StoryCover({ story, cardWidth }: { story: DeckStory; cardWidth: number }) {
  return (
    <DeckCoverFace
      coverUrl={story.coverUrl}
      title={story.title}
      tone={story.tone}
      cardWidth={cardWidth}
    />
  );
}

/** A past event's cover on top of up to two of its cards, or alone on a coloured one. */
export function DeckCoverFan({ story, to, className }: DeckCoverFanProps) {
  const label: DeckLabel | null = story.label
    ? { text: story.label, tone: story.tone, isPinned: true }
    : null;
  const [leftCard, rightCard] = story.cards;

  if (!leftCard) {
    return (
      <DeckCoverPair
        cover={STORY_COVER}
        label={label}
        underTone={story.tone === "primary" ? "accent" : "primary"}
        to={to}
        className={className}
      >
        <StoryCover story={story} cardWidth={STORY_COVER.place.width} />
      </DeckCoverPair>
    );
  }

  const layout = getCoverFanLayout(rightCard ? 3 : 2);
  const [leftPlace, coverPlace, rightPlace] = layout.cards;
  const [leftBubble, coverBubble, rightBubble] = buildDeckBubbles(
    [getDeckLabel(leftCard), label, rightCard ? getDeckLabel(rightCard) : null],
    layout,
    1,
  );
  return (
    <DeckFan layout={layout} entrance="deal" className={className}>
      <DeckCard place={leftPlace} order={0} bubble={leftBubble}>
        <DeckCardFace card={leftCard} cardWidth={leftPlace.width} />
      </DeckCard>
      <DeckCard
        place={coverPlace}
        order={0}
        bubble={coverBubble}
        to={to}
        tabIndex={-1}
        coverAspect={DECK_CARD_ASPECT}
      >
        <StoryCover story={story} cardWidth={coverPlace.width} />
      </DeckCard>
      {rightCard && (
        <DeckCard place={rightPlace} order={1} bubble={rightBubble}>
          <DeckCardFace card={rightCard} cardWidth={rightPlace.width} isOnRight />
        </DeckCard>
      )}
    </DeckFan>
  );
}
