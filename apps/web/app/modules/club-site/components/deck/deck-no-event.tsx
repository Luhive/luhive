import { DeckBlankFace } from "~/modules/club-site/components/deck/deck-card-faces";
import {
  eventTitleClassName,
  mutedTextClassName,
} from "~/modules/club-site/components/deck/deck-class-names";
import { DeckCoverPair } from "~/modules/club-site/components/deck/deck-cover-pair";
import { DeckMembership } from "~/modules/club-site/components/deck/deck-membership";
import { DeckNextEventPanel } from "~/modules/club-site/components/deck/deck-next-event-panel";
import type { ClubHome } from "~/modules/club-site/model/club-home.types";
import { CLUB_LABELS } from "~/modules/club-site/model/club-labels";
import { NEXT_EVENT_COVER } from "~/modules/club-site/model/deck-fan-layout";

type DeckNoEventProps = { home: ClubHome; communityName: string };

/** The next event panel while there is no date. Only visitors are asked to join. */
export function DeckNoEvent({ home, communityName }: DeckNoEventProps) {
  const { viewer } = home;
  const labels = CLUB_LABELS[home.language];
  const canJoin = !viewer?.isMember && !viewer?.isManager;
  return (
    <DeckNextEventPanel
      title={home.content.events?.title ?? labels.nextEvent}
      poster={
        <DeckCoverPair
          cover={NEXT_EVENT_COVER}
          label={{ text: labels.soon, tone: "accent", isPinned: true }}
          underTone="primary"
        >
          <DeckBlankFace className="deck-cover" />
        </DeckCoverPair>
      }
    >
      <h3 className={eventTitleClassName}>{labels.noDateYetTitle}</h3>
      {canJoin && (
        <>
          <p className={mutedTextClassName}>{labels.noDateYetText}</p>
          <div className="mt-2.5">
            <DeckMembership home={home} communityName={communityName} />
          </div>
        </>
      )}
    </DeckNextEventPanel>
  );
}
