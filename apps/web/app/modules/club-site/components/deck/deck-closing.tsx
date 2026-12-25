import type { CSSProperties } from "react";
import { DeckCard } from "~/modules/club-site/components/deck/deck-card";
import {
  mutedTextClassName,
  panelClassName,
  sectionTitleClassName,
} from "~/modules/club-site/components/deck/deck-class-names";
import { DeckDrawing } from "~/modules/club-site/components/deck/deck-drawing";
import { DeckEmptyCard, DeckJoinCard } from "~/modules/club-site/components/deck/deck-empty-card";
import { DeckFan } from "~/modules/club-site/components/deck/deck-fan";
import { DeckJoinDialog } from "~/modules/club-site/components/deck/deck-join-dialog";
import { DeckMembership } from "~/modules/club-site/components/deck/deck-membership";
import type { ClubHome } from "~/modules/club-site/model/club-home.types";
import { CLUB_LABELS } from "~/modules/club-site/model/club-labels";
import { buildDeckBubbles } from "~/modules/club-site/model/deck-bubbles";
import { getClosingFanLayout } from "~/modules/club-site/model/deck-fan-layout";
import type { DeckClosing as DeckClosingData } from "~/modules/club-site/model/deck.types";
import { cn } from "~/shared/lib/utils/cn";

type DeckClosingProps = { closing: DeckClosingData; home: ClubHome; communityName: string };

function ClosingFan({ closing, home, communityName }: DeckClosingProps) {
  const { drawings, label } = closing;
  const layout = getClosingFanLayout(drawings.length);
  const { emptyIndex, cards } = layout;
  const [bubble] = buildDeckBubbles([{ text: label, tone: "accent", isPinned: true }], {
    ...layout,
    cards: [cards[emptyIndex]],
  });
  // The outer cards are played first and the empty one is put down last.
  const emptyCardProps = { place: cards[emptyIndex], order: drawings.length, bubble };
  const canJoin = !home.viewer?.isMember && !home.viewer?.isManager;

  return (
    <DeckFan
      layout={layout}
      entrance="sides"
      className="mt-11 w-[min(72%,820px)] max-[860px]:w-[96%]"
    >
      {drawings.map(({ drawing, label: drawingLabel }, index) => {
        const isOnRight = index >= emptyIndex;
        const cardIndex = isOnRight ? index + 1 : index;
        return (
          <DeckCard
            key={index}
            place={cards[cardIndex]}
            order={isOnRight ? drawings.length - 1 - index : index}
            style={{ "--side": isOnRight ? 1 : -1 } as CSSProperties}
          >
            <DeckDrawing drawing={drawing} label={drawingLabel} isOnRight={isOnRight} />
          </DeckCard>
        );
      })}
      {canJoin ? (
        <DeckJoinDialog
          home={home}
          communityName={communityName}
          trigger={
            <DeckJoinCard {...emptyCardProps} label={CLUB_LABELS[home.language].joinWithYourIdea} />
          }
        />
      ) : (
        <DeckEmptyCard {...emptyCardProps} />
      )}
    </DeckFan>
  );
}

/** The last panel: the club's cards, and an empty one for the visitor. */
export function DeckClosing({ closing, home, communityName }: DeckClosingProps) {
  return (
    <section
      className={cn(
        panelClassName,
        "z-2 px-6 pt-23 pb-21 text-center max-[860px]:px-4 max-[860px]:pt-15 max-[860px]:pb-13",
      )}
    >
      <h2 className={cn(sectionTitleClassName, "whitespace-pre-line")}>{closing.title}</h2>
      <ClosingFan closing={closing} home={home} communityName={communityName} />
      {closing.text && (
        <p className={cn(mutedTextClassName, "mx-auto mt-8.5 max-w-[470px]")}>{closing.text}</p>
      )}
      <div className="mt-6.5 flex justify-center empty:hidden">
        <DeckMembership home={home} communityName={communityName} />
      </div>
    </section>
  );
}
