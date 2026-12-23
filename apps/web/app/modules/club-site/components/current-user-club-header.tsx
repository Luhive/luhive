import { Suspense } from "react";
import { Await } from "react-router";
import { ClubHeader } from "~/modules/club-site/components/club-header";
import type { ClubBrand } from "~/modules/club-site/model/club-site.types";
import type { ManagedCommunity } from "~/modules/hub/model/hub-types";
import { useCurrentUserQuery } from "~/shared/hooks/use-current-user-query";

type CurrentUserClubHeaderProps = {
  brand: ClubBrand;
  email: string | null;
  managedCommunities: Promise<ManagedCommunity[]>;
};

/**
 * For pages under the top navigation layout, which keeps the profile in the current-user
 * cache. The dashboard link appears once the managed communities have streamed in.
 */
export function CurrentUserClubHeader({
  brand,
  email,
  managedCommunities,
}: CurrentUserClubHeaderProps) {
  const { data: profile } = useCurrentUserQuery();
  const viewer = profile
    ? {
        id: profile.id,
        full_name: profile.full_name,
        avatar_url: profile.avatar_url,
        email,
        managedCommunities: [],
      }
    : null;
  const header = (communities: ManagedCommunity[]) => (
    <ClubHeader
      brand={brand}
      viewer={viewer}
      isManager={
        viewer !== null && communities.some((community) => community.slug === brand.communitySlug)
      }
    />
  );

  return (
    <Suspense fallback={header([])}>
      <Await resolve={managedCommunities} errorElement={header([])}>
        {header}
      </Await>
    </Suspense>
  );
}
