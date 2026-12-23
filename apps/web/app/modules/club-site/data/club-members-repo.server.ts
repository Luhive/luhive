import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "~/shared/models/database.types";

export async function countCommunityMembers(
  supabase: SupabaseClient<Database>,
  communityId: string,
): Promise<number> {
  const { count, error } = await supabase
    .from("community_members")
    .select("*", { count: "exact", head: true })
    .eq("community_id", communityId);
  if (error) throw new Error(error.message);
  return count ?? 0;
}

/** The person's role in the community, or null when they are not a member. */
export async function findCommunityRole(
  supabase: SupabaseClient<Database>,
  communityId: string,
  userId: string,
): Promise<string | null> {
  const { data, error } = await supabase
    .from("community_members")
    .select("role")
    .eq("community_id", communityId)
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? (data.role ?? "member") : null;
}

export async function findProfile(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<{ name: string | null; avatarUrl: string | null }> {
  const { data } = await supabase
    .from("profiles")
    .select("full_name, avatar_url")
    .eq("id", userId)
    .maybeSingle();
  return { name: data?.full_name ?? null, avatarUrl: data?.avatar_url ?? null };
}
