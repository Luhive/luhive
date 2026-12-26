# White label playbook

How to give a community its own site on its own address, from the first question to the
handover. Written after the first club (`ase.luhive.com`, 23-24 December 2026).

- **This file:** how to set up and run a club, and what went wrong before.
- **[white-label-club-sites.md](white-label-club-sites.md):** how the feature is built and why.
- **`docs/private/`** (ignored by git, only on Ali's Mac): customer details, ids, scripts.

**This repo is public.** Never put customer names of people, emails, prices, photos, invite links,
record ids or unfixed security problems here.

## How to keep this file useful

1. Read it from top to bottom before starting a club.
2. When something surprises you, add a row to [Problems we hit](#9-problems-we-hit) the same day:
   what we saw, why, and what to do now.
3. If a checklist step would have caught it, add the step too. If code can catch it, write a test
   and say so in the row.
4. After each launch, add a line to the [Change log](#12-change-log) and remove advice that is no
   longer true.

---

## 1. The short version

A new club normally needs **no code and no deploy**. It is one community, one `club_sites` row,
some files, and three settings outside the repo.

| # | Step | Where | Who |
|---|---|---|---|
| 1 | Collect content and decisions ([section 2](#2-ask-before-starting)) | Chat with the club | Ali |
| 2 | Create the community, hidden | Production database | Agent, with Ali's OK |
| 3 | Preview locally with the real content | Validation database | Agent |
| 4 | DNS, then Azure, then the login redirect ([section 4](#4-address-setup)) | Cloudflare, Azure, Supabase | Ali and agent |
| 5 | Insert the `club_sites` row as `draft`, add photos | Production database | Agent, with Ali's OK |
| 6 | Test on the real address ([section 6](#6-test-on-the-real-address)) | Phones and desktop | Ali and agent |
| 7 | Show the "before live" list to Ali, get his yes ([section 7](#7-go-live)) | Chat | Agent |
| 8 | Status `live`, hub on, ownership, guide by email ([section 8](#8-handover)) | Production, mail service | Agent |

You need code only for what the data cannot express: see [section 10](#10-known-limits).

---

## 2. Ask before starting

Ask all of it in one message. Most delays with the first club came from choices nobody had put
to Ali as a question.

**Content**

- [ ] Club name, exactly as members write it, and the page headline (they can differ)
- [ ] Tagline, up to three short "values", and the section texts. The club confirms every claim
      ("every week", "tables of 5-7")
- [ ] Logo that still works in a small circle: head and shoulders with space around them, not a tight crop
- [ ] Main picture (portrait or illustration)
- [ ] Colours, or a prototype to take them from
- [ ] Instagram link, and WhatsApp group link: may it be public? Anyone who sees it can join
- [ ] 6 or more meetup photos, each with a caption and date, or none. Never invent them
- [ ] **Do the people in the photos agree? Is anyone under 18?** Without a parent's agreement, leave the photo out
- [ ] Next events: title, start and end, place, seats, registration deadline, cover

**Decisions**

| Question | Options | Note |
|---|---|---|
| Look | `club` (a landing page) or `deck` (photo cards, for a community with past events and good photos) | [Section 3.5](#35-the-deck-look). Another look needs code |
| Address | `<name>.luhive.com` | Settle it before it goes in an Instagram bio or on paper. Prefer a name members already use. Plain letters only |
| On the Luhive hub? | Yes or no (`communities.is_show`) | Also decides whether event pages show the attendee list |
| Who is the owner? | Their Luhive account email | They must sign up first. Only the owner can invite admins |
| Paid events? | Yes or no | Who takes the money, and what the guest is told to do |
| Join questions? | Up to 10, optional | Off by default, asked once after joining |
| Languages | Any of English, Azerbaijani, Russian, and which one is the default | [Section 3.6](#36-languages). `club` has English words in its own sections. Event pages stay in English. Tell the club |
| Is it already a community on Luhive? | Yes or no | If yes, keep its slug and skip [section 3.1](#31-community). Going live moves its members to the new address, where they log in once more |
| When does the next event happen? | Date | If it is before launch, take sign-ups on the normal Luhive page meanwhile |

"5-ci gün 00:00" can mean two different nights. Always repeat a deadline back as "end of Friday 25 December".

---

## 3. Create the club

Every write to production needs Ali's OK. Scripts must refuse to run on the wrong database and
refuse to run twice. The scripts used for the first club are in `docs/private/white-label-scripts/`.

### 3.1 Community

**The community is already on Luhive?** Do not create or change anything here. Read its row, events and
photos from production, and start at [section 3.3](#33-the-site-row). `draft` leaves luhive.com as it is.

`communities`: `slug`, `name`, `tagline`, `description`, `logo_url`, `social_links`
(`instagram`, `whatsapp`), `created_by`, and `is_show = false` while testing. Add the matching
`community_members` row with role `owner`.

- Fill `tagline` and `description`, or the Luhive page shows placeholder text.
- Use the same slug as the subdomain. It is not required, but it is easier to follow.
- Logo, WhatsApp and Instagram come from the community, not from the club site. The logo is also
  the browser tab icon, and changes when the owner changes it.

### 3.2 Events

Create them in the dashboard when you can. That also tests the owner's screens.

- Publishing from the dashboard emails every member. A database insert does not.
- By script, leave `custom_questions` as `null` or a full object
  (`{"phone":{"enabled":true,"required":true},"custom":[]}`). The column default blocks registration
  with "Please fill in all required fields".
- Do not name an event like a Luhive page (`login`, `hub`, `app`...). It works, but keeps the long
  `/c/<slug>/...` address. The list is `LUHIVE_SEGMENTS`.
- **Paid event:** set `settings.features.paid_ticketing = true` on the community (merge it into the
  settings, do not replace them), then `price_minor` (2000 means 20.00), `currency`,
  `is_approve_required = false`, and a row in `event_payment_instructions`. Change the price only
  while there are no registrations.

How a paid event works today: the guest registers, sees the instructions, can upload a receipt, and
the host clicks **Mark as paid**. That confirms the seat and sends the ticket. Unpaid people do not take
a seat, so more people than seats can register. There is no cash-at-the-door option.
**Read the instructions as the guest:** if they say "we will contact you on WhatsApp", the owner must know
that this is their job, and the event must require a phone number.

### 3.3 The site row

```sql
INSERT INTO public.club_sites (community_id, hostname, status, template, content)
VALUES ('<community id>', '<name>.luhive.com', 'draft', 'club', '<content json>');
```

`content` fields, all optional except `name`. Schema: `model/club-content-schema.ts`.

| Field | Limit |
|---|---|
| `name` | 120 characters. The big headline. `\n` breaks the line in `deck` |
| `shortName` | 40. For the header and tab titles, when the community's own name is long |
| `language` | `en` (default), `az` or `ru`. What every new visitor sees |
| `languages` | The ones a visitor can choose. With two or more, the header shows a language button |
| `photoAlts` | Photo id → description, 300. Replaces the stored one, so it can be translated |
| `tagline` | 400 |
| `seo` | `title` 70, `description` 300, `alternateNames` up to 10. [Section 3.7](#37-search-and-ai-assistants) |
| `isWhatsappHidden` | `true` keeps WhatsApp group links off the site and out of its page source, without touching the community |
| `heroImageUrl` | `https://` only. Also the picture in link previews. In `deck` it is only that |
| `theme` | `background`, `surface`, `ink`, `muted`, `primary`, `accent`, each `#RRGGBB` |
| `values` | Up to 3: `icon` (`chat`, `cards`, `heart`), `title` 120, `text` 300 |
| `events`, `pastEvents`, `gallery` | `title` 120, `text` 400. `pastEvents` is only in `deck` |
| `stats` | Turns on the numbers in `deck`. `{}` is enough; `title` and `text` are optional |
| `deck` | [Section 3.5](#35-the-deck-look) |

- **One invalid field drops the whole content** to the community's own name, description and logo.
  Only `shortName`, `language`, `languages` and `isWhatsappHidden` stay. The page still opens, so this looks like "my texts
  disappeared". Look for `Invalid club site content` in the logs.
- Buttons put white text on `primary`. Check the contrast.
- Sections without data hide themselves. A missing photo section means there are no photo rows, not a bug.
- Changes appear within 60 seconds, without a deploy.

### 3.4 Photos

Files go to the public bucket `club-site-photos`, rows to `club_site_photos`. There is no upload page,
and the owner cannot change photos.

1. Shrink to 1600 px on the long side and re-encode as JPEG. Check that no location data is left.
2. Upload to `<random uuid>/<random uuid>.jpg`. Anyone with the link can open a file.
3. Insert rows with `alt` (required), `width` and `height` of the real file, `sort_order`, and
   `caption` and `taken_on` only when the club gave them.
4. `sort_order` 0 is the large tile, so use a wide group photo. The grid fills itself for 1 to 24 photos.
5. The page shows the day and month of `taken_on` without the year. Old photos can look recent.
6. Look at every photo at full size for children and for people at the edge.

To remove a photo: save the rows, delete the row **and the file**, then open the old link. The cache can keep
serving it for a short time. Deleting only the row leaves the picture public.

### 3.5 The deck look

`template = 'deck'`: every picture is a card in somebody's hand. Next event, past events, a wheel of
photos, and a last card for the visitor. **It works without `content.deck`**: past events come from the
database, and the cards from the club's photos. `content.deck` adds what a person has to choose:

| Field | What it does |
|---|---|
| `hero` | Up to 7 cards: `photoId`, `label` in the bubble, `tone`, `isLabelPinned` (always shown), `focusX`, `eventSlug` (where a click goes) |
| `stories` | One per past event, by `eventSlug`: short `title`, `text`, `label`, `tone`, up to 5 `cards` (a photo, or `words` on a colour), `results`. `isFeatured` gives the large panel |
| `gallery` | Which photos are in the wheel, in order. Without it, all of them |
| `closing` | `title`, `text`, `label`, up to 4 `drawings`: `idea`, `team`, `prototype`, `stage` |

- `tone`: `primary` and `accent` follow the theme, `green`, `red` and `ink` are fixed.
- `focusX` is the part of a wide photo that stays visible: 0 left, 100 right.
- `photoId` is `club_site_photos.id`, so choose the ids yourself before inserting. A deleted photo
  disappears from every card, nothing breaks.
- Do not write the date in a story's `text`. The page adds it from the event.
- The page shows the featured event and the 4 newest others. A new event moves there by itself when it ends.
- **Numbers** (`stats`) are off until the club wants them, because views are otherwise only in the dashboard:
  members, finished events (own and co-hosted), visits to the pages of its own events, and visits to its
  certificates. They are live totals. Repeated visits count again, so do not call them people.
- A number that is zero is left out, and the section needs two numbers. In the hall one dot is one member, up
  to 240.
- Only the featured story shows `results`, and with 3 or more cards it does not show its `label`. The others
  show the event's cover with their first 2 cards.
- The wheel needs at least 3 photos, or its whole section is left out.
- 24 photos at most, 1200 px is enough: the widest card is 510 px, on a 2560 px screen.
- A featured event is only found among the 24 newest finished events. A club with many events has to feature
  a newer one from time to time.
- On a phone only the labels with `isLabelPinned` are seen, and only 5 of the 7 hero cards.
- To check it with a screenshot tool, turn on reduced motion and scroll first. Cards and labels wait until
  they are on the screen.
- The Browser pane pauses a page that is behind something, and then cards look stuck. Test motion in a
  browser that is really painting.

### 3.6 Languages

```json
{ "language": "az", "languages": ["az", "en", "ru"], "tagline": { "az": "…", "en": "…", "ru": "…" } }
```

- Every text is one string for all languages, or one per language. A missing translation shows the default one.
- New visitors get `language`, whatever their browser says. The choice is remembered for a year.
- The default language is at `<name>.luhive.com/`, the others at `/en`, `/ru`. The club can share these links, and search
  engines list each one. Settle the default before launch: changing it later moves pages that Google already knows.
- Event, login and other pages have one address and follow the choice.
- The home page, join window, login, sign-up and account menu follow the choice.
- **Deploy first, then change the content.** Older code rejects translated texts and shows the club without its content.
- Look at 320 and 375 px in every language. Russian is the longest.
- Have the club read the translations.

### 3.7 Search and AI assistants

```json
{ "seo": { "title": "…", "description": "…", "alternateNames": ["full name", "abbreviation"] } }
```

Sitemap, `robots.txt`, language links, previews and structured data are automatic. The words are not:

- **Title:** what the club is and where, in the words people search with, then its name. A slogan finds nobody.
- **Description:** what, for whom, where, how often, and what it costs. Only facts the club confirmed.
- **Alternate names:** the official name, abbreviations and other spellings.
- Assistants repeat what the page says in text. If the city or who can join is missing from the page, they cannot say it.

After the status is `live`:

1. Google Search Console, the luhive.com domain property: Sitemaps, add `https://<name>.luhive.com/sitemap.xml`. Then
   URL inspection of `https://<name>.luhive.com/`, Request indexing.
2. Bing Webmaster Tools: add the club's address (import from Search Console), add the same sitemap.
3. From `apps/web`: `pnpm indexnow <name>.luhive.com`, look at the list, then again with `--submit`. New and edited
   events are sent automatically from then on (`event-search-notice.server.ts`).
4. Check an event in Google's Rich Results Test.
5. Ask the club to link its address from the Instagram bio, its university or partner pages, and Google Business Profile
   if it has a place. Links from other sites are what new addresses lack.
6. After two weeks, look at Search Console, and ask ChatGPT, Claude and Perplexity the questions a visitor would ask.

Nobody can promise a position or an answer. New addresses usually take days to weeks.

---

## 4. Address setup

**The order matters. Do not open or look up the new address before step 2 is done**, not even to test it.
DNS servers remember "not found" for up to 30 minutes, and then nobody on that network can open it.

To see if a name is free, look in the Cloudflare DNS list instead of the browser.

**1. Read the values**

```sh
G=luhive-prod-ne
az containerapp show -n web -g $G -o json --query \
  "{target:properties.configuration.ingress.fqdn, verify:properties.customDomainVerificationId, domains:properties.configuration.ingress.customDomains[].name}"
```

**2. Cloudflare**, luhive.com, DNS, Records (by Ali, the agent has no DNS access)

| Type | Name | Content | Proxy |
|---|---|---|---|
| TXT | `asuid.<name>` | `verify` from step 1 | Not applicable |
| CNAME | `<name>` | `target` from step 1 | Proxied (orange cloud) |

**3. Supabase**, production project, Authentication, URL Configuration, Redirect URLs (by Ali):
add `https://<name>.luhive.com/**`. Leave the Site URL and other entries alone. Without this, Google login
returns people to luhive.com.

**4. Azure.** Ask Cloudflare's own server, so that no other cache is touched, then bind with the existing
certificate, which covers `*.luhive.com`:

```sh
N=<name>; NS=$(dig +short NS luhive.com | head -1)
dig +short TXT asuid.$N.luhive.com @$NS; dig +short $N.luhive.com @$NS   # both must answer

E=$(az containerapp show -n web -g $G --query "properties.managedEnvironmentId" -o tsv | awk -F/ '{print $NF}')
CERT=$(az containerapp env certificate list -n $E -g $G --query "[?name=='luhive-origin'].id" -o tsv)
az containerapp hostname add  -n web -g $G --hostname $N.luhive.com
az containerapp hostname bind -n web -g $G --hostname $N.luhive.com --environment $E --certificate "$CERT"
```

**5. Check it without your own DNS**

```sh
IP=$(dig +short $N.luhive.com @$NS | head -1)
curl -sI --resolve $N.luhive.com:443:$IP https://$N.luhive.com/
```

Expect `200`, and `x-robots-tag: noindex` while the site is a draft.

**If someone sees `ERR_NAME_NOT_RESOLVED`:** compare `dig <address> @1.1.1.1`, `@8.8.8.8` and the
Cloudflare server. If only some fail, it is an old "not found" answer. Wait, or test on another network.
A phone on the same Wi-Fi has the same problem.

---

## 5. How the address behaves

| Open | Result |
|---|---|
| `<club>/`, `/events`, `/<event>`, `/<event>/register` | Club pages, no `/c/<slug>` |
| `<club>/c/<slug>/...` | Redirects to the short address |
| `<club>/dashboard/...`, `/hub`, other communities | Dashboard and other communities go to luhive.com, `/hub` goes to the club's home |
| `luhive.com/c/<slug>` and its events | Redirects to the club's address, so hub cards, emails and old links work |
| Admin and collaboration invites | Stay on luhive.com |

- **Two logins.** luhive.com and the club's address keep separate sessions for the same account. An owner may
  have to log in twice. Tell them.
- **One rule for links.** Public links go through `toPublicUrl` (dashboard) or `toClubPath` (club pages).
  Never build `luhive.com/c/...` by hand.
- **Status:** `draft` works for anyone with the link but is hidden from search engines, and luhive.com and the
  dashboard keep using luhive.com links. `live` is public, and from then on luhive.com sends the community's
  visitors here. `off` sends visitors to luhive.com. A change takes up to 60 seconds.
- **While in draft,** links in emails open on luhive.com, where a tester has a separate login.

---

## 6. Test on the real address

Automatic checks do not replace this. Use test accounts, and remove them afterwards. Test sign-ups on
production send real emails and take real seats.

- [ ] New person joins by email code and sees the member state
- [ ] **Google login returns to the club's address.** Only a person can test this. It was never confirmed for the first club
- [ ] **Open the link from an Instagram message.** Google is blocked there, email must work. Most visitors come this way. Also never confirmed
- [ ] Register for an event, get the email, open its links
- [ ] Open an emailed event invitation, and accept it
- [ ] Paid event: register, see the instructions, upload a receipt, Mark as paid, get the ticket
- [ ] Owner opens the dashboard and sees the member, registration and visit
- [ ] Browser tab titles, tab icon, copied links and link previews show the club, with the short address
- [ ] 360 px, 375 px and desktop: no text wrapping in buttons, no sideways scrolling, the logo is not cut
- [ ] Azerbaijani letters (ə ğ ı ş ç ö ü) use the real font
- [ ] luhive.com still works: home, hub, login, one other community, its events

---

## 7. Go live

**Never say "live" without this list.** The first launch missed the photos and the hub because the agent
had chosen to hold them back and did not ask again. Send Ali each line with its real state:

- [ ] **Different from the local preview:** photos, texts, events, colours. Compare the rows, not your memory
- [ ] **Hidden:** `is_show`, site status, sections without data
- [ ] **Unconfirmed:** captions, dates, claims, people's agreement
- [ ] **Not tested,** in plain words
- [ ] **Search:** `seo` texts confirmed by the club, submission steps of [section 3.7](#37-search-and-ai-assistants) planned
- [ ] **Every place that shows or links to the club:** hub cards, dashboard links and copy buttons, emails,
      link previews, Instagram bio, the WhatsApp group

After his yes:

```sql
UPDATE public.club_sites  SET status = 'live'  WHERE hostname = '<name>.luhive.com';
UPDATE public.communities SET is_show = true   WHERE slug = '<slug>';   -- only if he wants it on the hub
```

Then check that `x-robots-tag: noindex` is gone and that the hub opens the club's address.

---

## 8. Handover

1. The owner signs up on Luhive with their own email. Check that the account exists and is confirmed.
2. Change ownership **in this order**: add them as a member with role `owner`, set
   `communities.created_by` to them, set the old owner to `admin`. Check both tables. A role alone is not
   enough, because `created_by` decides who can invite admins.
3. Send the guide in their language from the mail service (`ali@news.luhive.com`), not from the web app.
   Start from `club-owner-guide` in the LuhiveMailService folder. Check every button name against the dashboard first.
4. The guide must cover: use a computer for the dashboard, the two logins, each menu item, who contacts guests
   about payment, Mark as paid, the QR scanner on the day (use a phone), creating an event, and what only Luhive can change.
5. Ask them to confirm that the email arrived. "Sent" does not mean it reached the inbox.

**What the owner can change alone:** name, logo, description, social links, events, announcements, join
questions, admins. **Only we can change:** photos, captions, page texts, colours, main picture, address.

---

## 9. Problems we hit

Newest at the bottom. Add yours.

| What we saw | Why | Do this |
|---|---|---|
| Address "not found" on Mac and phone for 30 minutes | It was looked up before the DNS record existed | Follow the order in section 4 |
| "Where are the pictures?" after launch | They were held back for consent, and nobody asked again | Section 7 list before saying "live" |
| Event missing from the hub | The community was created with `is_show = false` for testing | Ask in section 2, show in section 7 |
| `/c/<slug>` visible on the club's own address | The original plan reused Luhive's paths and this was not raised | Fixed in code. Raise visible side effects of a plan early |
| Dashboard still copied luhive.com links | Only the club's own pages were checked | Fixed with `toPublicUrl`. Search every link builder when addresses change |
| Child visible in two photos, one only at the edge | Photos were judged from small previews | Look at full size, get a parent's agreement first |
| Logo cut off in the header circle | The source file was cropped too tightly | Ask for a logo with space around it |
| Button text wrapped on phones | Only tested at 375 px, with little space left | Check 360 px too |
| Captions and dates that may be untrue went public | Copied from the prototype | Publish only what the club gave |
| "Event Not Found" as the tab title on a short address | Page titles look for a route id, and the short pages have new ids | Fixed. Check titles and previews after any route change |
| Registration failed with "fill in all required fields" | Test event used the database default for `custom_questions` | Section 3.2 |
| Guests were promised a WhatsApp message nobody had planned | The payment text and the owner's guide were written separately | Read payment text as the guest, then tell the owner |
| Cash at the door confirmed people before they paid | It was built into every paid event | Removed for everyone |
| 10 minutes to publish | Database tests ran on every change, and twice for `development` | Website-only changes skip them: about 5.5 minutes now |
| A stop command killed other apps' processes | `pkill` with a wide pattern | Stop only what you started, by its own id |
| Local club address redirects in a loop | `APP_URL` was not set | `APP_URL=http://localhost:<port>` |
| Node scripts cannot open `english.localhost` | Only browsers resolve it | Request `localhost`, or map the name in the script |
| A draft would have moved a real community's visitors to an untested address | Any status except `off` redirected luhive.com. The first club was new, so nobody noticed | Fixed: only `live` redirects |
| Search engines were sent to luhive.com from a club address | `robots.txt` and the sitemap were static files, the same on every address | Fixed: they answer by hostname. Open them on a new club address |
| Every page works but the design was "not finished" | Parts of the prototype were left for a later stage | Show the full page with real content before calling a design done |

---

## 10. Known limits

Check these against what you promise a new club.

- Two looks, `club` and `deck`. `club` has English labels, British dates, Geologica and Inter. `deck` has English,
  Azerbaijani or Russian labels and dates, and Albert Sans (Onest for Cyrillic). Another language or look needs code.
- Event pages are shared with Luhive and are in English for every club. So are emails, with their login codes.
- Event titles and descriptions stay as the organiser wrote them.
- Only `*.luhive.com`. A club's own domain needs its own certificate and DNS plan, and has not been tried.
- Emails carry Luhive's name. Their links start on luhive.com and redirect.
- The Google sign-in screen shows Luhive or Supabase, not the club.
- An address that matches no page shows Luhive's 404. Login and sign-up tab titles say Luhive.
- Draft events are a 404 for everyone, including their owner. Preview them in the event form.
- Paid event pages can show a price as `20,00 ₼` first and `AZN 20.00` after loading.

---

## 11. Changing the code

- Commit on `development`, test everything locally on a **production build**, then one pull request to `main`.
  Merging publishes to luhive.com, so it needs Ali's OK.
- Build and serve against validation. Add a `club_sites` row there with a `*.localhost` hostname and open
  `http://<name>.localhost:<port>`.
- Migrations: validation first, then production by hand with Ali's OK. The code must work before the table
  exists. See `packages/db/README.md`.
- If new code and a stricter database rule belong together, publish the code first, wait until it is live, then run the rule.
- A new top-level page must be added to `LUHIVE_SEGMENTS`. A test fails if you forget.
- After any change to registration, links or routes, run every registration path on **both** luhive.com and a
  club address: free, approval, paid, email code, invite, hackathon team, cancel, approve, reject, check-in.

**If something breaks**

- Only the club: set its status to `off`.
- luhive.com too: go back to the previous revision of the `web` app in Azure.
- Wrong data: restore it from the copy you saved before the change. Always save one.

---

## 12. Change log

| Date | Club | What changed here |
|---|---|---|
| 24 December 2026 | First club | First version |
| 25 December 2026 | Second club | The `deck` look, Azerbaijani, clubs that are already on Luhive, `draft` no longer changes luhive.com |
