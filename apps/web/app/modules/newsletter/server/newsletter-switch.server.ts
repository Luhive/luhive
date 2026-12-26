/** Off until the table of docs/newsletter.md exists in the database this server uses. */
export function isNewsletterOpen(): boolean {
  return process.env.NEWSLETTER_SIGNUP_OPEN === "true";
}
