import { createServiceRoleClient } from "~/shared/lib/supabase/server";
import { getCommunityMemberEmailsWithIds } from "~/modules/community/utils/community-members";
import { sendNewCollaborationEventEmail } from "~/shared/lib/email.server";

export interface CollaborationAcceptedNotification {
  hostCommunityId: string;
  coHostCommunityId: string;
  /** True when the invite was created together with the event. */
  isNewEvent: boolean;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  eventLink: string;
  emailOrigin: string;
  locationAddress?: string;
  onlineMeetingLink?: string;
}

/**
 * Emails community members that a collaboration was accepted: the co-host's
 * members always, the host's members too when the event is new.
 *
 * Server-only on purpose. It sends to whole member lists with the service
 * role, so it must only be called after the caller has been authorised and
 * the collaboration has really been accepted. Never expose it as a route.
 */
export async function notifyCollaborationAccepted({
  hostCommunityId,
  coHostCommunityId,
  isNewEvent,
  eventTitle,
  eventDate,
  eventTime,
  eventLink,
  emailOrigin,
  locationAddress,
  onlineMeetingLink,
}: CollaborationAcceptedNotification): Promise<void> {
  const serviceClient = createServiceRoleClient();

  const { data: communities } = await serviceClient
    .from("communities")
    .select("id, name")
    .in("id", [hostCommunityId, coHostCommunityId]);

  const nameOf = (id: string, fallback: string) =>
    communities?.find((community) => community.id === id)?.name || fallback;
  const hostName = nameOf(hostCommunityId, "Host Community");
  const coHostName = nameOf(coHostCommunityId, "Co-host Community");

  const audiences = [{ communityId: coHostCommunityId, communityName: coHostName }];
  if (isNewEvent) {
    audiences.push({ communityId: hostCommunityId, communityName: hostName });
  }

  for (const { communityId, communityName } of audiences) {
    const members = await getCommunityMemberEmailsWithIds(communityId, serviceClient);

    await sendNewCollaborationEventEmail(
      members.map(({ email, userId }) => ({
        eventTitle,
        hostCommunityName: hostName,
        coHostCommunityName: coHostName,
        communityId,
        communityName,
        eventDate,
        eventTime,
        eventLink,
        recipientEmail: email,
        recipientName: email.split("@")[0],
        recipientUserId: userId,
        emailOrigin,
        isNewEvent,
        locationAddress,
        onlineMeetingLink,
      })),
    );
  }
}
