import { loadRecapList } from "~/modules/recaps/server/recap-loaders.server";

export { default, meta } from "~/routes/web/recaps";

export const handle = { language: "az" };

export const loader = () => loadRecapList("az");
