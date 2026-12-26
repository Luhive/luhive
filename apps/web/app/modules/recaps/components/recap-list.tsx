import { Link } from "react-router";
import { RecapFeedItem } from "~/modules/recaps/components/recap-feed-item";
import { RecapLanguageSwitch } from "~/modules/recaps/components/recap-language-switch";
import { RecapRow } from "~/modules/recaps/components/recap-row";
import { recapLinkClassName } from "~/modules/recaps/components/recap-link-class-name";
import { RECAP_LABELS } from "~/modules/recaps/model/recap-labels";
import type { RecapListLoaderData } from "~/modules/recaps/model/recap.types";
import { Routes } from "~/shared/lib/routing/routes";

/** A feed of recaps. Inter, because Manrope has no capital Ə. */
export function RecapList({ language, languages, recaps }: RecapListLoaderData) {
  const labels = RECAP_LABELS[language];

  return (
    <div className="space-y-16 pt-6 font-inter md:space-y-28 md:pt-14">
      <RecapRow>
        <header className="text-2xl font-medium leading-snug tracking-tight md:text-3xl md:leading-snug">
          <div className="flex items-start justify-between gap-6">
            <h1>{labels.listTitle}</h1>
            <RecapLanguageSwitch language={language} languages={languages} />
          </div>
          <p className="max-w-[600px] text-pretty text-muted-foreground">
            {labels.listDescription}
          </p>
        </header>
      </RecapRow>

      {recaps.map((recap, index) => (
        <RecapFeedItem key={recap.slug} recap={recap} isFirst={index === 0} />
      ))}

      {recaps.length === 0 && (
        <RecapRow>
          <div className="space-y-1 text-lg leading-snug">
            <h2 className="font-semibold">{labels.emptyTitle}</h2>
            <p className="text-muted-foreground">{labels.emptyText}</p>
            <Link to={Routes.hub} className={recapLinkClassName}>
              {labels.seeEvents}
            </Link>
          </div>
        </RecapRow>
      )}
    </div>
  );
}
