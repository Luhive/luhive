import { z } from "zod";

export const BLOG_LANGUAGES = ["en", "az"] as const;

/** Also the file name of a post and its folder of photos. */
export const BLOG_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const words = z.string().trim().min(1);

const speakerSchema = z.strictObject({
  name: words,
  /** What they do, such as "Founder of Example". */
  role: words.optional(),
  /** Their own profile, which the name links to. */
  linkedin: z
    .string()
    .regex(/^https:\/\/www\.linkedin\.com\/in\/[^/?#\s]+$/, "Use https://www.linkedin.com/in/<name>")
    .optional(),
});

/** Everything a reader sees in one language. */
const textSchema = z.strictObject({
  title: words.max(90),
  /** One line, for the list. */
  shortSummary: words.max(160),
  /** For search results and share previews: names the event, the place and the speaker. */
  searchDescription: words.max(160).optional(),
  /** Two sentences at the top of the post. */
  summary: words.max(500),
  place: words,
  speakers: z.array(speakerSchema).default([]),
  takeaways: z.union([z.array(words).length(0), z.array(words).min(3).max(5)]).default([]),
  /** Paragraphs separated by an empty line. A line that starts with `## ` is a heading. */
  body: words.optional(),
  /** One small true detail that only somebody who was there would know. */
  fromTheRoom: words.optional(),
  /** What the event was, when, where and who ran it. Paragraphs separated by an empty line. */
  aboutEvent: words.optional(),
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

/** Every post is a recap of one event. */
export const blogPostSchema = z
  .strictObject({
    /** A draft is visible in local development only. */
    status: z.enum(["draft", "published"]),
    eventDate: z.iso.date(),
    publishedOn: z.iso.date().optional(),
    /** Set this when a published post changes. */
    updatedOn: z.iso.date().optional(),
    author: words,
    /** The community on Luhive: `slug` is the part after `/c/`. */
    community: z.strictObject({ slug: words, name: words }),
    /** The event's address below the community. Leave out when it was not run on Luhive. */
    eventSlug: words.optional(),
    /** The event's name, as on its own page. */
    eventName: words.optional(),
    cover: photoSchema,
    photos: z.array(photoSchema).default([]),
    text: z.strictObject({ en: textSchema.optional(), az: textSchema.optional() }),
  })
  .superRefine((post, context) => {
    const report = (path: (string | number)[], message: string) =>
      context.addIssue({ code: "custom", path, message });

    const languages = BLOG_LANGUAGES.filter((language) => post.text[language]);
    if (languages.length === 0) report(["text"], "Write the text in at least one language");

    for (const language of languages) {
      if (!post.cover.alt[language]) report(["cover", "alt", language], "Describe the photo");
      post.photos.forEach((photo, index) => {
        if (!photo.alt[language]) report(["photos", index, "alt", language], "Describe the photo");
      });
    }

    if (post.status === "published" && !post.publishedOn)
      report(["publishedOn"], "A published post needs this date");
    if (post.publishedOn && post.publishedOn < post.eventDate)
      report(["publishedOn"], "Cannot be before the event");
    if (post.updatedOn && (!post.publishedOn || post.updatedOn < post.publishedOn))
      report(["updatedOn"], "Cannot be before publishedOn");
  });

/** Gives a content file its types. `blog-repo.server.ts` checks the values. */
export function definePost(post: z.input<typeof blogPostSchema>) {
  return post;
}
