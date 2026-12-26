import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { RecapBody } from "~/modules/recaps/components/recap-body";
import { RecapDate } from "~/modules/recaps/components/recap-date";
import { RecapGallery } from "~/modules/recaps/components/recap-gallery";
import { RecapLanguageSwitch } from "~/modules/recaps/components/recap-language-switch";
import { recapLinkClassName } from "~/modules/recaps/components/recap-link-class-name";
import { RecapNextStep } from "~/modules/recaps/components/recap-next-step";
import { RecapRow, RecapSection } from "~/modules/recaps/components/recap-row";
import { RecapSpeakers } from "~/modules/recaps/components/recap-speakers";
import { RecapTakeaways } from "~/modules/recaps/components/recap-takeaways";
import { RECAP_LABELS } from "~/modules/recaps/model/recap-labels";
import type { RecapDetailLoaderData } from "~/modules/recaps/model/recap.types";
import { Routes } from "~/shared/lib/routing/routes";
import { cn } from "~/shared/lib/utils/cn";

/** A post of the feed, opened. Inter, because Manrope has no capital Ə. */
export function RecapDetail({ recap, nextEvent }: RecapDetailLoaderData) {
  const labels = RECAP_LABELS[recap.language];

  return (
    <article className="space-y-10 pt-4 font-inter md:space-y-14 md:pt-8">
      <div className="flex items-start justify-between gap-6">
        <Link
          to={Routes.recaps.list(recap.language)}
          viewTransition
          className="-ml-1 flex h-9 items-center gap-1.5 rounded-md px-1 text-sm text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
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

      <RecapRow
        margin={
          <div className="flex items-baseline gap-2 md:flex-col">
            <RecapDate date={recap.eventDate} language={recap.language} />
            {recap.isDraft && <p className="text-sm text-primary">{labels.draft}</p>}
          </div>
        }
      >
        <header className="max-w-[640px] text-3xl leading-tight tracking-tight md:text-[40px] md:leading-[1.15]">
          <h1 className="text-balance font-semibold">{recap.title}</h1>
          <p className="mt-3 text-base leading-snug tracking-normal text-muted-foreground">
            <Link
              to={Routes.community.detail(recap.communitySlug)}
              className={recapLinkClassName}
            >
              {recap.communityName}
            </Link>
            {" · "}
            {recap.place}
          </p>
        </header>
      </RecapRow>

      <RecapRow>
        <RecapGallery photos={[recap.cover, ...recap.photos]} language={recap.language} />
      </RecapRow>

      <RecapRow>
        <p className="max-w-[600px] text-pretty text-xl font-medium leading-relaxed">
          {recap.summary}
        </p>
      </RecapRow>

      {recap.speakers.length > 0 && (
        <RecapSection title={labels.speakers(recap.speakers.length)}>
          <RecapSpeakers speakers={recap.speakers} />
        </RecapSection>
      )}
      {recap.takeaways.length > 0 && (
        <RecapSection title={labels.takeaways}>
          <RecapTakeaways takeaways={recap.takeaways} />
        </RecapSection>
      )}
      {recap.body && (
        <RecapRow>
          <RecapBody body={recap.body} />
        </RecapRow>
      )}
      {recap.fromTheRoom && (
        <RecapSection title={labels.fromTheRoom}>
          <p className="text-pretty text-2xl font-medium leading-snug tracking-tight md:-mt-1">
            {recap.fromTheRoom}
          </p>
        </RecapSection>
      )}
      <RecapSection title={labels.author}>
        <p className="text-[17px] leading-7">{recap.author}</p>
        {recap.eventSlug && (
          <Link
            to={Routes.community.event(recap.communitySlug, recap.eventSlug)}
            className={cn(recapLinkClassName, "text-[17px] leading-7")}
          >
            {labels.eventPage}
          </Link>
        )}
      </RecapSection>

      <RecapRow>
        <RecapNextStep recap={recap} nextEvent={nextEvent} />
      </RecapRow>
    </article>
  );
}
