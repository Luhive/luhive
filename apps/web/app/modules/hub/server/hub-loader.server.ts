import type { LoaderFunctionArgs } from "react-router";
import { requestSupabaseContext } from "~/shared/lib/supabase/request-supabase-context.server";
import type { HubLoaderData } from "~/modules/hub/model/hub-types";
import {
  getAdminCommunityIds,
  getUserProfile,
  getVisibleCommunities,
  listManagedCommunities,
} from "~/modules/hub/data/hub-repo.server";
import {
  listPastHubEvents,
  listUpcomingHubEvents,
} from "~/modules/hub/data/hub-events-repo.server";
import { listLatestRecapLinks } from "~/modules/recaps/server/recap-links.server";

const RECAP_COUNT = 3;

export async function loader({ context }: LoaderFunctionArgs): Promise<HubLoaderData> {
  const { supabase, findAuthUser } = context.get(requestSupabaseContext);
  const now = new Date();

  const authUserPromise = findAuthUser();
  const userIdPromise = authUserPromise.then((user) => user?.id ?? null);

  const adminIdsPromise = userIdPromise.then((userId) =>
    userId ? getAdminCommunityIds(supabase, userId) : [],
  );

  const viewer = authUserPromise.then(async (user) => {
    if (!user) return null;
    const [profile, managedCommunities] = await Promise.all([
      getUserProfile(supabase, user.id),
      adminIdsPromise.then((ids) => listManagedCommunities(supabase, ids)),
    ]);
    return profile ? { ...profile, email: user.email ?? null, managedCommunities } : null;
  });

  const communities = Promise.all([
    getVisibleCommunities(supabase),
    adminIdsPromise,
  ]).then(([{ communities: rows, error }, adminIds]) => {
    if (error) {
      console.error("Error fetching hub communities:", error);
      return [];
    }
    const adminIdSet = new Set(adminIds);
    return rows.map((community) => ({
      ...community,
      isAdmin: adminIdSet.has(community.id),
    }));
  });

  const upcomingEvents = listUpcomingHubEvents(supabase, now).then(({ events, error }) => {
    if (error) console.error("Error fetching upcoming hub events:", error);
    return events;
  });

  const pastEvents = listPastHubEvents(supabase, now).then(({ events, error }) => {
    if (error) console.error("Error fetching past hub events:", error);
    return events;
  });

  return {
    viewer,
    communities,
    upcomingEvents,
    pastEvents,
    recaps: listLatestRecapLinks(RECAP_COUNT),
  };
}
