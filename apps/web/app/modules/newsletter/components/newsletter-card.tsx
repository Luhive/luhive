import { useEffect, useState } from "react";
import { ChevronUp, X } from "lucide-react";
import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import { NewsletterEnvelope } from "~/modules/newsletter/components/newsletter-envelope";
import { NewsletterForm } from "~/modules/newsletter/components/newsletter-form";
import { useHasScrolled } from "~/modules/newsletter/hooks/use-has-scrolled";
import {
  hideCardOnDevice,
  isCardHiddenOnDevice,
} from "~/modules/newsletter/model/newsletter-card-storage";
import { NEWSLETTER_LABELS } from "~/modules/newsletter/model/newsletter-labels";
import { Button } from "~/shared/components/ui/button";
import { cn } from "~/shared/lib/utils/cn";

const SCROLL_BEFORE_CARD = 400;
const SUCCESS_MS = 6000;

type NewsletterCardProps = {
  language: BlogLanguage;
  /** Away while something it must not cover is on the screen. */
  isAway: boolean;
  isSignedUp: boolean;
  onSignUp: () => void;
};

/** Floats over the page. On phones it is one line that opens into the form. */
export function NewsletterCard({ language, isAway, isSignedUp, onSignUp }: NewsletterCardProps) {
  const labels = NEWSLETTER_LABELS[language];
  const hasScrolled = useHasScrolled(SCROLL_BEFORE_CARD);
  // Closed until the browser says otherwise: the server cannot know.
  const [isClosed, setIsClosed] = useState(true);
  const [isOpenOnPhone, setIsOpenOnPhone] = useState(false);
  const isVisible = hasScrolled && !isAway && !isClosed;

  const close = () => {
    hideCardOnDevice();
    setIsClosed(true);
  };

  useEffect(() => setIsClosed(isCardHiddenOnDevice()), []);

  // From anywhere on the page: tabbing to the close button can take many steps.
  useEffect(() => {
    if (!isVisible) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) close();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isVisible]);

  useEffect(() => {
    if (!isSignedUp) return;
    const timer = setTimeout(() => setIsClosed(true), SUCCESS_MS);
    return () => clearTimeout(timer);
  }, [isSignedUp]);

  return (
    <aside
      aria-label={labels.headline}
      inert={!isVisible}
      className={cn(
        "fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-[440px] rounded-[22px] border bg-background p-3 shadow-[0_12px_32px_rgba(0,0,0,0.12),0_2px_6px_rgba(0,0,0,0.05)] md:bottom-6 md:p-4",
        "transition-[opacity,transform,visibility] duration-300 ease-out-strong motion-reduce:transition-none",
        !isVisible && "invisible translate-y-6 opacity-0 duration-150",
      )}
    >
      <div className="flex items-center gap-3 text-[15px] font-semibold leading-snug">
        <NewsletterEnvelope className="w-9 md:w-10" />
        {isSignedUp ? (
          <p className="min-w-0 flex-1">{labels.success}</p>
        ) : (
          <>
            <p className="min-w-0 flex-1 text-balance max-md:hidden">{labels.headline}</p>
            <button
              type="button"
              aria-expanded={isOpenOnPhone}
              onClick={() => setIsOpenOnPhone(!isOpenOnPhone)}
              className="flex min-w-0 flex-1 items-center gap-2 rounded-md text-left text-sm font-semibold leading-snug outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 md:hidden"
            >
              <span className="flex-1">{labels.headline}</span>
              <ChevronUp
                aria-hidden
                className={cn("size-4 shrink-0 text-muted-foreground", isOpenOnPhone && "rotate-180")}
              />
            </button>
          </>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          aria-label={labels.close}
          onClick={close}
          className="-mr-1 rounded-full text-muted-foreground"
        >
          <X aria-hidden />
        </Button>
      </div>
      {!isSignedUp && (
        <div className={cn("mt-3", !isOpenOnPhone && "max-md:hidden")}>
          <NewsletterForm language={language} onSignUp={onSignUp} />
        </div>
      )}
    </aside>
  );
}
