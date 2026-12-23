import { useEffect } from "react";
import {
  getSessionId,
  isFirstVisit,
  shouldTrackVisit,
} from "~/modules/community/utils/session-tracker";
import type { VisitAnalytics } from "~/modules/community/utils/visit-tracker";
import { Routes } from "~/shared/lib/routing/routes";

/** Counts a visit to the club page in the community's dashboard, at most once in 5 minutes. */
export function useTrackClubVisit({
  communityId,
  communitySlug,
  analytics,
}: {
  communityId: string;
  communitySlug: string | undefined;
  analytics: VisitAnalytics;
}) {
  useEffect(() => {
    if (!communitySlug || !shouldTrackVisit(communityId)) return;

    const visit = new FormData();
    visit.append("intent", "track_visit");
    visit.append("communityId", communityId);
    visit.append("sessionId", getSessionId());
    visit.append("analytics", JSON.stringify({ ...analytics, isFirstVisit: isFirstVisit() }));
    fetch(Routes.community.detail(communitySlug), { method: "POST", body: visit }).catch((error) =>
      console.error("Failed to track the visit:", error),
    );
  }, [communityId, communitySlug, analytics]);
}
