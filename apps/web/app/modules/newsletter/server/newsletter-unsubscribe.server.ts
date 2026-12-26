import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import { resubscribe, unsubscribe } from "~/modules/newsletter/data/newsletter-repo.server";
import type {
  SubscriptionState,
  UnsubscribeLoaderData,
} from "~/modules/newsletter/model/subscription-state";
import { readSubscriberId } from "~/modules/newsletter/server/newsletter-unsubscribe-link.server";

const INVALID_LINK: SubscriptionState = { status: "invalid", hasFailed: false };

export function loadUnsubscribe(
  { request }: LoaderFunctionArgs,
  language: BlogLanguage,
): UnsubscribeLoaderData {
  const isValid = readSubscriberId(request) !== null;
  return { language, state: isValid ? { status: "ready", hasFailed: false } : INVALID_LINK };
}

/** Also answers the one-click unsubscribe of mail programs, which post to the link without an intent. */
export async function action({ request }: ActionFunctionArgs): Promise<SubscriptionState> {
  const id = readSubscriberId(request);
  if (!id) return INVALID_LINK;

  const formData = await request.formData();
  if (formData.get("intent") === "subscribe") {
    const isSaved = await resubscribe(id);
    return { status: isSaved ? "subscribed" : "unsubscribed", hasFailed: !isSaved };
  }
  const isSaved = await unsubscribe(id);
  return { status: isSaved ? "unsubscribed" : "ready", hasFailed: !isSaved };
}
