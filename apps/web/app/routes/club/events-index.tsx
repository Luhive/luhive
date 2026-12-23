import type { ClubBrand } from "~/modules/club-site/model/club-site.types";

export { default } from "~/routes/web/events-index";

export function meta({ matches }: { matches: ({ id: string; loaderData?: unknown } | undefined)[] }) {
  const rootData = matches.find((match) => match?.id === "root")?.loaderData as
    | { clubBrand: ClubBrand | null }
    | undefined;
  return [{ title: `Events - ${rootData?.clubBrand?.communityName ?? "Club"}` }];
}
