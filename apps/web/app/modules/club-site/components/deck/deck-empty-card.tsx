import type { ComponentPropsWithRef } from "react";
import { DeckBubble } from "~/modules/club-site/components/deck/deck-bubble";
import { DeckBlankFace } from "~/modules/club-site/components/deck/deck-card-faces";
import {
  deckCardClassName,
  getDeckCardStyle,
} from "~/modules/club-site/components/deck/deck-card-style";
import type { DeckBubble as DeckBubbleData } from "~/modules/club-site/model/deck-bubbles";
import type { DeckCardPlace } from "~/modules/club-site/model/deck-fan-layout";
import { cn } from "~/shared/lib/utils/cn";

type DeckEmptyCardProps = {
  place: DeckCardPlace;
  order: number;
  bubble: DeckBubbleData | null;
};

function EmptyCardBody({ bubble }: Pick<DeckEmptyCardProps, "bubble">) {
  return (
    <span className="deck-card-body">
      {bubble && <DeckBubble bubble={bubble} />}
      <DeckBlankFace>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.1}
          strokeLinecap="round"
          className="w-[34%]"
          aria-hidden
        >
          <path d="M12 4v16M4 12h16" />
        </svg>
      </DeckBlankFace>
    </span>
  );
}

/** The visitor's own card, for people who are already in. */
export function DeckEmptyCard({ place, order, bubble }: DeckEmptyCardProps) {
  return (
    <div className={deckCardClassName} style={getDeckCardStyle(place, order)}>
      <EmptyCardBody bubble={bubble} />
    </div>
  );
}

/** The same card as a button that opens the join dialog, which passes its own props to it. */
export function DeckJoinCard({
  place,
  order,
  bubble,
  label,
  ...buttonProps
}: DeckEmptyCardProps & { label: string } & Omit<
    ComponentPropsWithRef<"button">,
    "className" | "style" | "children"
  >) {
  return (
    <button
      type="button"
      {...buttonProps}
      aria-label={label}
      className={cn(deckCardClassName, "deck-lift deck-empty-card")}
      style={getDeckCardStyle(place, order)}
    >
      <EmptyCardBody bubble={bubble} />
    </button>
  );
}
