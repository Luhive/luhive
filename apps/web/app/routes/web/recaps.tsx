import { useLoaderData } from "react-router";
import { RecapList } from "~/modules/recaps/components/recap-list";
import type { RecapListLoaderData } from "~/modules/recaps/model/recap.types";
import { loadRecapList } from "~/modules/recaps/server/recap-loaders.server";

export { recapListMeta as meta } from "~/modules/recaps/model/recap-meta";

export const loader = () => loadRecapList("en");

export default function RecapsPage() {
  return <RecapList {...useLoaderData<RecapListLoaderData>()} />;
}
