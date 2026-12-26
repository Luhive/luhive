import { useCallback, useRef, useState, type ReactNode } from "react";
import { useActionData } from "react-router";
import { BlogRow } from "~/modules/blog/components/blog-row";
import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import { NewsletterCard } from "~/modules/newsletter/components/newsletter-card";
import { NewsletterForm } from "~/modules/newsletter/components/newsletter-form";
import { useHasReached } from "~/modules/newsletter/hooks/use-has-reached";
import { hideCardOnDevice } from "~/modules/newsletter/model/newsletter-card-storage";
import { NEWSLETTER_LABELS } from "~/modules/newsletter/model/newsletter-labels";
import type { NewsletterResult } from "~/modules/newsletter/model/newsletter-result";

type NewsletterProps = {
  language: BlogLanguage;
  /** What stands above the form and the floating card must not cover, such as the main button. */
  children?: ReactNode;
};

/** The end of a blog page: the signup form, and the same form in a card that floats until here. */
export function Newsletter({ language, children }: NewsletterProps) {
  const labels = NEWSLETTER_LABELS[language];
  const endRef = useRef<HTMLDivElement>(null);
  const hasReachedEnd = useHasReached(endRef);
  const [isSignedUp, setIsSignedUp] = useState(useActionData<NewsletterResult>()?.ok ?? false);

  const finish = useCallback(() => {
    hideCardOnDevice();
    setIsSignedUp(true);
  }, []);

  return (
    <div>
      <NewsletterCard
        language={language}
        isAway={hasReachedEnd}
        isSignedUp={isSignedUp}
        onSignUp={finish}
      />
      <div ref={endRef} className="space-y-14 md:space-y-20">
        {children}
        <BlogRow>
          <section className="max-w-[440px] space-y-4">
            <h2 className="text-balance text-xl font-medium leading-snug tracking-tight md:text-2xl md:leading-snug">
              {isSignedUp ? labels.success : labels.headline}
            </h2>
            {!isSignedUp && <NewsletterForm language={language} onSignUp={finish} />}
          </section>
        </BlogRow>
      </div>
      <p role="status" className="sr-only">
        {isSignedUp && labels.success}
      </p>
    </div>
  );
}
