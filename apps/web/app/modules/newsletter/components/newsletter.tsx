import { useCallback, useRef, useState } from "react";
import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import { NewsletterCard } from "~/modules/newsletter/components/newsletter-card";
import { useHasReached } from "~/modules/newsletter/hooks/use-has-reached";
import { hideCardOnDevice } from "~/modules/newsletter/model/newsletter-card-storage";
import { NEWSLETTER_LABELS } from "~/modules/newsletter/model/newsletter-labels";

/** The signup card of the feed. Stands at the end of the page, where the card minimizes itself. */
export function Newsletter({ language }: { language: BlogLanguage }) {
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
      <div ref={endRef} />
      <p role="status" className="sr-only">
        {isSignedUp && NEWSLETTER_LABELS[language].success}
      </p>
    </div>
  );
}
