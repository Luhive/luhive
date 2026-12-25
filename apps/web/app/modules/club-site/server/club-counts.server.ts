import * as Certificates from "~/modules/certificates/data/certificates-repo.server";
import {
  countEventVisits,
  countPastEvents,
} from "~/modules/club-site/data/club-events-repo.server";
import type { ClubCounts } from "~/modules/club-site/model/deck.types";
import { orFallback } from "~/modules/club-site/server/or-fallback.server";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";

/** The numbers a club can show. Only totals leave the server, never the rows behind them. */
export async function loadClubCounts(communityId: string, now: Date): Promise<ClubCounts> {
  const serviceClient = createServiceRoleClient();
  const [eventCount, eventViewCount, certificateCount, certificateViewCount] = await Promise.all([
    orFallback("the event count", countPastEvents(serviceClient, communityId, now), null),
    orFallback("event views", countEventVisits(serviceClient, communityId), null),
    orFallback("the certificate count", Certificates.countIssued(communityId), null),
    orFallback("certificate views", Certificates.countViews(communityId), null),
  ]);
  return { eventCount, eventViewCount, certificateCount, certificateViewCount };
}
