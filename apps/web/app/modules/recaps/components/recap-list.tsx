import { Link } from "react-router";
import { RecapCard } from "~/modules/recaps/components/recap-card";
import { RecapLanguageSwitch } from "~/modules/recaps/components/recap-language-switch";
import { RECAP_LABELS } from "~/modules/recaps/model/recap-labels";
import type { RecapListLoaderData } from "~/modules/recaps/model/recap.types";
import { Button } from "~/shared/components/ui/button";
import { Routes } from "~/shared/lib/routing/routes";

export function RecapList({ language, languages, recaps }: RecapListLoaderData) {
  const labels = RECAP_LABELS[language];
  const [newest, ...others] = recaps;

  return (
    <div className="flex flex-col gap-10 pt-6 font-inter md:gap-14 md:pt-12">
      <header className="flex flex-col items-start gap-5 sm:flex-row sm:justify-between sm:gap-8">
        <div className="max-w-xl space-y-3">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
            {labels.listTitle}
          </h1>
          <p className="text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            {labels.listDescription}
          </p>
        </div>
        <RecapLanguageSwitch language={language} languages={languages} />
      </header>

      {newest ? (
        <div className="flex flex-col gap-12 md:gap-16">
          <RecapCard recap={newest} isFeatured />
          {others.length > 0 && (
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2">
              {others.map((recap) => (
                <RecapCard key={recap.slug} recap={recap} />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-muted px-6 py-14 text-center">
          <h2 className="text-xl font-semibold">{labels.emptyTitle}</h2>
          <p className="max-w-sm text-pretty text-muted-foreground">{labels.emptyText}</p>
          <Button asChild variant="outline">
            <Link to={Routes.hub}>{labels.seeEvents}</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
