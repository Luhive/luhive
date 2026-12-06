import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "~/shared/models/database.types";

type ServiceClient = SupabaseClient<Database>;

export const MEMBERSHIP_NOT_FOUND = "Membership not found";

export async function getNotifyRegistrations(
  supabase: ServiceClient,
  communityId: string,
  userId: string,
): Promise<{ notifyRegistrations: boolean; error: Error | null }> {
  const { data, error } = await supabase
    .from("community_members")
    .select("notify_registrations")
    .eq("community_id", communityId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    return { notifyRegistrations: true, error };
  }

  return {
    notifyRegistrations: data?.notify_registrations ?? true,
    error: null,
  };
}

export async function updateNotifyRegistrations(
  supabase: ServiceClient,
  {
    communityId,
    userId,
    notifyRegistrations,
  }: {
    communityId: string;
    userId: string;
    notifyRegistrations: boolean;
  },
): Promise<{ error: Error | null }> {
  const { data, error } = await supabase
    .from("community_members")
    .update({ notify_registrations: notifyRegistrations })
    .eq("community_id", communityId)
    .eq("user_id", userId)
    .select("id");

  if (error) {
    return { error };
  }

  if (!data || data.length === 0) {
    return { error: new Error(MEMBERSHIP_NOT_FOUND) };
  }

  return { error: null };
}

/**
 * A community's creator is its owner even when no membership row exists, so
 * the preference has nowhere to be stored. This creates the owner row with
 * the chosen value; an existing row is left to `updateNotifyRegistrations`.
 */
export async function createOwnerMembershipWithPreference(
  supabase: ServiceClient,
  {
    communityId,
    userId,
    notifyRegistrations,
  }: {
    communityId: string;
    userId: string;
    notifyRegistrations: boolean;
  },
): Promise<{ error: Error | null }> {
  const { error } = await supabase.from("community_members").insert({
    community_id: communityId,
    user_id: userId,
    role: "owner",
    notify_registrations: notifyRegistrations,
  });

  return { error };
}
