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
    expect(loader(buildArgs({ communitySlug: "club" }))).toEqual({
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
});
