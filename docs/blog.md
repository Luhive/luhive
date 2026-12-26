# Blog

Short recaps of local events, written by the Luhive team, in English and Azerbaijani.

| | English (default) | Azerbaijani |
| --- | --- | --- |
| List | `/blog` | `/az/blog` |
| Post | `/blog/<slug>` | `/az/blog/<slug>` |

Only the blog and its newsletter have the `/az` prefix. A post may exist in one language only: the other address then answers
404 and is not linked anywhere.

## Add a post

Every post is a recap of one event.

The repository is public. Commit no attendee lists, no member data and nothing a person has not agreed to
publish. A draft is hidden on luhive.com, but its text and photos can still be read on GitHub, and its
photos open on luhive.com for anyone who knows their address.

1. **Choose the slug**, for example `grok-bot-baku-meetup`: small Latin letters, digits and hyphens. It is
   the address in both languages. Do not change it after publishing.
2. **Copy** `apps/web/app/modules/blog/content/sample-recap.ts` to
   `apps/web/app/modules/blog/content/<slug>.ts` and fill in the fields below.
3. **Put the photos** in `apps/web/public/blog-photos/<slug>/`.
4. **Look at it** with `pnpm dev` at `http://localhost:5173/blog/<slug>`. Drafts show there, without a label.
5. **Publish**: set `status: "published"` and `publishedOn`, run `pnpm typecheck` and `pnpm test`, and
   open a pull request. The post goes live with the next release, not on the day in `publishedOn`.

When a published post changes, set `updatedOn`. Search engines read it as the last change, so do not set
it for anything a reader would not notice.

Leave `sample-recap.ts` a draft. A test checks this.

## Photos

- JPG, 1600 pixels wide (a tall photo: 1200 wide), at most 500 KB each.
- The cover is wide, 3:2, for example 1600 × 1067, and at least 1200 pixels wide.
- Names such as `cover.jpg` and `photo-1.jpg`: small letters, digits and hyphens.
- Export without metadata, because it can hold the location. <https://squoosh.app> resizes a photo and
  removes the metadata in the browser, without uploading it.

`pnpm test` checks the size, the metadata and that the numbers in the file match the photo. Every photo in
`blog-photos` must be used by a post.

## Fields

Facts, once per post:

| Field | Needed | What it is |
| --- | --- | --- |
| `status` | yes | `"draft"` or `"published"` |
| `eventDate` | yes | `"2026-12-25"`, the large date. The list shows the newest event first |
| `publishedOn` | when published | `"2026-12-28"`, not before the event |
| `updatedOn` | no | The day a published post changed |
| `author` | yes | Name of the person who wrote it |
| `community` | yes | `{ slug, name }`. `slug` is the part after `/c/` |
| `eventSlug` | no | The part after `/c/<community>/`. Leave out when the event was not run on Luhive |
| `eventName` | no | The event's name, as on its own page |
| `cover` | yes | A photo: `{ file, width, height, alt: { en, az }, caption?: { en, az } }` |
| `photos` | no | More photos, with the same fields |

Words, in `text.en` and `text.az` (at least one of them):

| Field | Needed | What it is |
| --- | --- | --- |
| `title` | yes | At most 90 characters |
| `shortSummary` | yes | One line, at most 160 characters, for the list |
| `searchDescription` | no | At most 160 characters, for search results and share previews. Name the event, the place and the speaker. Without it they use `shortSummary` |
| `summary` | yes | Two sentences at the top of the post, at most 500 characters |
| `place` | yes | Venue and city |
| `speakers` | no | `[{ name, role?, linkedin? }]`. The name links to `linkedin`, written as `https://www.linkedin.com/in/<name>` |
| `takeaways` | no | 3 to 5 sentences |
| `body` | no | Paragraphs with an empty line between them. A line that starts with `## ` is a heading. No links, lists or bold |
| `fromTheRoom` | no | One small true detail only somebody who was there would know |
| `aboutEvent` | no | What the event was, when, where and who ran it, for a reader who comes from a search. Paragraphs with an empty line between them |

No dot at the end of a paragraph, takeaway, summary or caption. Between two sentences a dot stays.

"About the event" always shows the date, place and organizer, and the event with a link when it has a page.

A section without content does not show. A photo needs `alt` in every language the post has. A misspelled
or missing field fails `pnpm typecheck` or `pnpm test`.

The list and the post show the community's name with its logo from Luhive, and both open the community page.
Without a logo there it shows the first letter.

The button at the end is not a field: it opens the next event the hub shows for this community, or the community
page when nothing is planned.

## What happens after publishing

- `/hub` shows the three newest posts, and the community page and the event page link to theirs. The
  event page matches on `community.slug` and `eventSlug`, so `community` must be the event's host.
- The sitemap lists the post and the list in each language, with their last change.
- Link previews show a share image drawn from the post: title, date, community and cover photo, cropped
  close to a square around the middle. The list has one in the same design,
  with three small photos of the newest recaps. Set `updatedOn` after a
  change, so the image gets a new address and is drawn again.
- AI agents get the same text without the page around it: `/blog/<slug>.md` for each post, and `/llms.txt`,
  which says what Luhive is and lists every recap. Feed readers get `/blog/rss.xml`. All of them also exist under `/az`,
  except `/llms.txt`. They are built from the post, so there is nothing to write.
- After a release with a new post, run `pnpm indexnow luhive.com --submit` from `apps/web`. It tells Bing and Yandex.
- While nothing is published, `/blog` shows an empty state, is `noindex`, is not in the sitemap, and
  nothing links to it.
- The home page of a club with its own address (`ase.luhive.com`) does not link to recaps. Its event pages do.

The list also has a newsletter signup: `docs/newsletter.md`.

## Code

`apps/web/app/modules/blog/`: `content/` the posts, `model/blog-schema.ts` the fields and their checks,
`model/blog-labels.ts` the words of the page in both languages, `model/blog-authors.ts` the public profile of each author,
`model/blog-markdown.ts` and `model/blog-feed.ts` the text versions, `model/blog-meta.ts` and
`model/blog-seo.ts` the tags and the `BlogPosting` data, `data/blog-repo.server.ts` which posts are visible,
`server/blog-og-template.tsx` the share image, served by `app/routes/api/og/blog.tsx`.
The pages are `app/routes/web/blog.tsx` and `blog-post.tsx`, each with an `-az` file.
