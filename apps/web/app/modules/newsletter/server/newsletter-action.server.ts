import type { ActionFunctionArgs } from "react-router";
import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import { normalizeEmail } from "~/modules/mobile-app/data/mobile-app-waitlist-repo.server";
import { isValidWaitlistEmail } from "~/modules/mobile-app/model/mobile-app-waitlist";
import { saveSubscriber } from "~/modules/newsletter/data/newsletter-repo.server";
import type { NewsletterResult } from "~/modules/newsletter/model/newsletter-result";
import { isNewsletterOpen } from "~/modules/newsletter/server/newsletter-switch.server";
import { sendWelcome } from "~/modules/newsletter/server/newsletter-welcome.server";

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function signUpForNewsletter(
  { request }: ActionFunctionArgs,
  language: BlogLanguage,
): Promise<NewsletterResult> {
  if (!isNewsletterOpen()) throw new Response("Not found", { status: 404 });

  const formData = await request.formData();
  // Honeypot: bots fill every field. Pretend it worked and store nothing.
  if (readString(formData, "company")) return { ok: true };

  const email = normalizeEmail(readString(formData, "email"));
  if (!isValidWaitlistEmail(email)) return { ok: false, reason: "invalidEmail" };

  const page = new URL(request.url).pathname.slice(0, 300);
  const result = await saveSubscriber({ email, language, page });
  if (!result.isSaved) return { ok: false, reason: "serverError" };

  // Not awaited: a slower answer would tell that this email was not on the list yet.
  if (result.joinedId) void sendWelcome({ id: result.joinedId, email, language });
  return { ok: true };
}
