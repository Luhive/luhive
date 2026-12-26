import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { RecapBody } from "~/modules/recaps/components/recap-body";
import { RecapFacts } from "~/modules/recaps/components/recap-facts";
import { RecapImage } from "~/modules/recaps/components/recap-image";
import { RecapLanguageSwitch } from "~/modules/recaps/components/recap-language-switch";
import { RecapNextStep } from "~/modules/recaps/components/recap-next-step";
import { RecapPhotos } from "~/modules/recaps/components/recap-photos";
import { RecapTakeaways } from "~/modules/recaps/components/recap-takeaways";
import { RECAP_LABELS } from "~/modules/recaps/model/recap-labels";
import type { RecapDetailLoaderData } from "~/modules/recaps/model/recap.types";
import { Badge } from "~/shared/components/ui/badge";
import { Routes } from "~/shared/lib/routing/routes";

/** Inter, because Manrope has no capital Ə. The layout loads it in weights 400 to 600. */
export function RecapDetail({ recap, nextEvent }: RecapDetailLoaderData) {
  const labels = RECAP_LABELS[recap.language];

  return (
    <article className="flex flex-col gap-8 pt-4 font-inter md:gap-10 md:pt-8">
      <header className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={Routes.recaps.list(recap.language)}
            className="-ml-1 flex h-9 items-center gap-1.5 rounded-md px-1 text-sm font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <ArrowLeft className="size-4" aria-hidden />
            {labels.allRecaps}
          </Link>
          <RecapLanguageSwitch
            language={recap.language}
            languages={recap.languages}
            slug={recap.slug}
          />
        </div>
        {recap.isDraft && <Badge variant="outline">{labels.draft}</Badge>}
        <h1 className="max-w-3xl text-balance text-3xl font-semibold leading-tight tracking-tight md:text-5xl md:leading-[1.1]">
          {recap.title}
        </h1>
      </header>

      <RecapImage
        photo={recap.cover}
        isFirst
        className="aspect-[3/2] w-full rounded-2xl object-cover md:aspect-[2/1]"
      />

      <div className="grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
        <aside className="border-b pb-8 lg:border-b-0 lg:pb-0">
          <div className="lg:sticky lg:top-24">
            <RecapFacts recap={recap} />
          </div>
        </aside>

        <div className="min-w-0 max-w-[680px] space-y-12">
          <p className="text-pretty text-xl font-medium leading-relaxed md:text-2xl md:leading-relaxed">
            {recap.summary}
          </p>
          <RecapTakeaways title={labels.takeaways} takeaways={recap.takeaways} />
          <RecapBody body={recap.body} />
          {recap.fromTheRoom && (
            <aside className="space-y-2 rounded-2xl bg-muted p-6 sm:p-8">
              <h2 className="text-sm font-semibold text-muted-foreground">{labels.fromTheRoom}</h2>
              <p className="text-pretty text-lg leading-relaxed">{recap.fromTheRoom}</p>
            </aside>
          )}
          <RecapPhotos title={labels.photos} photos={recap.photos} />
          <RecapNextStep recap={recap} nextEvent={nextEvent} />
        </div>
      </div>
    </article>
  );
}
