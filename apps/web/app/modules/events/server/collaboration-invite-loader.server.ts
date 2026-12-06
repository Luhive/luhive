import { redirect } from "react-router";
import type { LoaderFunctionArgs } from "react-router";
import { createClient } from "~/shared/lib/supabase/server";
import { loadCollaborationInvite } from "~/modules/events/server/collaboration-invite.server";
import type { CollaborationInviteLoaderData } from "~/modules/events/model/collaboration-invite.types";

export async function loader({
  request,
  params,
}: LoaderFunctionArgs): Promise<CollaborationInviteLoaderData> {
  const { supabase, headers } = createClient(request);
  const collaborationId = (params as { collaborationId?: string }).collaborationId;
  const slug = (params as { slug?: string }).slug;

  if (!collaborationId) {
    throw new Response("Collaboration ID required", { status: 400 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const returnUrl = new URL(request.url).pathname + new URL(request.url).search;
    headers.append(
      "Set-Cookie",
      `pending_return_to=${encodeURIComponent(returnUrl)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=600`,
    );
    throw redirect("/login", { headers });
  }

  const result = await loadCollaborationInvite(user.id, collaborationId, slug);
  if (!result.ok) {
    throw new Response(result.error, { status: result.status });
  }
  const { collaboration, event, coHostCommunity, hostCommunity } = result.invite;

  // Only what the page shows. The meeting link stays on the server: the
  // person answering is not registered for the event.
  return {
    collaboration,
    event: { ...event, online_meeting_link: null },
    coHostCommunity: {
      id: coHostCommunity.id,
      name: coHostCommunity.name,
      slug: coHostCommunity.slug,
      logo_url: coHostCommunity.logo_url,
    },
    hostCommunity: {
      id: hostCommunity.id,
      name: hostCommunity.name,
      slug: hostCommunity.slug,
      logo_url: hostCommunity.logo_url,
    },
    status: collaboration.status,
  };
}
