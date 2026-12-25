import { RouterContextProvider, type LoaderFunctionArgs } from "react-router";
import { describe, expect, it } from "vitest";
import type { ClubSite } from "~/modules/club-site/model/club-site.types";
import { clubSiteContext } from "~/modules/club-site/server/club-site-context.server";
import { withClubSlug } from "~/modules/club-site/server/with-club-slug.server";

function buildArgs(clubSite: Partial<ClubSite> | null) {
  const context = new RouterContextProvider();
  if (clubSite) context.set(clubSiteContext, clubSite as ClubSite);
  return { context, params: { eventSlug: "my-event" } } as unknown as LoaderFunctionArgs;
}

const loader = withClubSlug(({ params }: LoaderFunctionArgs) => params);

describe("withClubSlug", () => {
  it("adds the club's slug to the parameters", () => {
    expect(loader(buildArgs({ communitySlug: "club", content: { name: "Club" } }))).toEqual({
      slug: "club",
      eventSlug: "my-event",
    });
  });

  it("is a 404 on luhive.com", () => {
    try {
      loader(buildArgs(null));
      expect.unreachable();
    } catch (error) {
      expect((error as Response).status).toBe(404);
    }
  });

  it("keeps the WhatsApp group out of the page's data only when the club hides it", async () => {
    const socialLinks = { whatsapp: "https://chat.whatsapp.com/abc", instagram: "club" };
    const date = new Date(0);
    const pageLoader = withClubSlug(async (_args: LoaderFunctionArgs) => ({
      community: { social_links: socialLinks, name: "Club" },
      hosts: [{ social_links: socialLinks }, { social_links: null }],
      streamed: Promise.resolve({ social_links: socialLinks }),
      date,
    }));
    const load = (isWhatsappHidden?: boolean) =>
      pageLoader(buildArgs({ communitySlug: "club", content: { name: "Club", isWhatsappHidden } }));

    const shown = await load();
    expect(shown.community.social_links).toEqual(socialLinks);

    const hidden = await load(true);
    const withoutLink = { whatsapp: null, instagram: "club" };
    expect(hidden.community).toEqual({ social_links: withoutLink, name: "Club" });
    expect(hidden.hosts).toEqual([{ social_links: withoutLink }, { social_links: null }]);
    expect(await hidden.streamed).toEqual({ social_links: withoutLink });
    expect(hidden.date).toBe(date);
  });

  it("does not touch a response", async () => {
    const response = new Response("{}");
    const pageLoader = withClubSlug((_args: LoaderFunctionArgs) => response);
    const content = { name: "Club", isWhatsappHidden: true };
    expect(pageLoader(buildArgs({ communitySlug: "club", content }))).toBe(response);
  });
});
