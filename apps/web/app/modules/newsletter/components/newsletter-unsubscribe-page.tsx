import { Form, Link, useNavigation } from "react-router";
import { blogLinkClassName } from "~/modules/blog/components/blog-link-class-name";
import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import { NewsletterEnvelope } from "~/modules/newsletter/components/newsletter-envelope";
import { UNSUBSCRIBE_LABELS } from "~/modules/newsletter/model/newsletter-unsubscribe-labels";
import type { SubscriptionState } from "~/modules/newsletter/model/subscription-state";
import { Button } from "~/shared/components/ui/button";
import { Routes } from "~/shared/lib/routing/routes";

const CONTACT_EMAIL = "team@luhive.com";

type NewsletterUnsubscribePageProps = { language: BlogLanguage; state: SubscriptionState };

/** Inter, because Manrope has no capital Ə. */
export function NewsletterUnsubscribePage({ language, state }: NewsletterUnsubscribePageProps) {
  const labels = UNSUBSCRIBE_LABELS[language];
  const { status, hasFailed } = state;
  const { title, detail } = labels.text[status];
  const isPending = useNavigation().state === "submitting";

  return (
    <main className="flex min-h-svh items-center justify-center px-5 py-16 font-inter">
      <div className="w-full max-w-[440px] space-y-6">
        <NewsletterEnvelope className="w-12" />
        <div
          role="status"
          className="text-2xl font-medium leading-snug tracking-tight md:text-3xl md:leading-snug"
        >
          <h1 className="text-balance">{title}</h1>
          <p className="text-pretty text-muted-foreground">
            {detail}
            {status === "invalid" && (
              <>
                {" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className={blogLinkClassName}>
                  {CONTACT_EMAIL}
                </a>
              </>
            )}
          </p>
        </div>
        <Form method="post" className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
          {status === "ready" && (
            <Button
              type="submit"
              size="lg"
              disabled={isPending}
              className="rounded-full bg-foreground text-background hover:bg-foreground/85 active:scale-[0.97]"
            >
              {labels.unsubscribe}
            </Button>
          )}
          {status === "unsubscribed" && (
            <Button
              type="submit"
              name="intent"
              value="subscribe"
              variant="outline"
              size="lg"
              disabled={isPending}
              className="rounded-full active:scale-[0.97]"
            >
              {labels.subscribe}
            </Button>
          )}
          <Link to={Routes.blog.list(language)} className={blogLinkClassName}>
            {labels.blog}
          </Link>
          <p aria-live="polite" className="w-full text-destructive empty:hidden">
            {hasFailed && !isPending && labels.failed}
          </p>
        </Form>
      </div>
    </main>
  );
}
