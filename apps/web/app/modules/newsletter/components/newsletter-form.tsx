import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useActionData, useFetcher } from "react-router";
import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import { isValidWaitlistEmail } from "~/modules/mobile-app/model/mobile-app-waitlist";
import { NEWSLETTER_LABELS } from "~/modules/newsletter/model/newsletter-labels";
import type { NewsletterResult } from "~/modules/newsletter/model/newsletter-result";
import { Button } from "~/shared/components/ui/button";
import { Input } from "~/shared/components/ui/input";
import { cn } from "~/shared/lib/utils/cn";

type NewsletterFormProps = {
  language: BlogLanguage;
  onSignUp: () => void;
};

/** Posts to the page it stands on, which tells the server the page and the language. */
export function NewsletterForm({ language, onSignUp }: NewsletterFormProps) {
  const labels = NEWSLETTER_LABELS[language];
  const fetcher = useFetcher<NewsletterResult>();
  // Without JavaScript the browser posts the form and the page comes back with the result.
  const pageResult = useActionData<NewsletterResult>();
  const result = fetcher.data ?? pageResult;
  const isPending = fetcher.state !== "idle";

  const inputRef = useRef<HTMLInputElement>(null);
  const messageId = useId();
  const [isInvalid, setIsInvalid] = useState(false);
  const failure = isInvalid ? "invalidEmail" : result?.ok === false ? result.reason : null;
  const error = isPending ? null : failure;

  useEffect(() => {
    if (fetcher.data?.ok) onSignUp();
  }, [fetcher.data, onSignUp]);

  const checkEmail = (event: FormEvent<HTMLFormElement>) => {
    const isValid = isValidWaitlistEmail(inputRef.current?.value.trim() ?? "");
    setIsInvalid(!isValid);
    if (isValid) return;
    event.preventDefault();
    inputRef.current?.focus();
  };

  // The browser's own messages are in its language, not in the language of the page.
  return (
    <fetcher.Form method="post" noValidate onSubmit={checkEmail} className="relative">
      {/* Honeypot: hidden from people and assistive tech, filled by bots. */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="absolute -left-[9999px] h-px w-px opacity-0"
      />
      <div className="flex gap-2">
        <Input
          ref={inputRef}
          name="email"
          type="email"
          autoComplete="email"
          enterKeyHint="send"
          maxLength={320}
          required
          aria-label={labels.email}
          aria-invalid={error === "invalidEmail" || undefined}
          aria-describedby={messageId}
          placeholder={labels.emailPlaceholder}
          className="flex-1 rounded-full bg-background px-4"
        />
        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className="rounded-full bg-foreground px-5 text-background hover:bg-foreground/85 active:scale-[0.97]"
        >
          {labels.submit}
        </Button>
      </div>
      <p
        id={messageId}
        aria-live="polite"
        className={cn("mt-2 text-pretty text-xs", error ? "text-destructive" : "text-muted-foreground")}
      >
        {error ? labels[error] : labels.hint}
      </p>
    </fetcher.Form>
  );
}
