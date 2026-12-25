import type { ReactNode } from "react";
import type { ClubHome } from "~/modules/club-site/model/club-home.types";
import { JoinCommunityForm } from "~/modules/community/components/join-community-form";
import { Routes } from "~/shared/lib/routing/routes";

type DeckJoinDialogProps = {
  home: Pick<ClubHome, "communityId" | "viewer">;
  communityName: string;
  /** A button. For members it opens the question whether to leave. */
  trigger: ReactNode;
};

export function DeckJoinDialog({ home, communityName, trigger }: DeckJoinDialogProps) {
  const { communityId, viewer } = home;
  return (
    <JoinCommunityForm
      communityId={communityId}
      communityName={communityName}
      userEmail={viewer?.email}
      isLoggedIn={viewer !== null}
      isMember={viewer?.isMember ?? false}
      returnTo={Routes.home}
      trigger={trigger}
    />
  );
}
