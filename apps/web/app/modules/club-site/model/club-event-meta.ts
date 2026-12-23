import { toClubPath } from "~/modules/club-site/model/club-site-paths";
import { meta as eventDetailMeta } from "~/modules/events/model/event-detail-meta";
import { meta as eventRegisterMeta } from "~/modules/events/model/event-register-meta";
import type { EventDetailLoaderData } from "~/modules/events/server/event-detail-loader.server";
import { publicEventSlug } from "~/modules/events/utils/event-slug";
import { Routes } from "~/shared/lib/routing/routes";

/** The event page's tags, with the club's short address as the page's own address. */
export function clubEventDetailMeta({ data }: { data?: EventDetailLoaderData }) {
  const tags = eventDetailMeta({ data });
  if (!data) return tags;

  const { event, community, origin } = data;
  const longPath = Routes.community.event(community.slug, publicEventSlug(event));
  const longUrl = Routes.absolute(origin, longPath);
  const shortUrl = Routes.absolute(origin, toClubPath(longPath, community.slug));

  return tags.map((tag) => {
    if ("href" in tag && tag.href === longUrl) return { ...tag, href: shortUrl };
    if ("content" in tag && tag.content === longUrl) return { ...tag, content: shortUrl };
    return tag;
  });
}

type MetaMatch = { id: string; data?: unknown };

/** The shared register tags look for the event page by its luhive.com route id. */
export function clubEventRegisterMeta({ matches }: { matches: (MetaMatch | undefined)[] }) {
  return eventRegisterMeta({
    matches: matches
      .filter((match) => match !== undefined)
      .map((match) =>
        match.id === "routes/club/event-detail"
          ? { ...match, id: "routes/web/event-detail" }
          : match,
      ),
  });
}
