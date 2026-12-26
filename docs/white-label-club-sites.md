# White label club sites and join questions

A community can have its own website on its own address, in its own look, served by
the existing web app. Any community can also ask new members a few questions.
The first club is Azərbaycan sayağı English. The second look, `deck`, is in [section 7a](#7a-second-look-deck).

To set up another club, follow [white-label-playbook.md](white-label-playbook.md).

## Status

Spec, 23 December 2026. Owner: Ali.
File paths and behaviour below were checked against `origin/main` at `b2d4963`.

| Stage | Ships | Migration | State |
|---|---|---|---|
| 1 | Club address and login | `club_sites` | shipped 23 December 2026 |
| 2 | Club page, based on the prototype, with the photo section | `club_site_photos` | shipped 23 December 2026 |
| 3 | Join questions and dashboard views | `community_join_questions` | shipped 23 December 2026 |
| 4 | Gallery, visit tracking, registration maintenance | one from the private file | shipped 23 December 2026 |
| 5 | Real content, full signup test, launch | none | address, content and handover done 24 December 2026. Status `live` since 24 December 2026. Google login and Instagram not confirmed |

Update this table, and add an "As built" note under a stage, when it ships.

---

## 0. Rules for the agent building this

**Read first**

- `.cursor/rules/**`: naming, folder boundaries, routes, repos. They are hard rules.
- `packages/db/README.md`: how a migration is written, validated and applied.
- The private note "White label blueprint" in Ali's vault, `Luhive HQ/Work/`. It holds
  the aim and the product decisions.
- `docs/private/white-label-stage-4.md`, before stage 4. It is ignored by git and exists only
  in Ali's main checkout, `luhive-mvp`.
- Platform spec: `docs/spec` is a broken link on this machine. The files are in the
  vault under `Luhive HQ/Work/Platform Spec/`. Its non-goals page still lists white
  label. Ali decided to build it anyway on 23 December 2026.

**This repo is public.** Never put these in code, commits, pull requests or this file:
prices, customer contact details, photos of people, WhatsApp invite links or
secrets. Nothing from
`docs/private/` goes in either. Club content lives in the database.

**Order of work**

1. One stage at a time, in order. Ali wants one publish, because deploys are slow: commit
   stages 2 to 4 on `feat/white-label-club-sites`, test locally, and merge once. Work in the
   main checkout. Do not use worktrees unless Ali asks. Keep his uncommitted files as they are.
2. A stage is finished when its "Done when" list is met and its tests passed. Stop
   there, report results, and wait for Ali before the next stage.
3. Never merge without Ali's go-ahead. **Merging to `main` publishes to luhive.com**
   automatically, about 7 minutes later.

**Database**

- Production migrations are run by hand, one at a time, each with Ali's explicit
  go-ahead. Merging does not apply them.
- So code must be safe to run **before** its migration is applied. A missing table must
  never break luhive.com.
- CI applies new migrations to the shared validation database as soon as a pull request
  opens. If a pull request is abandoned, drop its objects there and delete its row from
  `public.kysely_migration`. Otherwise CI on `main` fails with a missing migration.
- Take the next free number when you start. The numbers below (`0026` and on) are free
  today. Never edit a migration that has been applied anywhere shared.
- No new RLS policies. New tables: RLS on, everything revoked from `anon` and
  `authenticated`, access through the service role, permission checks in server code.
- Do not edit generated type files. Until a table is in production, use a small local
  `Database` type in its repo file, as `profile-contacts-repo.server.ts` does. After the
  production run: `pnpm --filter @luhive/db codegen`, commit, and delete the local type.

**Code**

- `app/modules/events/**` is frozen: bug fixes only. Import from it, do not restructure it.
- The rules say new business logic goes to `core-api`. Community joining there is not
  mounted yet, so this feature lives in `apps/web`, like certificates and the directory.
  Keep the logic in plain functions so it can move later.
- Copy: short, no em dashes, no invented numbers.

**Tests**

- `apps/web` has no unit tests today. In stage 1 add `vitest` as a dev dependency (same
  version range as the other packages) and a `test` script. CI and the web deploy already
  run `test` where it exists. Use it for pure functions only.
- Every stage also needs the browser checks listed for it, on a **production build**
  (`build`, then `start`), at 375 px and 1280 px wide.
- Local web already uses the validation database, so real sign-ups and writes are fine
  there. Emails are real: use only test addresses, never a customer's.
- Report what was not tested. Do not describe a check as passed if it was not run.

---

## 1. Decisions

| Topic | Decision |
|---|---|
| Structure | A module, `app/modules/club-site`, inside the existing web app. No separate project, no iframe, no copy per club. |
| Choosing the club | By the request's hostname, looked up in `club_sites`. |
| First address | A `*.luhive.com` subdomain. `ase.luhive.com`, chosen by Ali on 23 December 2026. |
| Login | Works on the club address. Session cookies belong to one host, so a member signed in on the club site is not signed in on luhive.com, and the reverse. |
| Accounts | One Luhive account across all clubs. |
| Dashboard | Only on luhive.com. Its links to public pages (community page, events, copy buttons) go to the club's own address through `toPublicUrl`. |
| Emails and email links | Sent by Luhive. Links go to luhive.com, which redirects to the club's address. |
| Google sign-in screen | Shows Luhive or Supabase branding. |
| Join questions | For every community, off by default, asked right after joining, never blocks joining. |
| Out of scope | Own domains, page editor, self-service setup, club-branded emails, payments for white label. |

---

## 2. Architecture

```
club address ─┐
luhive.com ───┼─► web app ─► clubSiteMiddleware ─► loaders ─► same database
              ┘              hostname found in club_sites?
                             yes: only this club's pages
                             no:  Luhive, exactly as today
```

```
apps/web/app/modules/club-site/
  model/        ClubSite type, content schema (zod), path rules (pure)
  data/         club-site-repo, club-events-repo, club-photos-repo (all .server.ts)
  server/       hostname lookup, middleware, context, home loader
  components/   header, hero, values, events, gallery, footer
  templates/    club template: composes the components
apps/web/app/modules/community/
  model/        join-form schema
  data/         join-form-repo.server.ts
  server/       join form and join answers handlers
  components/   join questions dialog
apps/web/app/modules/dashboard/
  components/   join questions settings, member answers
```

---

## 3. Stage 1: club address and login

**Goal:** opening a club's address shows only that community, and login works there.
luhive.com does not change.

A first version of this stage was written, tested locally and withdrawn for reasons
unrelated to the code: pull request 218, closed. `git fetch origin pull/218/head` gets it.
Use it as a reference. This spec wins where they differ (`status`, redirects after login).

### 3.1 Migration `0026_club_sites.sql`

```sql
CREATE TABLE public.club_sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id uuid NOT NULL UNIQUE REFERENCES public.communities(id) ON DELETE CASCADE,
  -- Bare lowercase host: no scheme, port or path.
  hostname text NOT NULL UNIQUE
    CHECK (hostname ~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$'),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'live', 'off')),
  template text NOT NULL DEFAULT 'club',
  content jsonb NOT NULL DEFAULT '{}'::jsonb,   -- used from stage 2
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.club_sites ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.club_sites FROM anon, authenticated;
GRANT ALL ON public.club_sites TO service_role;
```

| Status | What a visitor gets |
|---|---|
| `draft` | The site, with `X-Robots-Tag: noindex` on every response. For testing on the real address. luhive.com does not send anyone there and its links do not change. |
| `live` | The site. The community's pages on luhive.com redirect to it. |
| `off` | A redirect to the community page on luhive.com. This is the rollback switch. |

### 3.2 Hostname lookup

`findClubSiteByHostname(hostname)`:

- Lowercase the hostname. Return null **without a database call** for the `APP_URL` host,
  its `www.`, `localhost`, and IP addresses (health checks). luhive.com must not depend
  on this table.
- Otherwise read the row and the community's slug with the service role.
- Cache every answer in memory for 60 seconds, including "not found". Cap the cache at
  200 hostnames, because visitors choose the Host header.
- If the lookup fails, log it and use the last known answer, else null. Never throw. This
  also covers the time before the migration is applied.

### 3.3 Middleware

`clubSiteMiddleware` in `root.tsx`, after `sharedCacheGuardMiddleware` and before
`supabaseMiddleware`. It stores the site in `clubSiteContext` and, for GET and HEAD only:

| Path on the club address | Result |
|---|---|
| `/` | Served |
| `/hub`, `/c/<slug>` | Redirect to `/` |
| `/events`, `/announcements/<id>`, `/<event>`, `/<event>/register`, `/<event>/join/<code>`, `/<event>/invite/accept` | Served, without `/c/<slug>` |
| `/c/<slug>/...` for the pages above | Redirect to the short address |
| Other `/c/<slug>/...` pages (collaboration and admin invites), and events named like a Luhive page (`LUHIVE_SEGMENTS`) | Served on the long address |
| `/login`, `/signup`, `/logout`, `/auth/*`, `/api/*`, `/profile`, `/certificate/*`, `/privacy-policy`, `/terms-of-service`, `/unsubscribe`, `/stats.js` | Served |
| Anything else: dashboard, other communities, `/app` | Redirect to the same path on `publicOrigin(request)` |

The other way round, once the site is `live`, luhive.com sends visits to the club's community, event,
register, team and invite pages to the club's address (`findClubPageRedirect`). So hub cards, emails and old
links all end up there. Admin and collaboration invites stay on luhive.com, because they need
the Luhive session. A community with `is_show = true` is listed on the hub like any other.

- Match whole path segments: `/c/club` must not match `/c/club-two`.
- Keep the query string. Send `Cache-Control: private, no-store` on these redirects.
- Other methods always pass through.
- The short pages are thin files in `routes/club/` around the same page modules. The slug
  comes from the hostname (`withClubSlug`), and they are a 404 on luhive.com.
- A new top-level page in `routes.ts` must be added to `LUHIVE_SEGMENTS`. A test checks it.
- Put the path decision in a pure function so it can be unit tested.

### 3.4 Login

- New `visitorOrigin(request, clubSite)`: `https://<hostname>` for a club, the request's
  own origin for `*.localhost`, `publicOrigin(request)` otherwise. Behind Cloudflare the
  app sees `http://`, so do not build the club origin from `request.url`.
- Use it for `redirectTo` in the Google sign-in calls of `login-action.server.ts` and
  `register-action.server.ts`. Nowhere else: `publicOrigin` stays the address in emails.
- When nothing else decides where to go after login, a club address goes to `/`, not to
  `/hub` or `/dashboard/<slug>`. Those defaults are in `login-action`, `login-loader`,
  `register-action`, `register-loader`, `verify-loader`, `verify-otp-action` and
  `logout-action`. An owner who logs in on the club site must stay there.

### 3.5 Tests

Unit: every row of the table in 3.3, the slug prefix case, query strings, POST, and
`visitorOrigin` for its three cases.

Local, with a validation row for `club.localhost`:

| Check | Expected |
|---|---|
| `club.localhost:<port>/` | Ends on the club's community page |
| Client-side navigation to `/hub` on the club address | Same, without a full page error |
| Another community, and the dashboard, on the club address | Go to luhive.com |
| `localhost` landing, hub, a community, login, and an unknown host | Same as before the change |
| Status `draft`, `live`, `off` | As in 3.1 |
| Migration table missing (point at a database without it, or make the read fail) | luhive.com pages still work, error is logged |
| Email sign-up with a code, password login, logout on the club address | Work, and stay on the club address |
| Start Google login on both addresses | `redirect_to` is the address it started on |

Finishing a Google login locally needs `http://*.localhost:<port>/**` in the validation
project's redirect list. Ask Ali. If it is not added, say the full Google login is untested.

### 3.6 Done when

- [ ] All checks above pass; web typecheck has no new errors; CI is green
- [ ] luhive.com pages are unchanged after the deploy
- [ ] Migration applied to production, with Ali's go-ahead, and types regenerated

### 3.7 As built

- `verify-otp-loader`, `forgot-password-loader` and `logout-loader` have the same defaults as
  the files listed in 3.4, so they also go to `/` on a club address.
- Redirects drop `_routes`, a parameter React Router adds to its own data requests.
- A 404 for a path that matches no route has no `X-Robots-Tag`, because React Router does not
  run middleware for it. Search engines do not index 404s.
- To test locally, set `APP_URL=http://localhost:<port>`. Without it `publicOrigin` is the
  club address itself, and pages that belong to luhive.com redirect in a loop.

---

## 4. Stage 2: the club page

**Goal:** `/` on a club address is the club's own page, in its own look, matching the prototype.

Prototype: `~/Downloads/English-Club-site/index.html` on Ali's Mac, with `assets/`. It
sets layout, spacing, colours and behaviour. Its data, member count and sign-in are fake.
Do not copy the file or its photos into this repo.

### 4.1 Content

`club_sites.content`, checked with zod when read. Every field is optional except `name`,
and every section with no content is hidden. If the content is invalid, log it and fall
back to the community's own name, description and logo. Never show an error page.

```jsonc
{
  "name": "English Conversation Club",          // h1; may differ from the community name
  "tagline": "Speak English with confidence...",
  "heroImageUrl": "https://...",
  "theme": {                                     // each must match ^#[0-9a-fA-F]{6}$
    "background": "#FBF8F6", "surface": "#EADDF7", "ink": "#2A1E30",
    "muted": "#6E6474", "primary": "#5B2D86", "accent": "#E3799C"
  },
  "values": [{ "icon": "chat", "title": "...", "text": "..." }],     // 0 to 3
  "events":  { "title": "Upcoming meetups", "text": "..." },
  "gallery": { "title": "Inside the club", "text": "..." }           // shown from stage 4
}
```

WhatsApp, Instagram and the logo come from the community (`social_links`, `logo_url`),
which the owner already edits in the dashboard. Do not store them twice. Only allow
`https://` links.

### 4.2 Routing

- `routes/web/index.tsx`: when `clubSiteContext` is set, load the club home, else the
  landing page as today. Check the club **before** the landing loader's redirect for
  signed-in people.
- Load the club template lazily so the landing page does not get heavier.
- On a club address, `/c/<slug>` (GET, exact path) now redirects to `/`, and `/` is
  served. POSTs to `/c/<slug>` still pass through.
- Responses that depend on the visitor are `private, no-store`.

### 4.3 The page

| Section | Behaviour |
|---|---|
| Header | Logo and community name. Links: Inside the club (the photos; hidden when there are none), Dashboard for owners and admins, and the hub's profile menu when signed in. Signed out: a "Login" button, mainly for the club's team. Guests can also use "Join the club", which also signs existing members in. |
| Hero | Next meetup line, only if there is one. Name, tagline, join button, real member count, image, WhatsApp and Instagram. |
| Join button | Reuse `JoinCommunityForm` with its `trigger`. A member sees "You're a member". Owners and admins see no button: their dashboard link is in the header. |
| Values | Up to three. |
| Events | Next 4 upcoming, published only, own and accepted co-hosted. "See all events" goes to `/events`. With none: "New meetups will be announced here". |
| Event card | Cover, date and time, title, place or "Online". Opens the existing event page on the club address. Seats left only when the event has a capacity. |
| Footer | Social links and "Powered by Luhive". |

- An event still running counts as upcoming. See `listUpcomingHubEvents` for the rule.
- Format dates on the server in the event's own time zone, so the browser and the server
  show the same text.
- Fetch member count, events and the member's state in parallel. A failed events query
  shows the empty state, not an error page.
- Fonts as in the prototype: Geologica and Inter. Check that ə, ı, ğ, ş, ç, ö and ü
  render in the real font, not a fallback.

### 4.4 Club look on the other pages

Members also see login, sign-up and the event pages. On a club address:

- The root loader returns the club's name and theme. `Layout` writes the theme as CSS
  variables on `:root`, including `--primary`, because dialogs render outside the page
  wrapper. Validated hex values only.
- `routes/web/layout.tsx` shows the club header and footer instead of the Luhive ones.
- `AuthLayout` shows the club's logo.
- On luhive.com none of this renders.

### 4.5 Search and sharing

- Title, description, Open Graph image, and a canonical link to `https://<hostname>/`.
- `noindex` while the status is `draft`.

### 4.6 Tests

- Unit: the content schema (full, empty, bad colour, `javascript:` link, too many
  values), and choosing the next event.
- Browser at 375 px and 1280 px, next to the prototype: signed out, member, owner.
- Community with no events, no logo, no content, a very long event title.
- Join from the button by email code, then the page shows the member state.
- Register for an event from the club page and see the registration in the dashboard.
- Keyboard: dialog opens, traps focus, closes with Escape.
- luhive.com landing page: compare before and after, including its JavaScript size.
- No errors or hydration warnings in the console.

### 4.7 Done when

- [ ] The page matches the prototype at both widths; Ali has seen screenshots
- [ ] No section shows invented data
- [ ] Checks above pass, CI is green, luhive.com is unchanged

### 4.8 As built

- `/` picks the page in `routes/web/index.tsx`. The club page is a separate file that only
  club addresses download. The landing page still grew by about 2 KB compressed (0.6%),
  from shared code in the root and the error page.
- `/hub` and exact `/c/<slug>` redirect to `/` on a club address.
- "You're a member" opens the existing "leave community" dialog, because `/c/<slug>`, where
  people could leave before, is no longer reachable there.
- When only running events are left, the hero line says "Meetup happening now".
- Seats left are counted as on the event page: verified, going and approved.
- The browser tab icon is the community's logo. Without a logo it stays Luhive's.
- The prototype's member initials are left out, because they were invented.
- The photo section of 6.1 was brought forward from stage 4: the table (migration 0027), the
  grid and the full-screen viewer. There is no page for adding photos (6.1).
- The first photo is the large one. `club-gallery-layout.ts` fills complete rows for any
  number of photos from 1 to 24.
- `AuthLayout` is not used by any page. The club logo comes from `AuthLogo`, used by login,
  sign-up, the password and code pages, and the error page.
- An address that matches no page at all (`/nope`) shows Luhive's 404, since the root loader
  does not run there. A missing event shows the club's.
- The event page hides its attendee list when the community has `is_show = false`. That
  rule is older than this work, but it matters when choosing the setting for a club.

---

## 5. Stage 3: join questions and dashboard views

**Goal:** any community can ask new members a few questions once, and its admins can read
the answers. The first club asks for level, age group, goals and phone.

### 5.1 Reuse

The event form already has the pieces. Import them, unchanged:

- `CustomQuestionJson`, `CustomAnswerJson` (`events/model/event.types.ts`)
- `CustomQuestionsBuilder`, `CustomQuestionFields`, `RegistrationAnswersDisplay`
- `buildCustomAnswersFromFormState`, `validateCustomAnswers`, `formatAnswerForDisplay`
  (`events/utils/custom-questions.ts`), and the limits in `custom-questions-constants.ts`

Question types: text, options (single or multiple), social link, and phone. The builder's
wording mentions "registration". Accept that for now.

### 5.2 Migration

```sql
CREATE TABLE public.community_join_forms (
  community_id uuid PRIMARY KEY REFERENCES public.communities(id) ON DELETE CASCADE,
  is_enabled boolean NOT NULL DEFAULT false,
  questions jsonb NOT NULL,                      -- CustomQuestionJson
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.community_join_answers (
  community_id uuid NOT NULL,
  user_id uuid NOT NULL,
  answers jsonb NOT NULL,                        -- CustomAnswerJson
  answered_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (community_id, user_id),
  -- Leaving the community deletes the answers.
  FOREIGN KEY (community_id, user_id)
    REFERENCES public.community_members (community_id, user_id)
    ON UPDATE CASCADE ON DELETE CASCADE
);
```

Then, for both tables: RLS on, revoke from `anon` and `authenticated`, grant to
`service_role`. Never store answers in `community_members.metadata`: everyone can read
that table.

### 5.3 Why it is asked after joining

People become members in five places: `join-action`, `join-community`, `verify-loader`
(Google), `verify-otp-action` (email code) and event registration. Adding a form to each
would mean five versions, and Google sign-in would lose typed answers. So joining stays as
it is, and one dialog appears for a member who has not answered yet.

- Shown on the community page and the club home, to members who are not owner or admin,
  when the form is enabled, has a question, and has no answers from them.
- That includes people who joined before the form existed. They see it on their next visit.
- "Later" closes it for this browser session. It returns on the next one.
- Required questions are required to submit, never to be a member.
- Loaded after the page, so it never delays it. If it fails to load, show nothing.
- The phone is prefilled from `findSavedPhone`, and a submitted one is saved with `savePhone`.
- Text under the button: "Only you and the {community} team can see your answers."

### 5.4 Server

| Endpoint | Who | Does |
|---|---|---|
| `GET /api/community/join-answers?communityId=` | Signed-in member | Returns the questions still to answer, or null. |
| `POST /api/community/join-answers` | Signed-in member | Saves the member's answers. |
| `GET /api/community/join-form?communityId=` | Owner or admin | Returns the form. |
| `POST /api/community/join-form` | Owner or admin | Saves the form. |
| `GET /api/community/member-answers?communityId=` | Owner or admin | Returns the questions, and answers by membership id. |

- The user always comes from the session, never from the request body.
- Check the community and the role on the server for every call: `communities.created_by`,
  or a membership with role `owner` or `admin`. Write one helper, `findManagedCommunity`,
  and use it in all three admin endpoints. Moderators are not included.
- Rebuild answers from the saved questions: drop unknown keys, take option labels from the
  form and not from the request, then validate. Limit the request size.
- Validate the form with zod: known types, unique ids, label and option limits, at most 10
  questions, at least one option for an options question.
- Answers are saved once. A second save returns success and does not overwrite.
- Send `Cache-Control: private, no-store`. Never log answers.
- If the tables do not exist yet, member endpoints return null and the dashboard shows
  "Not available yet".

### 5.5 Dashboard

- **Settings page:** a "Join questions" section with an on/off switch, the builder and a
  Save button. Show validation errors next to the question, and warn before leaving with
  unsaved changes.
- **Members table on the overview:** an "Answers" column, only when the community has a
  form. One line, cut short: `Intermediate (B1), 18–25, Travel`. Click opens a side sheet
  with every answer. No answers: "Not answered".
- Search in that table also matches answers, so an owner can type "B1".
- Option answers keep the label the member picked. Deleted questions are not shown.
- The table loads at most 1,000 members today. Keep that limit.

### 5.6 Tests

Unit: rebuilding and validating answers (required missing, unknown key, forged option,
over-long text, invalid phone) and the form schema.

Database, on a local Postgres or validation:

- `anon` and `authenticated` cannot read or write either table
- Answers for someone who is not a member are rejected
- Leaving the community removes the answers

Endpoints, each with five callers: signed out, a stranger, a member, an admin of
**another** community, and an admin of this one. Only the right ones succeed.

Browser:

- Join by button, by email code, and by event registration. The dialog appears each time.
- Google join, if the redirect list allows it. Otherwise report it as untested.
- "Later", reload, new session. Answer once, never asked again.
- Owner builds the first club's four questions, answers show in the table, search works.
- A community with no form behaves exactly as before.

### 5.7 As built (23 December 2026, not published)

- Code is in `app/modules/join-questions/`. The migration is 0028, applied to validation only.
- The builder cannot show label errors inside its cards. They are listed above the Save
  button, and a click scrolls to the question.
- Owners and admins show "Not asked" in the Answers column, because they never are. A member
  who sent an optional form empty shows "Left blank".
- A form that was turned off still shows the answers it collected.
- Clicking beside the dialog does not close it, so typed answers are not lost.
- Google join was not tested: the redirect list on validation does not allow local addresses.

### 5.8 Done when

- [ ] Checks above pass and CI is green
- [ ] No answer or phone can be read by anyone except the member and the club's admins
- [ ] Migration applied to production, with Ali's go-ahead, and types regenerated

---

## 6. Stage 4: gallery, visit tracking, registration maintenance

Separate commits for 6.2 and 6.3. 6.1 is finished: the photo section shipped with stage 2.

### 6.1 Gallery

```sql
CREATE TABLE public.club_site_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  club_site_id uuid NOT NULL REFERENCES public.club_sites(id) ON DELETE CASCADE,
  storage_path text NOT NULL UNIQUE,
  alt text NOT NULL CHECK (char_length(alt) BETWEEN 1 AND 200),
  caption text CHECK (char_length(caption) <= 120),
  taken_on date,
  width integer NOT NULL CHECK (width > 0),
  height integer NOT NULL CHECK (height > 0),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- RLS on, revoke from anon and authenticated, grant to service_role, as in stage 1.

INSERT INTO storage.buckets (id, name, public) VALUES ('club-site-photos', 'club-site-photos', true)
ON CONFLICT (id) DO NOTHING;
```

- Use this new bucket and add **no** storage policies: anyone can view a photo by its link,
  only the server can write.
- **No upload page.** Ali decided on 23 December 2026 that fixed photos are enough. We add the
  files and rows for a club ourselves, from outside this repo, because it is public.
- Shrink photos to 1600 px on the long side and re-encode them first. Re-encoding also removes
  the location stored in phone photos. Check that it is gone.
- Club page: the prototype's grid and lightbox. Fixed proportions so nothing jumps, lazy
  loading, arrow keys and Escape. Fewer than 8 photos must still look right. None: hidden.

### 6.2 Visit tracking

The dashboard counts rows in `community_visits`. Today only the community page writes them,
so a club home would show zero.

- Record a visit on the club home with the existing code: `shouldTrackVisit`,
  `getSessionId`, and a POST to `/c/<slug>` with `intent=track_visit`. One visit per 5
  minutes per browser, as today.
- Add `site: "club"` to the visit's metadata so the two addresses can be told apart.
- Umami only accepts luhive.com. Leave it.

### 6.3 Registration maintenance

A small change to event registration. **The scope, order of steps and tests are in the
private file `docs/private/white-label-stage-4.md`.** Read them there before starting, and check with
Ali how to word the branch, commits and pull request.

Test on validation, before and after: registration for free, approval, and paid events, by
a new and an existing user, by email code; an invited guest; joining a hackathon team;
cancelling; approve, reject and check-in from the dashboard.

### 6.4 Done when

- [x] Photos we add have no location or other hidden data in the file
- [x] A visit to the club home raises the dashboard's count by one, a quick reload does not
- [x] Every registration path in 6.3 works after the change
- [ ] Migrations applied to production one by one, each with Ali's go-ahead

---

## 7. Stage 5: content, signup test, launch

### 7.1 Needs Ali

| What | Where |
|---|---|
| The address | Confirm the name |
| DNS record for it, proxied, same target as `luhive.com` | Cloudflare |
| The hostname on the `web` container app, with the existing `*.luhive.com` certificate | Azure |
| `https://<address>/**` in the redirect list | Supabase, production project |
| Photos, logo, WhatsApp link, real events | From the club |

Check the current Azure and Supabase setup before changing it. The certificate covering
`*.luhive.com` comes from the platform spec and was not checked again.

### 7.2 Steps

1. Confirm all migrations from stages 1, 3 and 4 are in production.
2. Confirm the club's community exists and its owner has an account and can open the dashboard.
3. Add the DNS record, hostname and redirect entry.
4. Insert the `club_sites` row with status `draft`. Content goes straight to the database,
   never through this repo.
5. Add the photos as in 6.1. Add questions and events through the dashboard, which also tests
   it as the owner.
6. Run the full test below on the real address.
7. Show Ali. With his yes, set the status to `live`.

### 7.3 Full signup test, on the real address

On an iPhone, an Android phone and a desktop:

- [ ] New person, email code: join, answer the questions, see the member state
- [ ] New person, Google: returns to the club address, signed in, asked the questions
- [ ] From Instagram's in-app browser: Google is blocked there, so the hint shows and the
      email path works. Most visitors will come this way.
- [ ] Existing Luhive user joins without a second account
- [ ] Register for a meetup, get the email, the links in it work
- [ ] The owner sees the member, the answers, the registration and the visit in the dashboard
- [ ] Log out and log in again
- [ ] Privacy policy and unsubscribe open
- [ ] No page shows placeholder text or sample data
- [ ] luhive.com: landing, hub, a community, an event, login and dashboard still work

Use test accounts and remove them afterwards. Ask Ali before deleting anything else in production.

### 7.4 If something goes wrong

- Club site only: set the status to `off`. Within a minute the address sends people to the
  community page on luhive.com.
- luhive.com affected: roll the web app back to its previous revision.
- Migrations only add tables, except the one in 6.3. Its undo is in the private file.

### 7.5 Done when

- [ ] Every box in 7.3 is ticked, and anything untested is written down
- [ ] Status is `live`, the page is no longer `noindex`
- [ ] The owner has logged in and created an event without help
- [ ] This file's status table and the vault blueprint are updated

---

## 7a. Second look: `deck`

Built 25 December 2026 for a university incubator that was already a community on Luhive. No migration:
`club_sites.template` existed since stage 1 and was not read until now. An unknown value means `club`.

```
club_sites.template
  club  templates/club-home-page.tsx   components/*.tsx
  deck  templates/deck-home-page.tsx   components/deck/*
```

- `routes/web/index.tsx` picks the template and loads only that one.
- `model/deck-stories.ts` (`buildDeckHome`) joins `content.deck`, the photos and the finished events into
  what the page shows. It is pure. `content.deck` itself is not sent to the browser, because it can hold
  texts for events that are not on the page yet.
- `model/club-labels.ts` holds the words Luhive puts on the page, in English, Azerbaijani and Russian. The home page
  of `deck` and the header and footer on the shared pages (events, login) use it. `club` still has its
  English words in its components.
- `isWhatsappHidden` works in two places: `toClubBrand` for the club's own pages, and `withClubSlug` for the data of
  the shared event and community pages.
- `deck` has its own header and footer on the home page (`deck-header.tsx`, `deck-footer.tsx`).
- Month and weekday names are in `model/club-calendar.ts`, so they do not depend on the server's locales.
- Fonts: `deck` points `--font-inter` and `--font-geologica` at Albert Sans too, so the shared pages match.
- The page is styled with one small inline stylesheet next to Tailwind. A normal CSS import would arrive
  after the first paint, because the template is loaded lazily.
- Motion is CSS in `components/deck/deck.css`. `useDeckView` only says what is on the screen, through
  `data-view`: cards are dealt once, labels pop in on every visit. Nothing is hidden before the browser has
  looked, so the page is complete without JavaScript. Reduced motion keeps short fades.
- Script moves only three things: the photo wheel while a finger is on it (`hooks/use-deck-wheel.ts`, sums in
  `model/deck-wheel.ts`), the eye that follows the mouse (`use-deck-gaze.ts`) and the wave in the hall
  (`use-deck-wave.ts`).
- The numbers section (`components/deck/deck-stats.tsx`) is there only when the content has `stats`.
  `server/club-counts.server.ts` counts with the service role and sends only totals. `model/deck-hall.ts` seats
  the members.

- The shared pages and dialogs are white (`--background`), and only the home page has the club's background
  (`--club-background`). The white fields of the shared components cannot be seen on grey.

### Languages

Built 25 December 2026. No migration: `content.languages` lists what a visitor can choose.

- `model/club-content-schema.ts` reads a text as a string or as one per language. `resolveClubContents` parses the
  content once for each language, and falls back to the default for a missing text.
- The home page has an address per language: `/` for the default, `/en` and `/ru` for the others (`routes/club/home.tsx`,
  404 where the club does not offer the language). `/` sends a visitor who chose another language to its address.
  Links to the home page use `brand.homePath`, because a redirect would lose the `#section`.
- Other pages have one address for all languages. There `?lang=` sets the `club_language` cookie and redirects without it.
- `server/club-site-middleware.server.ts` reads the choice from the address or the cookie. It puts that language into `clubSite.content`. Loaders need not know about languages.
- Components ask `useClubLanguage()`, which is `en` on luhive.com. Texts of the shared parts:
  `auth/model/auth-texts.ts`, `community/model/join-texts.ts`, `hub/model/profile-menu-texts.ts`.
- Servers still answer in English. `translateAuthError` and `translateJoinMessage` translate the messages they know
  and leave others as they are, so a changed message must be changed there too.
- Event pages are still in English, and `routes/web/layout.tsx` marks them with `lang="en"`.

### Umami

Club addresses report to the same Umami website as luhive.com, with the tag `club`, each through its own
`/api/send` (`shared/lib/analytics/umami-site.ts`). Filter by hostname for one club, or by tag `main` for Luhive
alone. Only `*.luhive.com` is counted, so local and test addresses never are.

### Search and AI assistants

Built 25 December 2026. Every club gets all of it from its row, without code.

- `model/club-seo.ts`: the club's public addresses, `hreflang`, and `toClubTags`, which turns the tags of a page shared
  with luhive.com into the club's own. A new shared page needs only that call.
- `model/club-structured-data.ts`: who the club is (home), as schema.org data. Event pages, here and on luhive.com, use
  `events/model/event-structured-data.ts`. Only what the page shows: never the meeting link or the WhatsApp group.
- `routes/robots.tsx` and `routes/sitemap.tsx` answer by hostname. Luhive's own files are in `app/assets/seo/`. Its
  sitemap adds the hub, every community the hub shows and the published events it hosts (`hub/model/luhive-sitemap.ts`).
  A community with a `live` site is left out, because its pages are in its own sitemap. A static
  file in `public/` would be served on every club address.
- Login, sign-up, account, policy and registration pages of a club have `noindex` (`isUnlistedClubPath`).
- `luhive.com/c/<slug>` redirects a live club with 301, so search engines move to the new address.
- No `llms.txt`: Google says it does not use it, and no assistant we checked says it does.
- `/events` loads its list in the browser. Crawlers that do not run scripts find events on the home page and in the sitemap.

---

## 8. Known limits

- Being signed in on luhive.com does not sign a member in on the club address.
- Links in emails start on luhive.com and redirect to the club's address.
- Unique visitors in the dashboard are counted from at most 1,000 rows, as today.

## 9. Later

Filter and export members by answer, ask members again when questions change, reuse answers
in event forms, club-branded emails, own domains, editing page text in the dashboard.
