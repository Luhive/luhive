import type { LoaderFunctionArgs } from "react-router";
import { z } from "zod";
import { requestSupabaseContext } from "~/shared/lib/supabase/request-supabase-context.server";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";

const communityIdSchema = z.uuid();

/**
 * The signed-in user and the community, when that user is its owner or an admin.
 * Otherwise null. Moderators are not included.
 */
export async function findManagedCommunity(
  context: LoaderFunctionArgs["context"],
  communityId: unknown,
) {
  const { data: id } = communityIdSchema.safeParse(communityId);
  const user = await context.get(requestSupabaseContext).findAuthUser();
  if (!user || !id) return null;

  const serviceClient = createServiceRoleClient();
  const [communityResult, membershipResult] = await Promise.all([
    serviceClient.from("communities").select("id, name, slug, created_by").eq("id", id).maybeSingle(),
    serviceClient
      .from("community_members")
      .select("role")
      .eq("community_id", id)
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  const community = communityResult.data;
  const role = membershipResult.data?.role;
  if (!community) return null;
  if (community.created_by !== user.id && role !== "owner" && role !== "admin") return null;
  return { user, community };
}
