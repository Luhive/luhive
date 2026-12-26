/** The same answer for a new and a known email, so it never tells who is on the list. */
export type NewsletterResult =
  | { ok: true }
  | { ok: false; reason: "invalidEmail" | "serverError" };
