import { createClient, createServiceRoleClient } from "~/shared/lib/supabase/server";
import {
  eventCapabilities,
  type EventCapabilities,
  type EventCapability,
  type EventRole,
} from "~/modules/events/model/event-access";

export type EventAccess =
  | {
      ok: true;
      userId: string;
      role: EventRole;
      /** The community that hosts the event, as stored on the event. */
      hostCommunityId: string;
      /** The community through which the caller has access. */
      communityId: string;
      can: EventCapabilities;
    }
  | { ok: false; error: string; status: 401 | 403 | 404 };

const NO_PERMISSION = "You do not have permission to manage this event";

/**
 * Resolves what the signed-in user may do on an event.
 *
 * - host: owner, admin or creator of the community that owns the event
 * - co-host: owner, admin or creator of a community with an accepted co-host
 *   collaboration on the event
 *
 * Host wins when a user administers both. The lookups use the service role so
 * the answer does not depend on which rows RLS happens to show the caller
 * (a co-host cannot read a draft event, for example).
 */
export async function getEventAccess(
  request: Request,
  eventId: string,
): Promise<EventAccess> {
  const { supabase } = createClient(request);
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return { ok: false, error: "Unauthorized", status: 401 };
  }
  if (!eventId) {
    return { ok: false, error: "Event not found", status: 404 };
  }

  const db = createServiceRoleClient();

  const [{ data: event }, { data: memberships }, { data: createdCommunities }] =
    await Promise.all([
      db.from("events").select("community_id").eq("id", eventId).maybeSingle(),
      db
        .from("community_members")
        .select("community_id")
        .eq("user_id", user.id)
        .in("role", ["owner", "admin"]),
      db.from("communities").select("id").eq("created_by", user.id),
    ]);

  if (!event) {
    return { ok: false, error: "Event not found", status: 404 };
  }

  const administered = new Set<string>();
  for (const membership of memberships ?? []) {
    if (membership.community_id) administered.add(membership.community_id);
  }
  for (const community of createdCommunities ?? []) {
    administered.add(community.id);
  }

  const granted = (role: EventRole, communityId: string): EventAccess => ({
    ok: true,
    userId: user.id,
    role,
    hostCommunityId: event.community_id,
    communityId,
    can: eventCapabilities(role),
  });

  if (administered.has(event.community_id)) {
    return granted("host", event.community_id);
  }

  if (administered.size > 0) {
    const { data: coHostRows } = await db
      .from("event_collaborations")
      .select("community_id")
      .eq("event_id", eventId)
      .eq("role", "co-host")
      .eq("status", "accepted")
      .in("community_id", [...administered])
      .limit(1);

    const coHostCommunityId = coHostRows?.[0]?.community_id;
    if (coHostCommunityId) {
      return granted("co-host", coHostCommunityId);
    }
  }

  return { ok: false, error: NO_PERMISSION, status: 403 };
}

/** `getEventAccess`, refused unless the caller holds `capability`. */
export async function requireEventCapability(
  request: Request,
  eventId: string,
  capability: EventCapability,
): Promise<EventAccess> {
  const access = await getEventAccess(request, eventId);
  if (access.ok && !access.can[capability]) {
    return { ok: false, error: NO_PERMISSION, status: 403 };
  }
  return access;
}
