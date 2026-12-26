import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import {
  signUnsubscribe,
  verifyUnsubscribeSig,
} from "~/shared/lib/email/unsubscribe-token.server";
import { Routes } from "~/shared/lib/routing/routes";

const NEWSLETTER_LIST = "newsletter";

/** Goes into every newsletter email, and into its headers with `buildUnsubscribeListHeaders`. */
export function buildNewsletterUnsubscribeUrl(
  origin: string,
  subscriber: { id: string; language: BlogLanguage },
): string {
  const url = new URL(Routes.blog.unsubscribe(subscriber.language), origin);
  url.searchParams.set("id", subscriber.id);
  url.searchParams.set("sig", signUnsubscribe(NEWSLETTER_LIST, subscriber.id));
  return url.href;
}

/** The subscriber a link was made for. Null when it was changed or is incomplete. */
export function readSubscriberId(request: Request): string | null {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") ?? "";
  const sig = searchParams.get("sig") ?? "";
  return verifyUnsubscribeSig(NEWSLETTER_LIST, id, sig) ? id : null;
}
