# Event recaps

Short recaps of local events, written by the Luhive team, in English and Azerbaijani.

| | English (default) | Azerbaijani |
| --- | --- | --- |
| List | `/recaps` | `/az/recaps` |
| Recap | `/recaps/<slug>` | `/az/recaps/<slug>` |

Only recaps have the `/az` prefix. A recap may exist in one language only: the other address then answers
404 and is not linked anywhere.

## Add a recap

The repository is public. Commit no attendee lists, no member data and nothing a person has not agreed to
publish. A draft is hidden on luhive.com, but its text and photos can still be read on GitHub, and its
photos open on luhive.com for anyone who knows their address.

1. **Choose the slug**, for example `grok-bot-baku-meetup`: small Latin letters, digits and hyphens. It is
   the address in both languages. Do not change it after publishing.
2. **Copy** `apps/web/app/modules/recaps/content/sample-recap.ts` to
   `apps/web/app/modules/recaps/content/<slug>.ts` and fill in the fields below.
3. **Put the photos** in `apps/web/public/recap-photos/<slug>/`.
4. **Look at it** with `pnpm dev` at `http://localhost:5173/recaps/<slug>`. Drafts show there with a "Draft" label.
5. **Publish**: set `status: "published"` and `publishedOn`, run `pnpm typecheck` and `pnpm test`, and
   open a pull request. The recap goes live with the next release.

When a published recap changes, set `updatedOn`. Search engines read it as the last change, so do not set
it for anything a reader would not notice.

Leave `sample-recap.ts` a draft. A test checks this.

## Photos

- JPG, 1600 pixels wide (a tall photo: 1200 wide), at most 500 KB each.
- The cover is wide, 3:2, for example 1600 × 1067, and at least 1200 pixels wide. Wide screens cut a little
  off its top and bottom, so keep faces near the middle.
- Names such as `cover.jpg` and `photo-1.jpg`: small letters, digits and hyphens.
- Export without metadata, because it can hold the location. <https://squoosh.app> resizes a photo and
  removes the metadata in the browser, without uploading it.

`pnpm test` checks the size, the metadata and that the numbers in the file match the photo. Every photo in
the folder must be used.

## Fields

Facts, once per recap:

| Field | Needed | What it is |
| --- | --- | --- |
| `status` | yes | `"draft"` or `"published"` |
| `eventDate` | yes | `"2026-12-25"`. The list shows the newest event first |
| `publishedOn` | when published | `"2026-12-28"`, not before the event |
| `updatedOn` | no | The day a published recap changed |
| `author` | yes | Name of the person who wrote it |
| `community` | yes | `{ slug, name }`. `slug` is the part after `/c/` |
| `eventSlug` | no | The part after `/c/<community>/`. Leave out when the event was not run on Luhive |
| `cover` | yes | A photo: `{ file, width, height, alt: { en, az }, caption?: { en, az } }` |
| `photos` | no | More photos, with the same fields |

Words, in `text.en` and `text.az` (at least one of them):

| Field | Needed | What it is |
| --- | --- | --- |
| `title` | yes | At most 90 characters |
| `shortSummary` | yes | One line, at most 160 characters, for the list, search results and share previews |
| `summary` | yes | Two sentences at the top of the recap, at most 500 characters |
| `place` | yes | Venue and city |
| `speakers` | no | `[{ name, role? }]` |
| `takeaways` | no | 3 to 5 sentences |
| `body` | no | Paragraphs with an empty line between them. A line that starts with `## ` is a heading. No links or bold |
| `fromTheRoom` | no | One small true detail only somebody who was there would know |

A section without content does not show. A photo needs `alt` in every language the recap has. A misspelled
or missing field fails `pnpm typecheck` or `pnpm test`.

The button at the end is not a field: it opens the next event the hub shows for this community, or the community
page when nothing is planned.

## What happens after publishing

- `/hub` shows the three newest recaps, and the community page and the event page link to theirs. The
  event page matches on `community.slug` and `eventSlug`, so `community` must be the event's host.
- The sitemap lists the recap and the list in each language, with their last change.
- While nothing is published, `/recaps` shows an empty state, is `noindex`, is not in the sitemap, and
  nothing links to it.
- The home page of a club with its own address (`ase.luhive.com`) does not link to recaps. Its event pages do.

## Code

`apps/web/app/modules/recaps/`: `content/` the recaps, `model/recap-schema.ts` the fields and their checks,
`model/recap-labels.ts` the words of the page in both languages, `model/recap-meta.ts` and
`model/recap-seo.ts` the tags and the `Article` data, `data/recap-repo.server.ts` which recaps are visible.
The pages are `app/routes/web/recaps.tsx` and `recap-detail.tsx`, each with an `-az` file.
