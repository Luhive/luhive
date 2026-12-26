import { useLoaderData, type LoaderFunctionArgs } from "react-router";
import { RecapDetail } from "~/modules/recaps/components/recap-detail";
import type { RecapDetailLoaderData } from "~/modules/recaps/model/recap.types";
import { loadRecapDetail } from "~/modules/recaps/server/recap-loaders.server";

export { recapDetailMeta as meta } from "~/modules/recaps/model/recap-meta";

export const loader = (args: LoaderFunctionArgs) => loadRecapDetail(args, "en");

export default function RecapDetailPage() {
  return <RecapDetail {...useLoaderData<RecapDetailLoaderData>()} />;
}
