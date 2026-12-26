# Newsletter signup

A form on every blog page (`docs/blog.md`), in English and Azerbaijani: leave an email and get one when a new
recap is out. It stores signups. Nothing sends the newsletter yet.

- **Card**: floats at the bottom after 400 px of scrolling. On phones it is one line that opens into the form.
  It goes away while the main button or the form at the end of the page is on the screen. Closing it (also with
  Escape) or signing up keeps it away on that device for a year. Safari may forget this after a week without a visit.
- **End of the page**: the same form, always there. It works without JavaScript.

## Go live

The form is hidden, and the server takes no signups, until `NEWSLETTER_SIGNUP_OPEN` is `true`.

1. Move `packages/db/migrations/pending/0029_newsletter_subscribers.sql` one folder up and apply it to
   validation and production as `packages/db/README.md` describes. Opening a pull request with the moved file
   applies it to validation, because CI runs `migrate:validation`.
2. Run `codegen`. The `newsletter_subscribers` types were written before the table existed in the cloud, so
   check that they come out the same.
3. Set `NEWSLETTER_SIGNUP_OPEN=true` for the website and release.

## Data

`public.newsletter_subscribers`, one row per email: `email`, `language` and `page` of the signup,
`consented_at`, `unsubscribed_at`. No account is needed. Only the service role can read or write it.

- A known email gets the same answer as a new one, and its row does not change.
- `unsubscribed_at` keeps the first date. Signing up again clears `unsubscribed_at` and stores the new consent.
- Bots: a hidden field, as on `/app`. A filled one gets the success answer and stores nothing. The app has no
  limit on requests per visitor.

## Unsubscribing

`buildNewsletterUnsubscribeUrl(getEmailOrigin(), { id, language })` in
`server/newsletter-unsubscribe-link.server.ts` makes the link for one subscriber. It is signed with
`UNSUBSCRIBE_SECRET`, so changing that secret breaks every link already sent, and it never expires.

- Every newsletter email needs the link in its text and in its headers
  (`buildUnsubscribeListHeaders` in `shared/lib/email/unsubscribe-token.server.ts`). The headers are what mail
  programs use for their own unsubscribe button.
- Opening the link asks first and changes nothing, because mail programs open links on their own to check
  them. The button, or the one-click button of a mail program, unsubscribes.
- The page also offers to sign up again. It works while `NEWSLETTER_SIGNUP_OPEN` is off.

| | English | Azerbaijani |
| --- | --- | --- |
| Page | `/unsubscribe/newsletter` | `/az/unsubscribe/newsletter` |

## Before the first email

1. **A sender.** Bulk email goes from `news.luhive.com` through the mail service. It needs a template in both
   languages with the unsubscribe link and headers, must skip rows with `unsubscribed_at`, and must not send the same recap to a person twice.
2. **A decision on confirming addresses.** Anybody can type somebody else's email, also one that had
   unsubscribed. A confirmation email before the first newsletter solves this and protects the sender's reputation.
3. **The privacy policy** should name the newsletter, what is stored and how to be removed.

## Code

`apps/web/app/modules/newsletter/`: `components/newsletter.tsx` is what a page uses,
`model/newsletter-labels.ts` the words, `server/newsletter-action.server.ts` the signup,
`data/newsletter-repo.server.ts` the table.
