import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "~/shared/models/database.types";

/**
 * Phone numbers are private, so they live outside `profiles`, which everyone can read.
 * Never put them back in `profiles.metadata`.
 */
type ContactsDatabase = {
  public: {
    Tables: {
      profile_contacts: {
        Row: { user_id: string; phone: string; updated_at: string };
        Insert: { user_id: string; phone: string; updated_at?: string };
        Update: { user_id?: string; phone?: string; updated_at?: string };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};

// The generated types gain this table once migration 0025 is in production.
function contacts(client: SupabaseClient<Database>) {
  return (client as unknown as SupabaseClient<ContactsDatabase>).from("profile_contacts");
}

/** Row level security returns only the signed-in user's own number. Prefill only, so errors read as "none saved". */
export async function findSavedPhone(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<string | null> {
  const { data, error } = await contacts(supabase)
    .select("phone")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) console.error("Failed to read saved phone:", error);
  return data?.phone ?? null;
}

/** Needs the service role client: users cannot write this table directly. */
export async function savePhone(
  serviceClient: SupabaseClient<Database>,
  userId: string,
  phone: string,
) {
  const { error } = await contacts(serviceClient).upsert({
    user_id: userId,
    phone,
    updated_at: new Date().toISOString(),
  });
  if (error) console.error("Failed to save phone:", error);
}
