import { useCallback, useRef, useState, type ReactNode } from "react";
import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import { NewsletterCard } from "~/modules/newsletter/components/newsletter-card";
import { useHasReached } from "~/modules/newsletter/hooks/use-has-reached";
import { hideCardOnDevice } from "~/modules/newsletter/model/newsletter-card-storage";
import { NEWSLETTER_LABELS } from "~/modules/newsletter/model/newsletter-labels";

type NewsletterProps = {
  language: BlogLanguage;
  /** The end of the page, which the open card must not cover, such as the main button. */
  children?: ReactNode;
};

/** The signup card of a blog page. Stands at the end of the page, where the card minimizes itself. */
export function Newsletter({ language, children }: NewsletterProps) {
  const endRef = useRef<HTMLDivElement>(null);
  const hasReachedEnd = useHasReached(endRef);
  const [isSignedUp, setIsSignedUp] = useState(false);

  const finish = useCallback(() => {
    hideCardOnDevice();
    setIsSignedUp(true);
  }, []);

  return (
    <div>
      <NewsletterCard
        language={language}
        hasReachedEnd={hasReachedEnd}
        isSignedUp={isSignedUp}
        onSignUp={finish}
      />
      <div ref={endRef}>{children}</div>
      <p role="status" className="sr-only">
        {isSignedUp && NEWSLETTER_LABELS[language].success}
      </p>
    </div>
  );
}
