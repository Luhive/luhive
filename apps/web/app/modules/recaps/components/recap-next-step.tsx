import { Suspense } from "react";
import { Await, Link } from "react-router";
import { RECAP_LABELS } from "~/modules/recaps/model/recap-labels";
import type {
  RecapArticle,
  RecapDetailLoaderData,
  RecapNextEvent,
} from "~/modules/recaps/model/recap.types";
import { Button } from "~/shared/components/ui/button";
import { Routes } from "~/shared/lib/routing/routes";

type RecapNextStepProps = {
  recap: RecapArticle;
  nextEvent: RecapDetailLoaderData["nextEvent"];
};

/** One button: the community's next event, or the community itself when nothing is planned. */
export function RecapNextStep({ recap, nextEvent }: RecapNextStepProps) {
  const labels = RECAP_LABELS[recap.language];

  const renderStep = (event: RecapNextEvent | null) => (
    <section className="flex flex-col items-start gap-5 rounded-2xl bg-primary-soft p-6 sm:p-8">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold leading-tight">{labels.nextTimeTitle}</h2>
        <p className="text-pretty text-base leading-relaxed">
          {event ? labels.nextEventText(event.title) : labels.joinText(recap.communityName)}
        </p>
      </div>
      <Button asChild size="lg" className="bg-foreground text-background hover:bg-foreground/90">
        <Link
          to={
            event
              ? Routes.community.event(recap.communitySlug, event.slug)
              : Routes.community.detail(recap.communitySlug)
          }
        >
          {event ? labels.nextEvent : labels.join}
        </Link>
      </Button>
    </section>
  );

  return (
    <Suspense fallback={renderStep(null)}>
      <Await resolve={nextEvent} errorElement={renderStep(null)}>
        {renderStep}
      </Await>
    </Suspense>
  );
}
