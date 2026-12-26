import { useActionData, useLoaderData, type LoaderFunctionArgs } from "react-router";
import { NewsletterUnsubscribePage } from "~/modules/newsletter/components/newsletter-unsubscribe-page";
import type { UnsubscribeLoaderData } from "~/modules/newsletter/model/subscription-state";
import {
  loadUnsubscribe,
  type action,
} from "~/modules/newsletter/server/newsletter-unsubscribe.server";

export { unsubscribeMeta as meta } from "~/modules/newsletter/model/newsletter-unsubscribe-meta";
export { action } from "~/modules/newsletter/server/newsletter-unsubscribe.server";

export const loader = (args: LoaderFunctionArgs) => loadUnsubscribe(args, "en");

export default function NewsletterUnsubscribeRoute() {
  const { language, state } = useLoaderData<UnsubscribeLoaderData>();
  const changed = useActionData<typeof action>();
  return <NewsletterUnsubscribePage language={language} state={changed ?? state} />;
}
