import type { Community } from "~/modules/community/model/community-types";
import { summarize } from "~/shared/lib/seo/seo-tags";

type MetaMatch = { id: string; loaderData?: unknown; data?: unknown };

/** The community from the layout's loader, for the `meta` of a page below it. */
export function findCommunityInMatches(matches: (MetaMatch | undefined)[]) {
  const layout = matches.find((match) => match?.id === "routes/web/community-layout");
  const layoutData = (layout?.loaderData ?? layout?.data) as
    | { community?: Community | null }
    | undefined;
  return layoutData?.community ?? null;
}

/** For the pages below a community that have no tags of their own. */
export function meta({ data }: { data?: { community?: Community | null } }) {
  const community = data?.community;
  if (!community) {
    return [
      { title: "Community Page - Luhive" },
      { name: "description", content: "Build Communities that Matter" },
    ];
  }
  const description = summarize(community.description || community.tagline || "");
  return [
    { title: `${community.name} - Luhive` },
    { name: "description", content: description || `${community.name} is a community on Luhive.` },
  ];
}
