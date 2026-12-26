import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";

type Signup = { email: string; language: BlogLanguage; page: string };

/** One row per email. A known email keeps its row and its first consent, unless it had unsubscribed. */
export async function saveSubscriber({ email, language, page }: Signup): Promise<boolean> {
  const supabase = createServiceRoleClient();
  const consent = { language, page, consented_at: new Date().toISOString() };

  const { error: insertError } = await supabase
    .from("newsletter_subscribers")
    .upsert({ email, ...consent }, { onConflict: "email", ignoreDuplicates: true });

  const { error: returnError } = insertError
    ? { error: null }
    : await supabase
        .from("newsletter_subscribers")
        .update({ ...consent, unsubscribed_at: null })
        .eq("email", email)
        .not("unsubscribed_at", "is", null);

  const error = insertError ?? returnError;
  // Not the whole error: its details can hold the email.
  if (error) console.error("Error saving newsletter subscriber:", error.code, error.message);
  return !error;
}
