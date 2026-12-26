import { RECAP_LANGUAGES } from "~/modules/recaps/model/recap-schema";
import { listRecapAlternates, toRecapUrl } from "~/modules/recaps/model/recap-seo";
import { listRecapLanguages } from "~/modules/recaps/model/recap-views";
import type { Recap } from "~/modules/recaps/model/recap.types";
import { buildUrlElement } from "~/shared/lib/seo/sitemap-xml";

function findLastModified({ updatedOn, publishedOn }: Recap) {
  return updatedOn ?? publishedOn ?? null;
}

/** The list and every published recap, in each language they have. Empty with nothing published. */
export function buildRecapSitemapElements(recaps: Recap[]): string[] {
  const published = recaps.filter(({ status }) => status === "published");
  const listLanguages = RECAP_LANGUAGES.filter((language) =>
    published.some(({ text }) => text[language]),
  );

  return [
    ...listLanguages.map((language) => {
      const dates = published
        .filter(({ text }) => text[language])
        .flatMap((recap) => findLastModified(recap) ?? []);
      return buildUrlElement(
        toRecapUrl(language),
        dates.sort().at(-1) ?? null,
        listRecapAlternates(listLanguages),
      );
    }),
    ...published.flatMap((recap) => {
      const languages = listRecapLanguages(recap);
      return languages.map((language) =>
        buildUrlElement(
          toRecapUrl(language, recap.slug),
          findLastModified(recap),
          listRecapAlternates(languages, recap.slug),
        ),
      );
    }),
  ];
}
