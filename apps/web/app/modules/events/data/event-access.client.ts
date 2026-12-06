import { Routes } from "~/shared/lib/routing/routes";
import {
  eventCapabilities,
  type EventCapabilities,
  type EventRole,
} from "~/modules/events/model/event-access";

export type ClientEventAccess = {
  role: EventRole;
  can: EventCapabilities;
  /** Slug of the caller's own community, whose dashboard manages the event. */
  dashboardSlug: string | null;
};

/**
 * Asks the server what the signed-in user may do on an event. Returns null
 * when they have no access or the request fails; the server endpoints enforce
 * the rules either way, this only decides which controls to show.
 */
export async function fetchEventAccessClient(
  eventId: string,
): Promise<ClientEventAccess | null> {
  try {
    const response = await fetch(
      `${Routes.api.events.access}?eventId=${encodeURIComponent(eventId)}`,
    );
    if (!response.ok) return null;
    const body = (await response.json()) as Partial<ClientEventAccess>;
    if (body.role !== "host" && body.role !== "co-host") return null;
    return {
      role: body.role,
      can: body.can ?? eventCapabilities(body.role),
      dashboardSlug: body.dashboardSlug ?? null,
    };
  } catch {
    return null;
  }
}
