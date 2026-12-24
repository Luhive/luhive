import { Check } from "lucide-react";
import {
  pillClassName,
  quietPillClassName,
} from "~/modules/club-site/components/deck/deck-class-names";
import { DeckJoinDialog } from "~/modules/club-site/components/deck/deck-join-dialog";
import type { ClubHome } from "~/modules/club-site/model/club-home.types";
import { CLUB_LABELS } from "~/modules/club-site/model/club-labels";

type DeckMembershipProps = { home: ClubHome; communityName: string };

/** Join for visitors, "You're a member" for members. Managers have nothing to join. */
export function DeckMembership({ home, communityName }: DeckMembershipProps) {
  const { viewer } = home;
  if (viewer?.isManager) return null;

  const labels = CLUB_LABELS[home.language];
  const trigger = viewer?.isMember ? (
    <button type="button" className={quietPillClassName}>
      <Check className="size-5 text-(--club-primary)" aria-hidden />
      {labels.member}
    </button>
  ) : (
    <button type="button" className={pillClassName}>
      {labels.join}
    </button>
  );
  return <DeckJoinDialog home={home} communityName={communityName} trigger={trigger} />;
}
