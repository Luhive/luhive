import type { BlogLanguage } from "~/modules/blog/model/blog.types";

/** `ready` asks first, because mail programs open links on their own to check them. */
export type SubscriptionStatus = "ready" | "unsubscribed" | "subscribed" | "invalid";

export type SubscriptionState = {
  status: SubscriptionStatus;
  /** The last change was not saved, so `status` is what it was before. */
  hasFailed: boolean;
};

export type UnsubscribeLoaderData = { language: BlogLanguage; state: SubscriptionState };
