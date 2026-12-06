import { createClient } from "~/shared/lib/supabase/server";

export type EventManagerResult =
  | { ok: true; userId: string }
  | { ok: false; error: string };

export type EventHostAdminResult =
  | { ok: true; userId: string; communityId: string }
  | { ok: false; error: string };

/**
 * Who may manage an event's payments. Today this is the host community's
 * owner, admin or creator only: co-hosts are not admitted.
 */
export async function requireEventManager(
  request: Request,
  eventId: string,
): Promise<EventManagerResult> {
  const host = await requireHostCommunityAdmin(request, eventId, ["host", "co-host"]);
  return host.ok ? { ok: true, userId: host.userId } : host;
}

/**
 * Proves the caller is an owner or admin (or the creator) of the community
 * that hosts the event, and returns that community's id as stored on the
 * event. Use the returned id, never one sent by the client.
 */
export async function requireEventHostAdmin(
  request: Request,
  eventId: string,
): Promise<EventHostAdminResult> {
  return requireHostCommunityAdmin(request, eventId, ["host"]);
}

/**
 * `roles` is the role the host community's own collaboration row may carry.
 * It does not admit other communities: only the event's community is checked.
 */
async function requireHostCommunityAdmin(
  request: Request,
  eventId: string,
  roles: Array<"host" | "co-host">,
): Promise<EventHostAdminResult> {
  const { supabase } = createClient(request);
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return { ok: false, error: "Unauthorized" };
  }

  const { data: event, error: eventError } = await supabase
    .from("events")
    .select("community_id")
    .eq("id", eventId)
    .single();
  if (eventError || !event) {
    return { ok: false, error: "Event not found" };
  }

  const { data: collaboration } = await supabase
    .from("event_collaborations")
    .select("role")
    .eq("event_id", eventId)
    .eq("community_id", event.community_id)
    .in("role", roles)
    .eq("status", "accepted")
    .single();
  if (!collaboration) {
    return { ok: false, error: "You do not have permission to manage this event" };
  }

  const { data: membership, error: membershipError } = await supabase
    .from("community_members")
    .select("role")
    .eq("community_id", event.community_id)
    .eq("user_id", user.id)
    .single();
  if (membershipError || !membership || !["owner", "admin"].includes(membership.role || "")) {
    const { data: community } = await supabase
      .from("communities")
      .select("created_by")
      .eq("id", event.community_id)
      .single();
    if (!community || community.created_by !== user.id) {
      return { ok: false, error: "You do not have permission to manage this event" };
    }
  }

  return { ok: true, userId: user.id, communityId: event.community_id };
}
