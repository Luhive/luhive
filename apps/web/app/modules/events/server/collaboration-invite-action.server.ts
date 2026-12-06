import { redirect } from "react-router";
import type { ActionFunctionArgs } from "react-router";
import { createClient } from "~/shared/lib/supabase/server";
import { Routes } from "~/shared/lib/routing/routes";
import { publicEventSlug } from "~/modules/events/utils/event-slug";
import {
  acceptCollaboration,
  rejectCollaboration,
} from "~/modules/events/data/collaborations-repo.server";
import { publicOrigin } from "~/shared/lib/http/public-origin.server";
import { notifyCollaborationAccepted } from "~/modules/events/server/notify-collaboration-accepted.server";
import {
  loadCollaborationInvite,
  notifyHostOfInviteAnswer,
} from "~/modules/events/server/collaboration-invite.server";

export async function action({ request, params }: ActionFunctionArgs) {
  const { supabase } = createClient(request);
  const formData = await request.formData();
  const intent = formData.get("intent") as string;
  const collaborationId = (params as { collaborationId?: string }).collaborationId;
  const slug = (params as { slug?: string }).slug;

  if (!collaborationId) {
    return { success: false, error: "Collaboration ID required" };
  }
  if (intent !== "accept" && intent !== "reject") {
    return { success: false, error: "Invalid intent" };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Authentication required" };
  }

  // Everything is checked before the row is touched, so an answer can no
  // longer be saved and then fail halfway.
  const result = await loadCollaborationInvite(user.id, collaborationId, slug);
  if (!result.ok) {
    return { success: false, error: result.error };
  }
  const { invite } = result;
  const { collaboration, event, coHostCommunity, hostCommunity } = invite;

  if (collaboration.status !== "pending") {
    return { success: false, error: "This invitation has already been answered." };
  }

  const eventPath = Routes.community.event(hostCommunity.slug, publicEventSlug(event));
  const eventLink = Routes.absolute(publicOrigin(request), eventPath);

  if (intent === "reject") {
    const { collaboration: rejected, error } = await rejectCollaboration(supabase, collaborationId);
    if (error || !rejected) {
      return { success: false, error: error?.message || "Failed to reject collaboration" };
    }

    await notifyHostOfInviteAnswer({ answer: "declined", invite, eventLink });
    return redirect(Routes.community.detail(coHostCommunity.slug));
  }

  const { collaboration: accepted, error } = await acceptCollaboration(supabase, collaborationId);
  if (error || !accepted) {
    return { success: false, error: error?.message || "Failed to accept collaboration" };
  }

  await notifyHostOfInviteAnswer({ answer: "accepted", invite, eventLink });

  // A draft is not announced to members, and its public page does not exist
  // yet: stay on the invite, which now shows it as accepted.
  if (event.status !== "published") {
    return redirect(Routes.community.collaborationInvite(coHostCommunity.slug, collaborationId));
  }

  const invitedAt = collaboration.created_at ? new Date(collaboration.created_at).getTime() : null;
  const eventCreatedAt = event.created_at ? new Date(event.created_at).getTime() : null;
  // Invited within five minutes of creating the event: treat it as a new event.
  const isNewEvent =
    invitedAt !== null && eventCreatedAt !== null && Math.abs(invitedAt - eventCreatedAt) < 5 * 60 * 1000;

  const start = event.start_time ? new Date(event.start_time) : null;

  try {
    await notifyCollaborationAccepted({
      hostCommunityId: hostCommunity.id,
      coHostCommunityId: coHostCommunity.id,
      isNewEvent,
      eventTitle: event.title,
      eventDate: start
        ? start.toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })
        : "TBD",
      eventTime: start
        ? start.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            timeZoneName: "short",
          })
        : "TBD",
      eventLink,
      emailOrigin: publicOrigin(request),
      locationAddress: event.location_address || undefined,
    });
  } catch (notifyError) {
    console.error("Failed to send collaboration notifications:", notifyError);
  }

  return redirect(eventPath);
}
