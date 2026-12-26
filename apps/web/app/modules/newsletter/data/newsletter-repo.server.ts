import type { PostgrestError } from "@supabase/supabase-js";
import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";

type Signup = { email: string; language: BlogLanguage; page: string };

/** `joinedId` is the row of somebody who was not on the list before. Null when they already were. */
type SaveResult = { isSaved: true; joinedId: string | null } | { isSaved: false };

/** One row per email. A known email keeps its row and its first consent, unless it had unsubscribed. */
export async function saveSubscriber({ email, language, page }: Signup): Promise<SaveResult> {
  const supabase = createServiceRoleClient();
  const consent = { language, page, consented_at: new Date().toISOString() };

  const { data: created, error: createError } = await supabase
    .from("newsletter_subscribers")
    .upsert({ email, ...consent }, { onConflict: "email", ignoreDuplicates: true })
    .select("id");
  if (createError) {
    logError(createError);
    return { isSaved: false };
  }

  const { data: returned, error: returnError } = await supabase
    .from("newsletter_subscribers")
    .update({ ...consent, unsubscribed_at: null })
    .eq("email", email)
    .not("unsubscribed_at", "is", null)
    .select("id");
  if (returnError) {
    logError(returnError);
    return { isSaved: false };
  }

  return { isSaved: true, joinedId: [...created, ...returned][0]?.id ?? null };
}

/** Keeps the first date when somebody unsubscribes twice. */
export async function unsubscribe(id: string): Promise<boolean> {
  const { error } = await createServiceRoleClient()
    .from("newsletter_subscribers")
    .update({ unsubscribed_at: new Date().toISOString() })
    .eq("id", id)
    .is("unsubscribed_at", null);
  if (error) logError(error);
  return !error;
}

/** False also when the row is gone, because then nobody is on the list. */
export async function resubscribe(id: string): Promise<boolean> {
  const { data, error } = await createServiceRoleClient()
    .from("newsletter_subscribers")
    .update({ unsubscribed_at: null, consented_at: new Date().toISOString() })
    .eq("id", id)
    .select("id");
  if (error) logError(error);
  return !error && data.length > 0;
}

/** Not the whole error: its details can hold the email. */
function logError({ code, message }: PostgrestError) {
  console.error("Error saving newsletter subscriber:", code, message);
}
