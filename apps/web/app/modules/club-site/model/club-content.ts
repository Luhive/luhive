import type { z } from "zod";
import {
  type CLUB_LANGUAGES,
  clubContentBasicsSchema,
  clubContentSchema,
  type DECK_DRAWINGS,
  type DECK_TONES,
  httpsUrlSchema,
} from "~/modules/club-site/model/club-content-schema";

export type ClubContent = z.infer<typeof clubContentSchema>;
export type ClubValue = NonNullable<ClubContent["values"]>[number];
export type ClubLanguage = (typeof CLUB_LANGUAGES)[number];
export type DeckTone = (typeof DECK_TONES)[number];
export type DeckDrawing = (typeof DECK_DRAWINGS)[number];
export type DeckContent = NonNullable<ClubContent["deck"]>;
export type ClubTheme = Required<NonNullable<ClubContent["theme"]>>;

export type ClubSocialLinks = { whatsapp: string | null; instagram: string | null };

type ClubCommunity = {
  name: string;
  tagline: string | null;
  description: string | null;
};

/** A site without content shows what the community already says about itself. */
function buildContentFromCommunity(community: ClubCommunity): ClubContent {
  const tagline = community.description?.trim() || community.tagline?.trim();
  return { name: community.name, tagline: tagline || undefined };
}

/** `problem` is set when content is stored but unusable, so the caller can log it. */
export function resolveClubContent(
  storedContent: unknown,
  community: ClubCommunity,
): { content: ClubContent; problem: string | null } {
  const isEmpty =
    storedContent == null ||
    (typeof storedContent === "object" && Object.keys(storedContent).length === 0);
  if (isEmpty) return { content: buildContentFromCommunity(community), problem: null };

  const parsed = clubContentSchema.safeParse(storedContent);
  if (parsed.success) return { content: parsed.data, problem: null };
  return {
    content: {
      ...buildContentFromCommunity(community),
      ...clubContentBasicsSchema.safeParse(storedContent).data,
    },
    problem: parsed.error.message,
  };
}

export function readClubSocialLinks(socialLinks: unknown): ClubSocialLinks {
  const links =
    socialLinks && typeof socialLinks === "object" ? (socialLinks as Record<string, unknown>) : {};
  const readLink = (key: string) => httpsUrlSchema.safeParse(links[key]).data ?? null;
  return { whatsapp: readLink("whatsapp"), instagram: readLink("instagram") };
}
