import type { ReactNode } from "react";
import type { LinkProps } from "react-router";
import { DeckCard } from "~/modules/club-site/components/deck/deck-card";
import { DeckUnderCard } from "~/modules/club-site/components/deck/deck-card-faces";
import { DeckFan } from "~/modules/club-site/components/deck/deck-fan";
import type { DeckTone } from "~/modules/club-site/model/club-content";
import { buildDeckBubbles, type DeckLabel } from "~/modules/club-site/model/deck-bubbles";
import type { DeckCoverPlace } from "~/modules/club-site/model/deck-fan-layout";

type DeckCoverPairProps = {
  cover: DeckCoverPlace;
  label: DeckLabel | null;
  underTone: DeckTone;
  to?: LinkProps["to"];
  className?: string;
  children: ReactNode;
};

/** One card lying on a coloured card. The link repeats the title beside it, so Tab skips it. */
export function DeckCoverPair({
  cover,
  label,
  underTone,
  to,
  className,
  children,
}: DeckCoverPairProps) {
  const layout = { height: cover.height, phoneHeight: cover.height, cards: [cover.place] };
  const [bubble] = buildDeckBubbles([label], layout);
  return (
    <DeckFan layout={layout} entrance="land" className={className}>
      <DeckCard
        place={cover.place}
        order={0}
        bubble={bubble}
        to={to}
        tabIndex={-1}
        coverAspect={cover.aspect}
        under={<DeckUnderCard tone={underTone} />}
      >
        {children}
      </DeckCard>
    </DeckFan>
  );
}
