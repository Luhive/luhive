import type { LoaderFunctionArgs } from "react-router";
import { loadRecapDetail } from "~/modules/recaps/server/recap-loaders.server";

export { default, meta } from "~/routes/web/recap-detail";

export const handle = { language: "az" };

export const loader = (args: LoaderFunctionArgs) => loadRecapDetail(args, "az");
