import { Check } from "lucide-react";
import type { ClubHome } from "~/modules/club-site/model/club-home.types";
import { JoinCommunityForm } from "~/modules/community/components/join-community-form";
import { Routes } from "~/shared/lib/routing/routes";

const buttonClassName =
  "inline-flex h-14 items-center justify-center gap-2 whitespace-nowrap rounded-full px-7.5 text-[17px] font-semibold outline-offset-3 transition-[scale,background-color] duration-150 ease-[ease] motion-reduce:transition-none active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-(--club-primary) max-[760px]:w-full";
const primaryClassName = `${buttonClassName} bg-(--club-primary) text-white hover:bg-[color-mix(in_srgb,var(--club-primary)_84%,black)]`;
const quietClassName = `${buttonClassName} bg-white/70 text-(--club-ink) hover:bg-white`;

type ClubMembershipProps = Pick<ClubHome, "communityId" | "viewer"> & {
  communityName: string;
};

/** The hero's main button: membership for members, join for the rest. Managers have nothing to join. */
export function ClubMembership({
  communityId,
  communityName,
  viewer,
}: ClubMembershipProps) {
  if (viewer?.isManager) return null;

  const isMember = viewer?.isMember ?? false;
  return (
    <JoinCommunityForm
      communityId={communityId}
      communityName={communityName}
      userEmail={viewer?.email}
      isLoggedIn={viewer !== null}
      isMember={isMember}
      returnTo={Routes.home}
      trigger={
        isMember ? (
          <button type="button" className={quietClassName}>
            <Check className="size-5 text-(--club-primary)" aria-hidden />
            You're a member
          </button>
        ) : (
          <button type="button" className={primaryClassName}>
            Join the club
          </button>
        )
      }
    />
  );
}
