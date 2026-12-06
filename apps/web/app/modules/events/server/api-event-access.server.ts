import type { LoaderFunctionArgs } from "react-router";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";
import { getEventAccess } from "~/modules/events/server/event-access.server";

/**
 * What the signed-in user may do on an event, for the dashboard to show only
 * the controls that will work. The server endpoints enforce the same rules.
 */
export async function loader({ request }: LoaderFunctionArgs) {
  const eventId = new URL(request.url).searchParams.get("eventId") ?? "";
  const access = await getEventAccess(request, eventId);
  if (!access.ok) {
    return Response.json({ error: access.error }, { status: access.status });
  }

  // The dashboard to manage the event from: the caller's own community, which
  // for a co-host is not the community in the event's public URL.
  const { data: community } = await createServiceRoleClient()
    .from("communities")
    .select("slug")
    .eq("id", access.communityId)
    .maybeSingle();

  return Response.json({
    role: access.role,
    can: access.can,
    dashboardSlug: community?.slug ?? null,
  });
}
