import type { SupabaseClient } from "@supabase/supabase-js";
import type { LoaderFunctionArgs } from "react-router";
import { z } from "zod";
import type { Database } from "~/shared/models/database.types";
import { requestSupabaseContext } from "~/shared/lib/supabase/request-supabase-context.server";

const communityIdSchema = z.uuid();

/** The signed-in user's membership, or null when they are not a member of the community. */
export async function findOwnMembership(
  context: LoaderFunctionArgs["context"],
  serviceClient: SupabaseClient<Database>,
  communityId: unknown,
) {
  const { data: id } = communityIdSchema.safeParse(communityId);
  const user = await context.get(requestSupabaseContext).findAuthUser();
  if (!user || !id) return null;

  const { data, error } = await serviceClient
    .from("community_members")
    .select("role, communities!inner(created_by)")
    .eq("community_id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;

  return {
    communityId: id,
    userId: user.id,
    /** Owners and admins wrote the questions, so they are not asked. */
    isManager:
      data.role === "owner" || data.role === "admin" || data.communities.created_by === user.id,
  };
}
