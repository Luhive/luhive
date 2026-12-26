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
    <section className="max-w-[600px] space-y-5 border-t pt-10">
      <div className="text-xl font-medium leading-snug tracking-tight md:text-2xl md:leading-snug">
        <h2>{labels.nextTimeTitle}</h2>
        <p className="text-pretty text-muted-foreground">
          {event ? labels.nextEventText(event.title) : labels.joinText(recap.communityName)}
        </p>
      </div>
      <Button
        asChild
        size="lg"
        className="rounded-full bg-foreground text-background hover:bg-foreground/85 active:scale-[0.97]"
      >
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
