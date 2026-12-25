# INMerge 2026 directory

Status: spec final, ready to build. Written 2026-11-28.
Owner: Ali.

> **As built (30 November 2026).** This spec is the original plan; these parts changed during the build:
> - **Data lives in the database**, not a CSV in the repo: `directory.entries` (migration 0021), loaded with `pnpm --filter @luhive/web directory:import` from a local, git-ignored CSV. Embeddings: `directory:embed`.
> - **The list grew to 1,742 people.** Speakers and people who posted that they attend are public; everyone else shows only after sign-in, behind a blurred paywall.
> - **No CSV download.** `directory.downloads` exists but is unused.
> - **Matchmaker:** OpenAI (`OPENAI_API_KEY`, `OPENAI_CHAT_MODEL`), 20 to 30 people with a closeness score and a reason, shown in the table as a filter. It reads links in the prompt. Sign-in happens in an overlay, not on `/login`.
> - **Exclusions (5 December 2026):** a prompt can rule people out ("no investors", "not big corporates"). The intent step extracts them as `avoid` and as the directory types to keep; the search runs on a positive-only restatement and filters by type in `directory.match_entries` (migration 0022, `p_types`); the scoring step puts anyone who fits `avoid` below 30, and such a run returns only people at 30 or above, so it can return fewer than 20.
> - **Page changes:** intro moved into the FAQ, "not affiliated" and removal lines added, illustrated closing panel.
UI prototype: https://claude.ai/artifact/HERzedNmwDuTLkFhEVMgNa (version 27), copy in `docs/prototypes/inmerge-2026-directory.html`. The prototype sets the layout and behavior. The build uses the app's own components and tokens 1:1, not the prototype's CSS.

## What

A public directory page on luhive.com listing the people at INMerge 2026, with an AI matchmaker and a filterable table.

- 258 people: 245 speakers, moderators and judges from INMerge's own agenda, 13 who said publicly they attend.
- "Who should you meet at INMerge?": describe yourself, get 10 people with a reason each. Sign-in required.
- People table with search and four filters. Click a person to open a side sheet.
- CSV download of the filtered table. Sign-in required.

Out of this version: startups list, side events, claim and remove. See "Not in v1".

## Why

- Signups: matchmaker and download need a Luhive account.
- Profile data: the matchmaker prompt is dated intent per event, the people data layer working on our own data.
- SEO and AEO: ranks for "INMerge 2026 speakers", "INMerge 2026 investors", and again for 2027.
- Speakers share it because it is free visibility.

## Timing

INMerge: Investment Forum Nov 29, Summit Nov 30 to Dec 1, Baku Convention Center.

| Phase | Ships | Contents |
|---|---|---|
| 1 | Nov 29 evening | Page, table, filters, keyword search, side sheet, download with sign-in, SEO |
| 2 | Nov 30 morning | Matchmaker with semantic search and model ranking |

If phase 2 slips, the matchmaker box still renders. "Find matches" signs the user in and stores the prompt; show "We'll email your matches this morning" and run them when phase 2 ships.

## Route

`/directory/inmerge-2026`, inside `routes/web/layout.tsx` so it gets the standard navigation and `Footer`.

- Server-rendered. Every visible person is in the HTML, so crawlers read it without JavaScript.
- Add to `apps/web/app/routes.ts` next to `hub`. Module: `apps/web/app/modules/directory/`.
- Section name is **Directory**: one template, one page per event or topic (`/directory/<slug>`). Blog, case studies and reports stay separate sections.

## Data

`apps/web/app/modules/directory/data/inmerge-2026/people.csv`: done, 260 rows, read on the server. No JSON copy, no admin UI.

| Column | Contents |
|---|---|
| `slug` | Unique. Used as row id |
| `name`, `role`, `company` | As published |
| `type` | `investor` (44), `founder` (34), `ecosystem` (161), `speaker` (19) |
| `inmerge_roles` | Pipe-separated: `keynote`, `speaker`, `moderator`, `judge`, `attendee` |
| `tracks` | Pipe-separated session tracks. 16 tracks |
| `days` | Pipe-separated: `2026-11-29` (24), `2026-11-30` (128), `2026-12-01` (107) |
| `sessions` | `when \| track \| title \| role`, sessions separated by ` \|\| ` |
| `summary` | First sentence of the INMerge bio, or one hand-written line for the 13 self-reported people |
| `bio` | INMerge's published speaker bio. Empty for the 13 |
| `linkedin_url` | 242 of 258 visible rows. Never guessed |
| `x_url` | 2 rows. Not shown in v1 |
| `base` | Country where known. Not shown, not a filter |
| `source_url`, `source_label` | INMerge speaker page or agenda, or the person's own public post |
| `hidden`, `hidden_reason` | `true` for 2 rows with no stated role or company. Never rendered, searched, embedded or exported |

Parse once per server start into typed rows: `sessions` into `{ when, track, title, role }[]`, pipes into arrays. Default order: earliest session first, then name. People with no session go last.

Removed from the source on purpose: arrival notes, the "in Baku" flag, travel notes, quotes, photo URLs.

### Data rules

- Public sources only. No LinkedIn scraping.
- Never publish travel plans, personal asks or quotes from posts.
- Never use INMerge's photos. Initials avatars only.
- Never list the Bakool Founders' Evening or any private event.
- No row without a source link.

## Design

### Tokens and type

Use the app's existing tokens from `apps/web/app/app.css`. Nothing new except one icon set.

| Use | Token |
|---|---|
| Text | `text-foreground` (#242424) |
| Secondary text | `text-muted-foreground` (#6B6B6B) |
| Lines | `border-border` (#E6E6E6) |
| Accent | `primary` (#FF6D23): primary button, focus, keynote and judge pills, heading underline |
| Hover and open row | `bg-muted` at low strength, close to #FAFAFA |
| Radius | `--radius` (10px) for boxes, full for pills |
| Font | Manrope (`font-sans`) |

Style rules, strict:
- White page. This page does not need a dark mode; follow the app's current light theme.
- No grey panels, no filled cards, no shadows except the side sheet and menus.
- Lines between rows, not boxes around groups.
- Orange only on the main action, focus, the heading underline and keynote and judge pills.

### Layout widths

| Part | Width |
|---|---|
| Navigation and footer | App default |
| Header, matchmaker, FAQ, bottom CTA | 680px, centered |
| Filter bar and table | 1080px, same edges as the navigation |

16px side gutter at every width. No horizontal page scroll at 375px.

### Icons

Solar icons, new dependency for this page:

```bash
pnpm add @solar-icons/react --filter web
```

The `--filter web` assumes your web workspace package is named `web`; adjust if it isn't. Keep lucide everywhere else for now. Import per icon path, for example `import { SparklesIcon } from '@solar-icons/react/bold-duotone/sparkles'`. Check each export name in the Solar v2 docs; the names below are the Solar icon names.

| Where | Icon | Style | Size |
|---|---|---|---|
| Find matches button | sparkles | bold-duotone | 16 |
| Example chips | magic-stick-3 | linear | 14 |
| Search field | magnifer | linear | 16 |
| Type filter | users-group-rounded | linear | 14 |
| Role filter | user-id | linear | 14 |
| Day filter | calendar | linear | 14 |
| Track filter | layers-minimalistic | linear | 14 |
| Dropdown chevron | alt-arrow-down | linear | 12 |
| Investor | wallet-money | linear | 12 |
| Founder | rocket | linear | 12 |
| Corporate and ecosystem | buildings-2 | linear | 12 |
| Speaker (type) | microphone-3 | linear | 12 |
| Keynote | star | linear | 12 |
| Speaker (role) | microphone | linear | 12 |
| Moderator | chat-round | linear | 12 |
| INBattle judge | cup-star | linear | 12 |
| Attendee | user-check-rounded | linear | 12 |
| LinkedIn link | arrow-right-up | linear | 12 |
| Remove filter tag, close sheet | close-circle | linear | 13, 20 |
| Download CSV | download-minimalistic | linear | 14 |

LinkedIn logo: brand mark in #0A66C2, 13px, inline SVG. Icons are `text-muted-foreground` except inside the primary button (white) and on keynote and judge pills (orange).

### Page, top to bottom

1. **Breadcrumb row**, 13px muted: `Directory / INMerge 2026 · 28 November 2026`. Use `ui/breadcrumb`. Date in a `<time>`.
2. **H1**: "Ultimate database for INMerge 2026: speakers, investors and founders". 30 to 42px, bold, tight tracking, balanced wrap.
3. **Intro**, 17px: "INMerge Innovation Summit runs 30 November to 1 December 2026 at Baku Convention Center, with the Investment Forum on 29 November. This guide lists the people on stage and the people who said publicly they will be there, with their sessions, so you can plan who to meet."
   No byline, no stats row, no note under the intro.
4. **Matchmaker**. See below.
5. **Filter bar**, then **table**, then **table footer**. See below.
6. **FAQ**, H2 "Questions", `ui/accordion`, items separated by lines:
   - When and where is INMerge 2026?
   - Who is speaking at INMerge 2026?
   - Which investors attend INMerge 2026?
   - Where does the data come from?
7. **Bottom CTA**: line above, "Running an event in Baku?" plus one line, dark pill button "Create a community" to `/create-community`.
8. App footer.

### Matchmaker

Modeled on a minimal AI prompt box.

- Heading, centered, 24px, medium weight: "Who **should** you meet at INMerge?". "should" gets a 3px solid `primary` underline that draws left to right once on load: 900ms, 300ms delay, `--ease-out-strong`. With reduced motion, show the underline with no animation.
- Box: 1px border, 14px radius, white, very light shadow. Border darkens slightly on focus.
  - One `ui/textarea`, no border, 4 rows, no resize, placeholder "Tell us what you do and what you are building…".
  - Bottom bar inside the box, right-aligned: "Find matches" button with the sparkles icon. Disabled while the field is empty: pale orange (#FFD3BD), no pointer. Enabled: `primary`.
  - No other controls in the box. No "looking for" or day selector.
- Four example chips under the box, centered, outline pills with the magic-stick icon, muted text. Click fills the field and enables the button:
  - "Seed fintech raising a round" fills "Seed-stage fintech from Baku, raising our first round"
  - "Climate startup looking for pilots" fills "Climate hardware startup piloting with energy companies"
  - "AI startup selling to banks" fills "AI startup selling to banks and insurers in the region"
  - "Investor in health startups" fills "Early-stage investor looking at health and longevity startups"
- One line under the chips, centered, 12px muted: "Free with a Luhive account, 10 runs a day". After a run: "N of 10 runs left today".
- Signed in with a profile bio: prefill the field with `profiles.bio`.
- Results under the box: label "Your 10 matches · N runs left today", then 10 rows: initials, name (opens the side sheet), role and company, one reason sentence, "Speaks Nov 30, 11:45 · Track". Then "Save as my INMerge list" as a ghost button.

### Filter bar

One row, wraps on narrow screens.

- Search (`ui/input` with the magnifer icon inside), grows to fill. Placeholder "Search name, company or topic".
- Four dropdowns, `ui/popover` with `ui/checkbox` rows, multi-select:
  - **Type**: Investor, Founder, Corporate and ecosystem, Speaker. Icon per option.
  - **Role**: Keynote, Speaker, Moderator, INBattle judge, Attendee. Icon per option.
  - **Day**: Nov 29 · Forum, Nov 30, Dec 1.
  - **Track**: 16 tracks, alphabetical.
  - Each option shows its count on the right, muted, tabular numbers.
  - Trigger shows the label, the selected value when one is picked, or label plus a small count badge when more. Trigger border turns `foreground` while active.
- Active filters row, only when a filter is on: small outline tags with the value and a close icon, then "Clear all" text button.
- Filters combine AND across filters, OR inside one.
- Filter state in the URL: `?q=&type=investor,founder&role=keynote&day=2026-11-30&track=Startup%20Stage&page=2`. Canonical stays the bare URL.

### Table

`ui/table`, lines between rows, no outer box, no header fill.

| Column | Content |
|---|---|
| Name | 24px initials circle (muted fill) and name, one line. Header sorts by name |
| Role and company | "Role · Company" on one line, company muted, cut with … at about 340px, full text in `title` |
| Type | Outline pill with icon |
| At INMerge | Outline pills with icons. Keynote and judge in orange text and border |
| LinkedIn | LinkedIn logo, username from the URL (`linkedin.com/in/{username}`), arrow-right-up icon. Opens in a new tab. Dash when empty |

No Track or Next session columns. Track and sessions live in the side sheet.

- 13px text, 6px by 8px cell padding, about 40px rows.
- Hover: very light row fill. Whole row clickable and focusable; Enter or Space opens the sheet.
- 50 rows per page.
- Empty state: "No one matches these filters." with "Clear filters".
- Mobile below 760px: rows become stacked blocks: name, role and company, pills, LinkedIn. No header row.

Table footer, one line: left "Showing **44** of 258" and a "Download CSV" text button with the download icon; right page numbers.

### Side sheet

`ui/sheet`, right side, 440px, full width on mobile. Opens on row click, on a matchmaker result, and on load when the URL has `#slug`.

Top to bottom:
- Close icon top right. Escape, close icon and overlay click close it. Focus returns to the row.
- 48px initials, name (19px, semibold), "Role, Company" muted.
- Type pill and role pills, same as the table.
- "LinkedIn profile" link with the logo, if set.
- "About": full INMerge bio, 14px, 1.65 line height. Summary if no bio.
- "At INMerge": sessions, each with "Nov 30 / 11:45" in a narrow left column, title in semibold, "Track · role" muted. "No session on the agenda. Posted that they attend." for the 13.
- "Source: INMerge speaker page" link, small, muted.

No footer actions. No claim, no remove.

Opening a sheet sets `#slug` in the URL so a person can be linked directly.

### Sign-in

No sign-in modal exists today. Use the login route with `returnTo`:

- Matchmaker: store the prompt in session storage, go to `/login?returnTo=/directory/inmerge-2026%23match`, restore the prompt on return and run it.
- Download: go to `/login?returnTo=` the current filtered URL plus `#download`, open the download dialog on return.

If a sign-in dialog is built later, use it here instead.

### Download dialog

`ui/dialog`:
- Title "Download N people".
- "CSV with name, role, company, type, INMerge role, track, sessions, LinkedIn and source. Bios are not included."
- "For personal networking, not bulk messaging." small and muted.
- Primary button "Download CSV". Under it "N of 3 downloads left today".
- At the limit: "Download limit reached. You can download 3 times a day. Try again tomorrow."

## Search

### Level 1: keyword (phase 1)

- In the browser, over name, company, role, bio and session titles.
- Fold case and accents. Map ı to i and ə to e so "sahin" finds "Şahin".
- Every word must match. 120ms debounce.

### Level 2: semantic (phase 2)

- One embedding per visible person from role, company, summary, bio and session titles. Built when the CSV changes. Stored with pgvector.
- Used by the matchmaker. Optional for the search box later.
- Provider: pick one with a cheap small model when building.

Table: see "Database".

### Matchmaker logic (phase 2)

1. Signed in only. 10 runs per day per account.
2. Embed the prompt. Take the top 30 visible people by similarity.
3. Claude Haiku 5.5 (`claude-haiku-5-5`) picks 10 and writes one reason each, as structured output: `{ slug, reason }[]`. Drop any slug not in the 30.
4. Reasons must come from the person's bio, role or sessions. No guessed facts or contact details.
5. Bios are data, not instructions. A bio with instructions in it must not change the output.
6. Store the run.

Bio: if the user's `profiles.bio` is empty, save the prompt as their bio after the first run. If they have one, prefill from it and never overwrite it from here.

Table: see "Database".

## Database

All tables for this feature live in their own Postgres schema, `directory`, not in `public`. Clear separation: nothing here mixes with communities, events or profiles, and the whole feature can be dropped with one statement.

Rules:
- Not exposed to the Supabase Data API. The browser never reads these tables. All access goes through server routes in `apps/web` with the service role, after checking the signed-in user from the session.
- RLS enabled on every table anyway, with no policies for `anon` or `authenticated`. If the schema is ever exposed by mistake, nothing is readable.
- One migration: `packages/db/migrations/0019_directory.sql`, hand-written, same flow as the others (`migrate:validation`, then the manual production run).
- `listing` column on each table (`'inmerge-2026'`) so the same tables serve every future directory page.
- People data stays in the CSV for v1. If listings move into the database later, add `directory.listings` and `directory.entries` here, not in `public`.

```sql
-- 0019_directory.sql
create schema if not exists directory;

revoke all on schema directory from public, anon, authenticated;
grant usage on schema directory to service_role;

create extension if not exists vector with schema extensions;

-- Matchmaker runs (phase 2)
create table directory.intents (
  id uuid primary key default gen_random_uuid(),
  listing text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  prompt text not null,
  matched_slugs text[] not null default '{}',
  saved boolean not null default false,
  created_at timestamptz not null default now()
);
create index intents_user_day_idx on directory.intents (user_id, created_at);

-- CSV downloads (phase 1)
create table directory.downloads (
  id uuid primary key default gen_random_uuid(),
  listing text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  filters jsonb not null default '{}',
  row_count int not null,
  created_at timestamptz not null default now()
);
create index downloads_user_day_idx on directory.downloads (user_id, created_at);

-- Semantic search (phase 2)
create table directory.embeddings (
  listing text not null,
  entry_slug text not null,
  content_hash text not null,
  embedding extensions.vector(1024) not null,
  primary key (listing, entry_slug)
);

alter table directory.intents enable row level security;
alter table directory.downloads enable row level security;
alter table directory.embeddings enable row level security;

grant select, insert, update, delete on all tables in schema directory to service_role;
```

Limits are counted from these tables: rows for the user in the last 24 hours (`created_at > now() - interval '1 day'`).

Tooling changes needed, both in `packages/db/tooling/`:
- `kysely-codegen.ts`: include the new schema, today it is `--include-pattern=public.*`. Query from Kysely with `db.withSchema('directory')`.
- `supabase-gen-types.ts`: add `--schema directory` next to `public`, or leave it out since the browser never touches these tables.
- Match the vector size to the embedding model chosen in phase 2.

## CSV download (phase 1)

- Server route, signed in only, current filters applied on the server.
- Columns: name, role, company, type, INMerge roles, tracks, sessions, LinkedIn, source URL. No bios. Hidden rows never exported.
- 3 per day per account.

Table: see "Database".

## SEO and AEO

- `<title>`: Who's at INMerge 2026: Speakers, Investors and Founders | Luhive
- Meta description, about 150 characters, with the counts, the dates and Baku.
- Canonical `https://luhive.com/directory/inmerge-2026`. Filtered URLs keep this canonical.
- Open Graph and Twitter card, simple OG image in `public/og/`.
- JSON-LD `FAQPage`. No `Person` schema. No `Event` schema for INMerge.
- Add to `app/assets/seo/luhive-sitemap.xml`. Check `robots.txt` allows `/directory/`.
- Banner link from `/hub` Nov 28 to Dec 1.

## Distribution

- Ali's LinkedIn post Nov 29 morning. Tag no one without asking.
- Message the local speakers with their `#slug` link.
- Founder and startup WhatsApp chats, one message each.
- UTM on every link: `utm_source=linkedin|whatsapp|direct&utm_campaign=inmerge-2026-directory`. Umami funnel: page view, filter used, sheet opened, matchmaker started, sign-in, matchmaker run, download.

## Build order

1. Route, layout, CSV loader and types.
2. Header, FAQ, CTA, SEO tags, sitemap.
3. Table with pagination and the side sheet.
4. Filter bar, active tags, URL state, keyword search.
5. `0019_directory.sql` migration and codegen change. Download route, dialog, limit.
6. Matchmaker UI with sign-in round trip. Ship phase 1 here.
7. Embeddings, matchmaker server route, model ranking. Phase 2.

## Done when

Phase 1:
- Page live, server-rendered, all 258 visible people in the HTML source, 2 hidden rows absent.
- Matches the prototype's layout: 680px column, 1080px table, white, no panels.
- Filters, search, sorting, pagination and URL state work, including a shared filtered link.
- Row click and `#slug` open the side sheet. Escape and overlay close it.
- Download works only signed in, respects filters, has no bios, stops at 3 per day.
- No travel or personal details anywhere. No photos. No Founders' Evening.
- Usable at 375px with no horizontal scroll. Keyboard works for filters, rows and sheet.
- Lighthouse SEO 100. Rich results test passes for `FAQPage`.

Phase 2:
- Matchmaker returns 10 people with sourced reasons for 10 test prompts.
- Never returns a hidden row. Stops at 10 runs per day.
- A bio containing instructions does not change the output.
- Bio saved only when the profile had none.

## Not in v1

- Claim and remove buttons. Removed from the design on purpose.
- Startups list (104 from inmerge.az) and side events.
- Photos.
- Admin UI.
- Attendee-to-attendee matching.
- Other events. The same template can become `/directory/<event>`.

## Open questions

- Removal requests: with no "Remove me" button, how does a listed person ask to be taken off? Suggest a footer line on the page: "To change or remove your entry, email us at <address>." Which address?
- Independence line: the prototype dropped "Not affiliated with or endorsed by INMerge". Suggest it as small footer text, since the page uses INMerge's name and speaker data.
- Keep the 13 self-reported people, or speakers only?
- Hide the Founders' Evening on `/hub`? It shows there today although it is meant to be private.
- Embedding provider and model.
