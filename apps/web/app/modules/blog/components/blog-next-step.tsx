import { Suspense } from "react";
import { Await, Link } from "react-router";
import { BLOG_LABELS } from "~/modules/blog/model/blog-labels";
import type {
  BlogArticle,
  BlogDetailLoaderData,
  BlogNextEvent,
} from "~/modules/blog/model/blog.types";
import { Button } from "~/shared/components/ui/button";
import { Routes } from "~/shared/lib/routing/routes";

function getStep({ language, community }: BlogArticle, event: BlogNextEvent | null) {
  const labels = BLOG_LABELS[language];
  if (!community) return { text: null, button: labels.seeEvents, path: Routes.hub };
  if (!event) {
    return {
      text: labels.joinText(community.name),
      button: labels.join,
      path: Routes.community.detail(community.slug),
    };
  }
  return {
    text: labels.nextEventText(event.title),
    button: labels.nextEvent,
    path: Routes.community.event(community.slug, event.slug),
  };
}

type BlogNextStepProps = {
  post: BlogArticle;
  nextEvent: BlogDetailLoaderData["nextEvent"];
};

/**
 * One button: the community's next event, or the community when nothing is planned. A post without
 * a community leads to all events.
 */
export function BlogNextStep({ post, nextEvent }: BlogNextStepProps) {
  const renderStep = (event: BlogNextEvent | null) => {
    const { text, button, path } = getStep(post, event);
    return (
      <section className="max-w-[600px] space-y-5 border-t pt-10">
        <div className="text-xl font-medium leading-snug tracking-tight md:text-2xl md:leading-snug">
          <h2>{BLOG_LABELS[post.language].nextTimeTitle}</h2>
          {text && <p className="text-pretty text-muted-foreground">{text}</p>}
        </div>
        <Button
          asChild
          size="lg"
          className="rounded-full bg-foreground text-background hover:bg-foreground/85 active:scale-[0.97]"
        >
          <Link to={path}>{button}</Link>
        </Button>
      </section>
    );
  };

  return (
    <Suspense fallback={renderStep(null)}>
      <Await resolve={nextEvent} errorElement={renderStep(null)}>
        {renderStep}
      </Await>
    </Suspense>
  );
}
