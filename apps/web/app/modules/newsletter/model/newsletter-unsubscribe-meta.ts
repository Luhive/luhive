import { UNSUBSCRIBE_LABELS } from "~/modules/newsletter/model/newsletter-unsubscribe-labels";
import type { UnsubscribeLoaderData } from "~/modules/newsletter/model/subscription-state";

export function unsubscribeMeta({ data }: { data?: UnsubscribeLoaderData }) {
  const { pageTitle } = UNSUBSCRIBE_LABELS[data?.language ?? "en"];
  return [{ title: `${pageTitle} - Luhive` }, { name: "robots", content: "noindex" }];
}
