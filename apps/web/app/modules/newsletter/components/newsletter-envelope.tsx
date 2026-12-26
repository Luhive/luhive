import { cn } from "~/shared/lib/utils/cn";

/** An envelope whose flap is the smile of the Luhive mark. */
export function NewsletterEnvelope({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 32" fill="none" aria-hidden className={cn("shrink-0", className)}>
      <rect x="1.5" y="1.5" width="37" height="29" rx="7" stroke="currentColor" strokeWidth="2.5" />
      <path
        d="M7.5 9.5C14 20 26 20 32.5 9.5"
        className="stroke-primary"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
