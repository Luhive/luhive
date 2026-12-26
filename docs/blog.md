# Blog

"The Afterparty": recaps, stories and guides, written by the Luhive team, in English and Azerbaijani.

| | English (default) | Azerbaijani |
| --- | --- | --- |
| List | `/blog` | `/az/blog` |
| One category | `/blog?category=guide` | `/az/blog?category=guide` |
| Post | `/blog/<slug>` | `/az/blog/<slug>` |

Only the blog has the `/az` prefix. A post may exist in one language only: the other address then answers
404 and is not linked anywhere.

The name and the line under it are in `apps/web/app/modules/blog/model/blog-name.ts`, and nowhere else in
the code.

## Categories

Every post has exactly one.

| `category` | On the page | For | Large date |
| --- | --- | --- | --- |
| `recap` | Recaps, "Tədbirdən qalanlar" | What happened at one event | `eventDate` |
| `story` | Stories, "Hekayələr" | A person, a community, an idea | `publishedOn` |
| `guide` | Guides, "Bələdçilər" | How to do something | `publishedOn` |

The category is not in the address of a post, so changing it breaks no link. The filter shows only the
categories that have a post in that language, and does not show at all while there is only one. A
filtered list has the plain list as its canonical address.

## Add a post

The repository is public. Commit no attendee lists, no member data and nothing a person has not agreed to
publish. A draft is hidden on luhive.com, but its text and photos can still be read on GitHub, and its
photos open on luhive.com for anyone who knows their address.

1. **Choose the slug**, for example `grok-bot-baku-meetup`: small Latin letters, digits and hyphens. It is
   the address in both languages. Do not change it after publishing.
2. **Copy a sample** in `apps/web/app/modules/blog/content/` to `<slug>.ts` in the same folder and fill in
   the fields below: `sample-recap.ts` for a recap, `sample-guide.ts` for a story or a guide.
3. **Put the photos** in `apps/web/public/blog-photos/<slug>/`. A story or a guide may have none.
4. **Look at it** with `pnpm dev` at `http://localhost:5173/blog/<slug>`. Drafts show there with a "Draft" label.
5. **Publish**: set `status: "published"` and `publishedOn`, run `pnpm typecheck` and `pnpm test`, and
   open a pull request. The post goes live with the next release, not on the day in `publishedOn`.

When a published post changes, set `updatedOn`. Search engines read it as the last change, so do not set
it for anything a reader would not notice.

Leave the two samples drafts. A test checks this.

## Fields

Facts, once per post:

| Field | Recap | Story, guide | What it is |
| --- | --- | --- | --- |
| `category` | yes | yes | `"recap"`, `"story"` or `"guide"` |
| `status` | yes | yes | `"draft"` or `"published"` |
| `eventDate` | yes | not allowed | `"2026-12-25"` |
| `publishedOn` | when published | yes | `"2026-12-28"`. For a draft, the planned day. For a recap, not before the event |
| `updatedOn` | no | no | The day a published post changed |
| `author` | yes | yes | Name of the person who wrote it |
| `community` | yes | no | `{ slug, name }`. `slug` is the part after `/c/` |
| `eventSlug` | no | not allowed | The part after `/c/<community>/`. Leave out when the event was not run on Luhive |
| `cover` | yes | no | A photo: `{ file, width, height, alt: { en, az }, caption?: { en, az } }` |
| `photos` | no | no | More photos, with the same fields. They need a `cover` |

Words, in `text.en` and `text.az` (at least one of them):

| Field | Recap | Story, guide | What it is |
| --- | --- | --- | --- |
| `title` | yes | yes | At most 90 characters |
| `shortSummary` | yes | yes | One line, at most 160 characters, for the list, search results and share previews |
| `summary` | yes | no | Two sentences at the top of the post, at most 500 characters. Without it, `shortSummary` stands there |
| `body` | no | yes | Paragraphs with an empty line between them. A line that starts with `## ` is a heading. No links, lists or bold |
| `takeaways` | no | no | 3 to 5 sentences |
| `place` | yes | not allowed | Venue and city |
| `speakers` | no | not allowed | `[{ name, role? }]` |
| `fromTheRoom` | no | not allowed | One small true detail only somebody who was there would know |

"no" means it can be left out. A section without content does not show. A photo needs `alt` in every
language the post has. A misspelled or missing field fails `pnpm typecheck` or `pnpm test`.

The list shows the newest large date first.

The button at the end is not a field: it opens the next event the hub shows for the post's community, or the
community page when nothing is planned. A post without a community leads to the hub.

## Photos

- JPG, 1600 pixels wide (a tall photo: 1200 wide), at most 500 KB each.
- The cover is wide, 3:2, for example 1600 × 1067, and at least 1200 pixels wide.
- Names such as `cover.jpg` and `photo-1.jpg`: small letters, digits and hyphens.
- Export without metadata, because it can hold the location. <https://squoosh.app> resizes a photo and
  removes the metadata in the browser, without uploading it.

`pnpm test` checks the size, the metadata and that the numbers in the file match the photo. Every photo in
`blog-photos` must be used by a post.

A post without photos is shared with the general picture of Luhive.

## What happens after publishing

- `/hub` shows the three newest posts of all categories.
- A recap is also linked from its community page and its event page. The event page matches on
  `community.slug` and `eventSlug`, so `community` must be the event's host.
- The sitemap lists the post and the list in each language, with their last change.
- While nothing is published, `/blog` shows an empty state, is `noindex`, is not in the sitemap, and
  nothing links to it.
- The home page of a club with its own address (`ase.luhive.com`) does not link to recaps. Its event pages do.

## Code

`apps/web/app/modules/blog/`: `content/` the posts, `model/blog-schema.ts` the fields and their checks,
`model/blog-labels.ts` the words of the page in both languages, `model/blog-meta.ts` and
`model/blog-seo.ts` the tags and the `BlogPosting` data, `data/blog-repo.server.ts` which posts are visible.
The pages are `app/routes/web/blog.tsx` and `blog-post.tsx`, each with an `-az` file.
