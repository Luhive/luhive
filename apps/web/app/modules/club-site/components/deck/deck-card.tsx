import type { CSSProperties, ReactNode } from "react";
import { Link, type LinkProps } from "react-router";
import { DeckBubble } from "~/modules/club-site/components/deck/deck-bubble";
import {
  deckCardClassName,
  getDeckCardStyle,
} from "~/modules/club-site/components/deck/deck-card-style";
import type { DeckBubble as DeckBubbleData } from "~/modules/club-site/model/deck-bubbles";
import type { DeckCardPlace } from "~/modules/club-site/model/deck-fan-layout";
import { cn } from "~/shared/lib/utils/cn";

type DeckCardProps = {
  place: DeckCardPlace;
  /** The card's turn when the fan is dealt. */
  order: number;
  bubble?: DeckBubbleData | null;
  /** Without it the card is not a link. */
  to?: LinkProps["to"];
  /** -1 when the same link is right beside the card as text. */
  tabIndex?: number;
  /** For a cover that keeps its own shape: width divided by height until it has loaded. */
  coverAspect?: number;
  /** A card below this one. */
  under?: ReactNode;
  style?: CSSProperties;
  children: ReactNode;
};

/** One card in its place in a fan. It rises when pointed at. */
export function DeckCard({
  place,
  order,
  bubble,
  to,
  tabIndex,
  coverAspect,
  under,
  style,
  children,
}: DeckCardProps) {
  const cardProps = {
    className: cn(deckCardClassName, "deck-lift"),
    style: { ...getDeckCardStyle(place, order), "--cover-aspect": coverAspect, ...style },
    "data-cover": coverAspect ? "" : undefined,
    "data-phone-hidden": place.phone ? undefined : "",
  };
  const content = (
    <>
      {under}
      <span className="deck-card-body">
        {bubble && <DeckBubble bubble={bubble} />}
        {children}
      </span>
    </>
  );

  if (to === undefined) return <div {...cardProps}>{content}</div>;
  return (
    // A place on this page has nothing to load.
    <Link
      to={to}
      tabIndex={tabIndex}
      prefetch={typeof to === "string" ? "intent" : "none"}
      {...cardProps}
    >
      {content}
    </Link>
  );
}
