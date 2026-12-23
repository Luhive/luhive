import { useRouteLoaderData } from "react-router";
import type { ClubBrand } from "~/modules/club-site/model/club-site.types";

/** The club whose address this is, or null on luhive.com. */
export function useClubBrand(): ClubBrand | null {
  const rootData = useRouteLoaderData<{ clubBrand: ClubBrand | null }>("root");
  return rootData?.clubBrand ?? null;
}
