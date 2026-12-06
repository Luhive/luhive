import { createServiceRoleClient } from "~/shared/lib/supabase/server";
import { getCommunityOwnerAdminEmails } from "~/modules/community/utils/community-members";
import {
  sendCollaborationAcceptedEmail,
  sendCollaborationStatusEmail,
} from "~/shared/lib/email.server";
import type { Database } from "~/shared/models/database.types";
import type { CollaborationInviteEventPreview } from "~/modules/events/model/collaboration-invite.types";

type CollaborationRow = Database["public"]["Tables"]["event_collaborations"]["Row"];
type CommunityRow = Database["public"]["Tables"]["communities"]["Row"];
type InviteCommunity = Pick<CommunityRow, "id" | "name" | "slug" | "logo_url" | "created_by">;

export type InviteEvent = CollaborationInviteEventPreview & {
  status: Database["public"]["Tables"]["events"]["Row"]["status"];
};

export interface CollaborationInvite {
  collaboration: CollaborationRow;
  event: InviteEvent;
  coHostCommunity: InviteCommunity;
  hostCommunity: InviteCommunity;
}

export type CollaborationInviteResult =
  | { ok: true; invite: CollaborationInvite }
  | { ok: false; status: 403 | 404; error: string };

/**
 * Loads a collaboration invite for the person answering it.
 *
 * Read with the service role on purpose: the invited community's admins have
 * no access of their own to the host's event while it is a draft, so their own
 * client returned the invite with no event and the page 404ed. That makes the
 * checks here the only gate: the invite must belong to the community in the
 * URL, and the user must be an owner or admin of that community (or have
 * created it). Returns the same "not found" for a missing invite and for a
 * wrong community, so ids cannot be probed.
 */
export async function loadCollaborationInvite(
  userId: string,
  collaborationId: string,
  communitySlug: string | undefined,
): Promise<CollaborationInviteResult> {
  const db = createServiceRoleClient();
  const notFound = { ok: false, status: 404, error: "Collaboration not found" } as const;

  const { data: collaboration } = await db
    .from("event_collaborations")
    .select("*")
    .eq("id", collaborationId)
    .maybeSingle();
  if (!collaboration || collaboration.role !== "co-host") return notFound;

  const { data: coHostCommunity } = await db
    .from("communities")
    .select("id, name, slug, logo_url, created_by")
    .eq("id", collaboration.community_id)
    .maybeSingle();
  if (!coHostCommunity || coHostCommunity.slug !== communitySlug) return notFound;

  let mayAnswer = coHostCommunity.created_by === userId;
  if (!mayAnswer) {
    const { data: membership } = await db
      .from("community_members")
      .select("role")
      .eq("community_id", coHostCommunity.id)
      .eq("user_id", userId)
      .maybeSingle();
    mayAnswer = membership?.role === "owner" || membership?.role === "admin";
  }
  if (!mayAnswer) {
    return { ok: false, status: 403, error: "Only community owners can answer collaborations" };
  }

  const { data: event } = await db
    .from("events")
    .select(
      "id, slug, title, status, start_time, end_time, location_address, online_meeting_link, community_id, created_by, created_at",
    )
    .eq("id", collaboration.event_id)
    .maybeSingle();
  if (!event) return { ok: false, status: 404, error: "Event not found" };

  const { data: hostCommunity } = await db
    .from("communities")
    .select("id, name, slug, logo_url, created_by")
    .eq("id", event.community_id)
    .maybeSingle();
  if (!hostCommunity) return { ok: false, status: 404, error: "Host community not found" };

  return { ok: true, invite: { collaboration, event, coHostCommunity, hostCommunity } };
}

/** Emails of a community's owners and admins, its creator, and optionally one more user. */
async function adminEmails(
  community: Pick<CommunityRow, "id" | "created_by">,
  extraUserId?: string | null,
): Promise<string[]> {
  const db = createServiceRoleClient();
  const emails = new Set(await getCommunityOwnerAdminEmails(community.id, db));

  for (const userId of new Set([community.created_by, extraUserId])) {
    if (!userId) continue;
    const { data } = await db.auth.admin.getUserById(userId);
    if (data?.user?.email) emails.add(data.user.email);
  }
  return [...emails];
}

/**
 * Tells the host side how the invited community answered: the host
 * community's owners and admins, its creator, and whoever sent the invite.
 * Never throws: the answer is already saved, an email must not undo it.
 */
export async function notifyHostOfInviteAnswer(input: {
  answer: "accepted" | "declined";
  invite: CollaborationInvite;
  eventLink: string;
}): Promise<void> {
  const { answer, invite, eventLink } = input;
  try {
    const recipients = await adminEmails(invite.hostCommunity, invite.collaboration.invited_by);
    const shared = {
      eventTitle: invite.event.title,
      hostCommunityName: invite.hostCommunity.name,
      coHostCommunityName: invite.coHostCommunity.name,
    };
    const results = await Promise.allSettled(
      recipients.map((recipientEmail) =>
        answer === "accepted"
          ? sendCollaborationAcceptedEmail({ ...shared, recipientEmail, eventLink })
          : sendCollaborationStatusEmail({ ...shared, kind: "declined", recipientEmail, link: eventLink }),
      ),
    );
    const failed = results.filter((result) => result.status === "rejected").length;
    if (failed > 0) {
      console.error(`Collaboration ${answer}: ${failed} of ${recipients.length} host emails failed`);
    }
  } catch (error) {
    console.error(`Failed to notify the host that a collaboration was ${answer}:`, error);
  }
}

/**
 * Tells a co-host community's owners and admins that the host removed them
 * from an event. Never throws.
 */
export async function notifyCoHostRemoved(input: {
  eventTitle: string;
  hostCommunityName: string;
  coHostCommunity: Pick<CommunityRow, "id" | "name" | "created_by">;
  dashboardLink?: string;
}): Promise<void> {
  try {
    const recipients = await adminEmails(input.coHostCommunity);
    await Promise.allSettled(
      recipients.map((recipientEmail) =>
        sendCollaborationStatusEmail({
          kind: "removed",
          eventTitle: input.eventTitle,
          hostCommunityName: input.hostCommunityName,
          coHostCommunityName: input.coHostCommunity.name,
          recipientEmail,
          link: input.dashboardLink,
        }),
      ),
    );
  } catch (error) {
    console.error("Failed to notify a co-host that it was removed:", error);
  }
}
