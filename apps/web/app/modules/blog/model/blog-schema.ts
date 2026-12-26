import { z } from "zod";

export const BLOG_LANGUAGES = ["en", "az"] as const;

/** In the order of the filter. */
export const BLOG_CATEGORIES = ["recap", "story", "guide"] as const;

/** Also the file name of a post and its folder of photos. */
export const BLOG_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const words = z.string().trim().min(1);

/** Paragraphs separated by an empty line. A line that starts with `## ` is a heading. */
const bodySchema = words;

/** What every post says, in one language. */
const textSchema = z.strictObject({
  title: words.max(90),
  /** One line, for the list, search results and share previews. */
  shortSummary: words.max(160),
  /** Two sentences at the top of the post. Without it, `shortSummary` stands there. */
  summary: words.max(500).optional(),
  takeaways: z.union([z.array(words).length(0), z.array(words).min(3).max(5)]).default([]),
  body: bodySchema,
});

const speakerSchema = z.strictObject({
  name: words,
  /** What they do, such as "Founder of Example". */
  role: words.optional(),
});

const recapTextSchema = textSchema.extend({
  summary: words.max(500),
  body: bodySchema.optional(),
  place: words,
  speakers: z.array(speakerSchema).default([]),
  /** One small true detail that only somebody who was there would know. */
  fromTheRoom: words.optional(),
});

const translatedWords = z.strictObject({ en: words.optional(), az: words.optional() });

const photoSchema = z.strictObject({
  /** File name in `public/blog-photos/<slug>/`. */
  file: z.string().regex(/^[a-z0-9-]+\.jpg$/, "Use a name like cover.jpg"),
  width: z.int().positive(),
  height: z.int().positive(),
  /** What the photo shows, for people who cannot see it. */
  alt: translatedWords,
  caption: translatedWords.optional(),
});

/** The community on Luhive: `slug` is the part after `/c/`. */
const communitySchema = z.strictObject({ slug: words, name: words });

const postSchema = z.strictObject({
  /** A draft is visible in local development only. */
  status: z.enum(["draft", "published"]),
  /** The large date beside a story or a guide. For a draft, the day it is planned for. */
  publishedOn: z.iso.date(),
  /** Set this when a published post changes. */
  updatedOn: z.iso.date().optional(),
  author: words,
  community: communitySchema.optional(),
  cover: photoSchema.optional(),
  photos: z.array(photoSchema).default([]),
});

const recapSchema = postSchema.extend({
  category: z.literal("recap"),
  /** The large date beside a recap. */
  eventDate: z.iso.date(),
  publishedOn: z.iso.date().optional(),
  community: communitySchema,
  /** The event's address below the community. Leave out when it was not run on Luhive. */
  eventSlug: words.optional(),
  cover: photoSchema,
  text: z.strictObject({ en: recapTextSchema.optional(), az: recapTextSchema.optional() }),
});

const articleSchema = postSchema.extend({
  category: z.enum(["story", "guide"]),
  text: z.strictObject({ en: textSchema.optional(), az: textSchema.optional() }),
});

export const blogPostSchema = z
  .discriminatedUnion("category", [recapSchema, articleSchema])
  .superRefine((post, context) => {
    const report = (path: (string | number)[], message: string) =>
      context.addIssue({ code: "custom", path, message });

    const languages = BLOG_LANGUAGES.filter((language) => post.text[language]);
    if (languages.length === 0) report(["text"], "Write the text in at least one language");

    for (const language of languages) {
      if (post.cover && !post.cover.alt[language])
        report(["cover", "alt", language], "Describe the photo");
      post.photos.forEach((photo, index) => {
        if (!photo.alt[language]) report(["photos", index, "alt", language], "Describe the photo");
      });
    }

    if (!post.cover && post.photos.length > 0) report(["cover"], "Choose one photo as the cover");
    if (post.status === "published" && !post.publishedOn)
      report(["publishedOn"], "A published post needs this date");
    if (post.category === "recap" && post.publishedOn && post.publishedOn < post.eventDate)
      report(["publishedOn"], "Cannot be before the event");
    if (post.updatedOn && (!post.publishedOn || post.updatedOn < post.publishedOn))
      report(["updatedOn"], "Cannot be before publishedOn");
  });

/** Gives a content file its types. `blog-repo.server.ts` checks the values. */
export function definePost(post: z.input<typeof blogPostSchema>) {
  return post;
}
