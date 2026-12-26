import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import { buildNewsletterUnsubscribeUrl } from "~/modules/newsletter/server/newsletter-unsubscribe-link.server";
import { sendNewsletterWelcomeEmail } from "~/shared/lib/email.server";
import { getEmailOrigin } from "~/shared/lib/email/unsubscribe-token.server";

type NewSubscriber = { id: string; email: string; language: BlogLanguage };

/** Never throws: the person is on the list also when this email could not go out. */
export async function sendWelcome({ id, email, language }: NewSubscriber): Promise<void> {
  try {
    const unsubscribeUrl = buildNewsletterUnsubscribeUrl(getEmailOrigin(), { id, language });
    await sendNewsletterWelcomeEmail({ to: email, language, unsubscribeUrl });
  } catch (error) {
    console.error("Newsletter welcome failed:", error);
  }
}
