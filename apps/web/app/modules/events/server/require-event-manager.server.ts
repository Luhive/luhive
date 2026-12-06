import { requireEventCapability } from "~/modules/events/server/event-access.server";

export type EventManagerResult =
  | { ok: true; userId: string }
  | { ok: false; error: string };

export type EventHostAdminResult =
  | { ok: true; userId: string; communityId: string }
  | { ok: false; error: string };

/**
 * Who may manage an event's payments: the host community's owner, admin or
 * creator. Co-hosts are not admitted. See `eventCapabilities`.
 */
export async function requireEventManager(
  request: Request,
  eventId: string,
): Promise<EventManagerResult> {
  const access = await requireEventCapability(request, eventId, "managePayments");
  return access.ok ? { ok: true, userId: access.userId } : { ok: false, error: access.error };
}

/**
 * Proves the caller administers the community that hosts the event, and
 * returns that community's id as stored on the event. Use the returned id,
 * never one sent by the client.
 */
export async function requireEventHostAdmin(
  request: Request,
  eventId: string,
): Promise<EventHostAdminResult> {
  const access = await requireEventCapability(request, eventId, "manageEvent");
  return access.ok
    ? { ok: true, userId: access.userId, communityId: access.hostCommunityId }
    : { ok: false, error: access.error };
}
