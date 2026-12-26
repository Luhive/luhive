# Newsletter signup

A form on the list of recaps (`docs/blog.md`), not on a recap itself, in English and Azerbaijani: leave an
email and get one when a new recap is out. It stores the signup and sends a short welcome email. Nothing sends the newsletter itself yet.

A card floats at the bottom after 400 px of scrolling.

- It opens and minimizes in place: minimized it is one line. It starts open on wide screens and as the line on
  phones. Escape minimizes it too, and once minimized by hand it starts as the line on that device.
- It minimizes itself at the end of the page. There is no other form.
- The X closes it until the page is loaded again, also while moving between the list and the recaps.
- After a signup it shows a thank-you for 6 seconds, then the empty form again, for another
  address. From the next visit it starts as the line on that device.
- Safari may forget how it starts after a week without a visit.
- It needs JavaScript.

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

## Welcome email

A new subscriber gets one email from the usual sender (`EMAIL_SENDER`): they are on the list, and we write
when a new recap is out. It is `app/templates/newsletter-welcome-email.tsx`, in the language they signed up in,
with the unsubscribe link.

- Somebody already on the list gets no second one. Somebody who had unsubscribed and signs up again does.
- The server answers without waiting for it, so the time of the answer does not tell who is new. When it fails,
  the person is still on the list and the error is in the logs.
- There is no step to confirm the address (decided 26 December 2026). Whoever was signed up by somebody else
  can leave with the link in this email.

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
   languages with the unsubscribe link and headers, must skip rows with `unsubscribed_at`, and must not send the
   same recap to a person twice.
2. **The privacy policy** should name the newsletter, what is stored and how to be removed.

## Code

`apps/web/app/modules/newsletter/`: `components/newsletter.tsx` is what a page uses,
`model/newsletter-labels.ts` the words, `server/newsletter-action.server.ts` the signup,
`data/newsletter-repo.server.ts` the table.
