import { z } from "zod";

const text = (maxLength: number) => z.string().trim().min(1).max(maxLength);
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

/** `https://` only, so a stored link can never run a script. */
export const httpsUrlSchema = z.url({ protocol: /^https$/ }).max(2000);

export const CLUB_VALUE_ICONS = ["chat", "cards", "heart"] as const;

const sectionIntroSchema = z.object({ title: text(120), text: text(400).optional() });

/** `club_sites.content`: the texts, image and colours of a club's page. */
export const clubContentSchema = z.object({
  name: text(120),
  tagline: text(400).optional(),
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
  gallery: sectionIntroSchema.optional(),
});
