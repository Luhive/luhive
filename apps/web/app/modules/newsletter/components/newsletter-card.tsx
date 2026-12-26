import { useEffect, useRef, useState } from "react";
import { ChevronUp, Minus, X } from "lucide-react";
import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import { NewsletterEnvelope } from "~/modules/newsletter/components/newsletter-envelope";
import { NewsletterForm } from "~/modules/newsletter/components/newsletter-form";
import { useHasScrolled } from "~/modules/newsletter/hooks/use-has-scrolled";
import {
  isCardHiddenOnDevice,
  isCardMinimizedOnDevice,
  minimizeCardOnDevice,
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

type CardView = "hidden" | "minimized" | "open";

const readFirstView = (): CardView => {
  if (isCardHiddenOnDevice()) return "hidden";
  return isCardMinimizedOnDevice() ? "minimized" : "open";
};

/**
 * Floats over the page. On phones it is one line that opens into the form. It cannot be sent away,
 * only made small: a round button in the corner. It goes after a signup.
 */
export function NewsletterCard({ language, isAway, isSignedUp, onSignUp }: NewsletterCardProps) {
  const labels = NEWSLETTER_LABELS[language];
  const hasScrolled = useHasScrolled(SCROLL_BEFORE_CARD);
  // Hidden until the browser says otherwise: the server cannot know.
  const [view, setView] = useState<CardView>("hidden");
  const [isOpenOnPhone, setIsOpenOnPhone] = useState(false);
  const canShow = hasScrolled && !isAway;
  const isVisible = canShow && view === "open";
  const isButtonVisible = canShow && view === "minimized" && !isSignedUp;

  const cardRef = useRef<HTMLElement>(null);
  const minimizeRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const shouldMoveFocus = useRef(false);

  const minimize = () => {
    shouldMoveFocus.current = cardRef.current?.contains(document.activeElement) ?? false;
    minimizeCardOnDevice();
    setView("minimized");
  };

  const open = () => {
    shouldMoveFocus.current = true;
    setIsOpenOnPhone(true);
    setView("open");
  };

  useEffect(() => setView(readFirstView()), []);

  // The button that was pressed is gone now, so its counterpart takes the focus.
  useEffect(() => {
    if (!shouldMoveFocus.current) return;
    shouldMoveFocus.current = false;
    (view === "open" ? minimizeRef : openRef).current?.focus({ preventScroll: true });
  }, [view]);

  // From anywhere on the page: tabbing to the minimize button can take many steps.
  useEffect(() => {
    if (!isVisible || isSignedUp) return;
    const minimizeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) minimize();
    };
    document.addEventListener("keydown", minimizeOnEscape);
    return () => document.removeEventListener("keydown", minimizeOnEscape);
  }, [isVisible, isSignedUp]);

  useEffect(() => {
    if (!isSignedUp) return;
    const timer = setTimeout(() => setView("hidden"), SUCCESS_MS);
    return () => clearTimeout(timer);
  }, [isSignedUp]);

  return (
    <>
      <button
        ref={openRef}
        type="button"
        aria-label={labels.headline}
        title={labels.headline}
        inert={!isButtonVisible}
        onClick={open}
        className={cn(
          "fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-3 z-40 flex size-14 items-center justify-center rounded-full border bg-background shadow-[0_12px_32px_rgba(0,0,0,0.12),0_2px_6px_rgba(0,0,0,0.05)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.97] md:bottom-6 md:right-6",
          "transition-[opacity,transform,scale] duration-200 ease-out-strong motion-reduce:transition-none",
          !isButtonVisible && "scale-90 opacity-0 duration-150",
        )}
      >
        <NewsletterEnvelope className="w-7" />
      </button>
      <aside
        ref={cardRef}
        aria-label={labels.headline}
        inert={!isVisible}
        className={cn(
          "fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-[440px] rounded-[22px] border bg-background p-3 shadow-[0_12px_32px_rgba(0,0,0,0.12),0_2px_6px_rgba(0,0,0,0.05)] md:bottom-6 md:p-4",
          "transition-[opacity,transform] duration-300 ease-out-strong motion-reduce:transition-none",
          !isVisible && "translate-y-6 opacity-0 duration-150",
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
                  className={cn("size-4 shrink-0 text-muted-foreground", isOpenOnPhone && "hidden")}
                />
              </button>
            </>
          )}
          <Button
            ref={minimizeRef}
            type="button"
            variant="ghost"
            size="icon-lg"
            aria-label={isSignedUp ? labels.close : labels.minimize}
            onClick={isSignedUp ? () => setView("hidden") : minimize}
            className="-mr-1 rounded-full text-muted-foreground"
          >
            {isSignedUp ? <X aria-hidden /> : <Minus aria-hidden />}
          </Button>
        </div>
        {!isSignedUp && (
          <div className={cn("mt-3", !isOpenOnPhone && "max-md:hidden")}>
            <NewsletterForm language={language} onSignUp={onSignUp} />
          </div>
        )}
      </aside>
    </>
  );
}
