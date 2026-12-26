import { useEffect, useRef, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import { NewsletterEnvelope } from "~/modules/newsletter/components/newsletter-envelope";
import { NewsletterForm } from "~/modules/newsletter/components/newsletter-form";
import { useHasScrolled } from "~/modules/newsletter/hooks/use-has-scrolled";
import {
  isCardMinimizedOnDevice,
  minimizeCardOnDevice,
} from "~/modules/newsletter/model/newsletter-card-storage";
import { NEWSLETTER_LABELS } from "~/modules/newsletter/model/newsletter-labels";
import { Button } from "~/shared/components/ui/button";
import { cn } from "~/shared/lib/utils/cn";

const SCROLL_BEFORE_CARD = 400;
const WIDE_SCREEN = "(min-width: 48rem)";

type CardView = "hidden" | "minimized" | "open";

/** Lasts until the page is loaded again, also while the reader opens a recap and comes back. */
let isClosedUntilReload = false;

const readFirstView = (): CardView => {
  if (isClosedUntilReload) return "hidden";
  const startsOpen = window.matchMedia(WIDE_SCREEN).matches && !isCardMinimizedOnDevice();
  return startsOpen ? "open" : "minimized";
};

type NewsletterCardProps = {
  language: BlogLanguage;
  /** Minimizes itself there, to leave the footer free. */
  hasReachedEnd: boolean;
  isSignedUp: boolean;
  onSignUp: () => void;
};

/**
 * Floats over the page. Minimized it is one line, which is also how it starts on phones. Closed
 * it stays away until the page is loaded again. `app.css` keeps room for the line below the footer.
 */
export function NewsletterCard({
  language,
  hasReachedEnd,
  isSignedUp,
  onSignUp,
}: NewsletterCardProps) {
  const labels = NEWSLETTER_LABELS[language];
  const hasScrolled = useHasScrolled(SCROLL_BEFORE_CARD);
  // Hidden until the browser says otherwise: the server cannot know.
  const [view, setView] = useState<CardView>("hidden");
  const isVisible = hasScrolled && view !== "hidden";
  const isOpen = view === "open";

  const cardRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const minimize = () => {
    // The form is about to go, so the focus cannot stay in it.
    if (cardRef.current?.contains(document.activeElement)) toggleRef.current?.focus();
    minimizeCardOnDevice();
    setView("minimized");
  };

  const close = () => {
    isClosedUntilReload = true;
    setView("hidden");
  };

  useEffect(() => setView(readFirstView()), []);

  // Not while somebody is typing in it, and they can open it again there.
  useEffect(() => {
    if (!hasReachedEnd || cardRef.current?.contains(document.activeElement)) return;
    setView((current) => (current === "open" ? "minimized" : current));
  }, [hasReachedEnd]);

  // From anywhere on the page: tabbing to the card can take many steps.
  useEffect(() => {
    if (!isVisible || !isOpen || isSignedUp) return;
    const minimizeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) minimize();
    };
    document.addEventListener("keydown", minimizeOnEscape);
    return () => document.removeEventListener("keydown", minimizeOnEscape);
  }, [isVisible, isOpen, isSignedUp]);

  return (
    <aside
      ref={cardRef}
      data-newsletter-card
      aria-label={labels.headline}
      inert={!isVisible}
      className={cn(
        "fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-[440px] rounded-[22px] border bg-background p-3 text-sm font-semibold leading-snug shadow-[0_12px_32px_rgba(0,0,0,0.12),0_2px_6px_rgba(0,0,0,0.05)] md:bottom-6 md:text-[15px]",
        "transition-[opacity,transform] duration-300 ease-out-strong motion-reduce:transition-none",
        !isVisible && "translate-y-6 opacity-0 duration-150",
      )}
    >
      <div className="flex items-center gap-1">
        {isSignedUp ? (
          <div className="flex min-h-10 min-w-0 flex-1 items-center gap-3">
            <NewsletterEnvelope className="w-9" />
            <p className="min-w-0 flex-1">{labels.success}</p>
          </div>
        ) : (
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={isOpen}
            onClick={isOpen ? minimize : () => setView("open")}
            className="flex min-h-10 min-w-0 flex-1 items-center gap-3 rounded-xl text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <NewsletterEnvelope className="w-9" />
            <span className="min-w-0 flex-1 text-balance">{labels.headline}</span>
            <ChevronDown
              aria-hidden
              className={cn(
                "size-5 shrink-0 text-muted-foreground transition-transform duration-200 ease-out-strong motion-reduce:transition-none",
                !isOpen && "rotate-180",
              )}
            />
          </button>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          aria-label={labels.close}
          onClick={close}
          className="-mr-1 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground active:scale-[0.96]"
        >
          <X aria-hidden className="size-[18px]" strokeWidth={1.75} />
        </Button>
      </div>
      {!isSignedUp && (
        <div
          inert={!isOpen}
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-200 ease-out-strong motion-reduce:transition-none",
            isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
          )}
        >
          {/* The margins leave room for the focus rings, which this box would cut off. */}
          <div className="-mx-1 min-h-0 overflow-hidden px-1 font-normal">
            <div className="pb-1 pt-3">
              <NewsletterForm language={language} onSignUp={onSignUp} />
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
