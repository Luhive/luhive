import { ClubHeader } from "~/modules/club-site/components/club-header";
import type { ClubBrand } from "~/modules/club-site/model/club-site.types";
import { useCurrentUserQuery } from "~/shared/hooks/use-current-user-query";

/** For pages under the top navigation layout, which keeps the profile in the current-user cache. */
export function CurrentUserClubHeader({ brand }: { brand: ClubBrand }) {
  const { data: profile } = useCurrentUserQuery();
  return <ClubHeader brand={brand} viewer={profile ? { name: profile.full_name } : null} />;
}
