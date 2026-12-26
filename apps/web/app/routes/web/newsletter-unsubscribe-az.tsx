import type { LoaderFunctionArgs } from "react-router";
import { loadUnsubscribe } from "~/modules/newsletter/server/newsletter-unsubscribe.server";

export { action, default, meta } from "~/routes/web/newsletter-unsubscribe";

export const handle = { language: "az" };

export const loader = (args: LoaderFunctionArgs) => loadUnsubscribe(args, "az");
