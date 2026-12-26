import { useCallback, useEffect, useRef, useState } from "react";
import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import { NewsletterCard } from "~/modules/newsletter/components/newsletter-card";
import { useHasReached } from "~/modules/newsletter/hooks/use-has-reached";
import { minimizeCardOnDevice } from "~/modules/newsletter/model/newsletter-card-storage";
import { NEWSLETTER_LABELS } from "~/modules/newsletter/model/newsletter-labels";

const SUCCESS_MS = 6000;

/** The signup card of the feed. Stands at the end of the page, where the card minimizes itself. */
export function Newsletter({ language }: { language: BlogLanguage }) {
  const endRef = useRef<HTMLDivElement>(null);
  const hasReachedEnd = useHasReached(endRef);
  const [isSignedUp, setIsSignedUp] = useState(false);

  const showSuccess = useCallback(() => {
    // On the next visit it starts small: they are on the list already.
    minimizeCardOnDevice();
    setIsSignedUp(true);
  }, []);
  const showForm = useCallback(() => setIsSignedUp(false), []);

  // The form comes back empty, for another address.
  useEffect(() => {
    if (!isSignedUp) return;
    const timer = setTimeout(showForm, SUCCESS_MS);
    return () => clearTimeout(timer);
  }, [isSignedUp, showForm]);

  return (
    <div>
      <NewsletterCard
        language={language}
        hasReachedEnd={hasReachedEnd}
        isSignedUp={isSignedUp}
        onSignUp={showSuccess}
        onSuccessClose={showForm}
      />
      <div ref={endRef} />
      <p role="status" className="sr-only">
        {isSignedUp && NEWSLETTER_LABELS[language].success}
      </p>
    </div>
  );
}
