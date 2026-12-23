import type { ClubAddress } from "~/modules/club-site/model/club-site.types";
import { Routes } from "~/shared/lib/routing/routes";

/** Null when the community is only on Luhive. Never throws: the dashboard then uses Luhive links. */
export async function findClubAddress(communityId: string): Promise<ClubAddress | null> {
  try {
    const response = await fetch(
      `${Routes.api.community.clubAddress}?communityId=${encodeURIComponent(communityId)}`,
    );
    return response.ok ? ((await response.json()) as ClubAddress | null) : null;
  } catch (error) {
    console.error("Failed to load the club address:", error);
    return null;
  }
}
