import { z } from "zod";

const text = (maxLength: number) => z.string().trim().min(1).max(maxLength);
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

/** `https://` only, so a stored link can never run a script. */
export const httpsUrlSchema = z.url({ protocol: /^https$/ }).max(2000);

export const CLUB_VALUE_ICONS = ["chat", "cards", "heart"] as const;

const sectionIntroSchema = z.object({ title: text(120), text: text(400).optional() });

/** Languages the club's own labels and dates exist in. Shared Luhive pages stay in English. */
export const CLUB_LANGUAGES = ["en", "az"] as const;

/** `primary` and `accent` follow the club's theme; the rest are fixed. */
export const DECK_TONES = ["primary", "accent", "green", "red", "ink"] as const;

/** Drawings the last fan of the deck can show. */
export const DECK_DRAWINGS = ["idea", "team", "prototype", "stage"] as const;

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

/** `club_sites.content`: the texts, image and colours of a club's page. */
export const clubContentSchema = z.object({
  name: text(120),
  /** Short name for the header and tab titles, when the community's own name is long. */
  shortName: text(40).optional(),
  language: z.enum(CLUB_LANGUAGES).optional(),
  tagline: text(400).optional(),
  address: text(120).optional(),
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
  deck: deckContentSchema.optional(),
});

/** What stays in force when another field is broken. A broken flag keeps the link hidden. */
export const clubContentBasicsSchema = z.object({
  shortName: clubContentSchema.shape.shortName.catch(undefined),
  language: clubContentSchema.shape.language.catch(undefined),
  isWhatsappHidden: clubContentSchema.shape.isWhatsappHidden.catch(true),
});
