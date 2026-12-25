import { z } from "zod";

const plainText = (maxLength: number) => z.string().trim().min(1).max(maxLength);
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

/** `https://` only, so a stored link can never run a script. */
export const httpsUrlSchema = z.url({ protocol: /^https$/ }).max(2000);

export const CLUB_VALUE_ICONS = ["chat", "cards", "heart"] as const;

/** Languages the labels, dates and shared pages of a club site exist in. */
export const CLUB_LANGUAGES = ["en", "az", "ru"] as const;

const languageSchema = z.enum(CLUB_LANGUAGES);

/** `primary` and `accent` follow the club's theme; the rest are fixed. */
export const DECK_TONES = ["primary", "accent", "green", "red", "ink"] as const;

/** Drawings the last fan of the deck can show. */
export const DECK_DRAWINGS = ["idea", "team", "prototype", "stage"] as const;

/**
 * `club_sites.content`: the texts, image and colours of a club's page. Any text can be stored
 * as one text for every language, or as `{ az: "…", en: "…" }`. The result has plain texts in
 * `language`, and in `defaultLanguage` where a translation is missing.
 */
export function createClubContentSchemas(
  language: (typeof CLUB_LANGUAGES)[number],
  defaultLanguage: (typeof CLUB_LANGUAGES)[number],
) {
  const text = (maxLength: number) =>
    z
      .union([plainText(maxLength), z.partialRecord(languageSchema, plainText(maxLength))])
      .transform((value, context) => {
        const chosen =
          typeof value === "string" ? value : (value[language] ?? value[defaultLanguage]);
        if (chosen !== undefined) return chosen;
        context.addIssue({ code: "custom", message: `No text in ${defaultLanguage}` });
        return z.NEVER;
      });

  const sectionIntroSchema = z.object({ title: text(120), text: text(400).optional() });

  const deckPhotoSchema = z.object({
    /** `club_site_photos.id`. A card whose photo was deleted is left out. */
    photoId: z.uuid(),
    /** Which part of a wide photo stays visible: 0 is the left edge, 100 the right one. */
    focusX: z.number().min(0).max(100).optional(),
  });

  const deckPhotoCardSchema = deckPhotoSchema.extend({
    /** Text in the bubble above the card. */
    label: text(40).optional(),
    tone: z.enum(DECK_TONES).optional(),
    /** Always shown. Other labels appear when the card is pointed at or focused. */
    isLabelPinned: z.boolean().optional(),
  });

  const deckWordCardSchema = z.object({ words: text(30), tone: z.enum(DECK_TONES).optional() });

  /** What the club adds to one of its past events. Everything else comes from the event. */
  const deckStorySchema = z.object({
    eventSlug: text(200),
    /** Shorter than the event's own title. */
    title: text(120).optional(),
    text: text(400).optional(),
    /** Gets the large panel. The first featured story wins. */
    isFeatured: z.boolean().optional(),
    /** Bubble above the event's cover. */
    label: text(40).optional(),
    tone: z.enum(DECK_TONES).optional(),
    cards: z.array(z.union([deckPhotoCardSchema, deckWordCardSchema])).max(5).optional(),
    results: z
      .array(z.object({ name: text(60), note: text(40).optional() }))
      .max(5)
      .optional(),
  });

  /** Only the `deck` template reads this. Without it the page is built from photos and events. */
  const deckContentSchema = z.object({
    hero: z
      .array(deckPhotoCardSchema.extend({ eventSlug: text(200).optional() }))
      .max(7)
      .optional(),
    stories: z.array(deckStorySchema).max(24).optional(),
    gallery: z.array(deckPhotoSchema).max(24).optional(),
    closing: z
      .object({
        title: text(120),
        text: text(300).optional(),
        /** Bubble above the empty card. */
        label: text(20).optional(),
        drawings: z
          .array(z.object({ drawing: z.enum(DECK_DRAWINGS), label: text(20) }))
          .max(4)
          .optional(),
      })
      .optional(),
  });

  const clubContentSchema = z.object({
    name: text(120),
    /** Short name for the header and tab titles, when the community's own name is long. */
    shortName: text(40).optional(),
    /** The language a new visitor gets. */
    language: languageSchema.optional(),
    /** The languages a visitor can choose from. Without it there is no choice. */
    languages: z.array(languageSchema).min(2).max(CLUB_LANGUAGES.length).optional(),
    tagline: text(400).optional(),
    /** For search engines and link previews. Without it they get the headline and tagline. */
    seo: z
      .object({
        title: text(70).optional(),
        description: text(300).optional(),
        /** Other names people search for: the full name, an abbreviation, another spelling. */
        alternateNames: z.array(plainText(120)).max(10).optional(),
      })
      .optional(),
    /** Keeps the community's WhatsApp group off this site. It stays on its Luhive profile. */
    isWhatsappHidden: z.boolean().optional(),
    heroImageUrl: httpsUrlSchema.optional(),
    theme: z
      .object({
        background: hexColor,
        surface: hexColor,
        ink: hexColor,
        muted: hexColor,
        primary: hexColor,
        accent: hexColor,
      })
      .partial()
      .optional(),
    values: z
      .array(z.object({ icon: z.enum(CLUB_VALUE_ICONS), title: text(120), text: text(300) }))
      .max(3)
      .optional(),
    events: sectionIntroSchema.optional(),
    pastEvents: sectionIntroSchema.optional(),
    /** Turns on the club's numbers in `deck`. They are only in the dashboard otherwise. */
    stats: sectionIntroSchema.partial().optional(),
    gallery: sectionIntroSchema.optional(),
    /** Replaces the photos' stored alt texts, by `club_site_photos.id`. */
    photoAlts: z.record(z.uuid(), text(300)).optional(),
    deck: deckContentSchema.optional(),
  });

  /** What stays in force when another field is broken. A broken flag keeps the link hidden. */
  const clubContentBasicsSchema = z.object({
    shortName: clubContentSchema.shape.shortName.catch(undefined),
    language: clubContentSchema.shape.language.catch(undefined),
    languages: clubContentSchema.shape.languages.catch(undefined),
    isWhatsappHidden: clubContentSchema.shape.isWhatsappHidden.catch(true),
  });

  return { clubContentSchema, clubContentBasicsSchema };
}
