import { renderToStaticMarkup } from "react-dom/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { EventCalendar } from "~/modules/blog/components/event-calendar";
import { findCommunityLogos } from "~/modules/blog/data/blog-community-logos-repo.server";
import { findVisiblePost, listVisiblePosts } from "~/modules/blog/data/blog-repo.server";
import { BLOG_LABELS, formatBlogDate } from "~/modules/blog/model/blog-labels";
import { toBlogUrl } from "~/modules/blog/model/blog-seo";
import { listBlogItems, pickLatestPhotos, toBlogArticle } from "~/modules/blog/model/blog-views";
import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import { BlogOgTemplate, LIST_PHOTO_COUNT } from "~/modules/blog/server/blog-og-template";
import { loadOgFonts, loadOgMark } from "~/shared/lib/og/og-assets.server";
import { ogFactory } from "~/shared/lib/og/og-factory";
import type { Database } from "~/shared/models/database.types";

const DAY_SECONDS = 24 * 60 * 60;
const FALLBACK_IMAGE = "/ogimage.png";

const IMAGE_HEADERS = {
  "Content-Type": "image/png",
  "Cache-Control": `public, max-age=${DAY_SECONDS}`,
  "CDN-Cache-Control": `public, max-age=${7 * DAY_SECONDS}`,
};
const FALLBACK_HEADERS = { "Content-Type": "image/png", "Cache-Control": "public, max-age=300" };

const CALENDAR_URL = `data:image/svg+xml;base64,${Buffer.from(
  renderToStaticMarkup(<EventCalendar />).replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'),
).toString("base64")}`;

type BlogOgImageInput = {
  supabase: SupabaseClient<Database>;
  origin: string;
  language: BlogLanguage;
  /** The post, or the list without it. */
  slug?: string;
};

async function readContent({ supabase, origin, language, slug }: BlogOgImageInput) {
  const labels = BLOG_LABELS[language];
  if (!slug) {
    const photos = pickLatestPhotos(listBlogItems(listVisiblePosts(), language), LIST_PHOTO_COUNT);
    return {
      title: labels.listTitle,
      text: labels.listDescription,
      source: { name: toBlogUrl(language).replace("https://", ""), logoUrl: null },
      // Too few photos leave holes, so the calendar stands alone then.
      photoUrls: photos.length === LIST_PHOTO_COUNT ? photos.map(({ src }) => `${origin}${src}`) : [],
    };
  }
  const found = findVisiblePost(slug);
  const post = found && toBlogArticle(found, language);
  if (!post) return null;

  const logos = await findCommunityLogos(supabase, [post.community.slug]);
  return {
    title: post.title,
    text: formatBlogDate(post.eventDate, language),
    source: { name: post.community.name, logoUrl: logos[post.community.slug] ?? null },
    photoUrls: [`${origin}${post.cover.src}`],
  };
}

/** The share image of the list or of one post. 404 for a post that is not there in this language. */
export async function generateBlogOgImage(input: BlogOgImageInput): Promise<Response> {
  const { origin } = input;
  const content = await readContent(input);
  if (!content) return new Response("Post not found", { status: 404 });

  try {
    const [fonts, markUrl] = await Promise.all([loadOgFonts(origin), loadOgMark(origin)]);
    const image = await ogFactory.render(
      <BlogOgTemplate {...content} calendarUrl={CALENDAR_URL} markUrl={markUrl} />,
      { fonts },
    );
    // The image is drawn while it is read, so a failure shows only here.
    return new Response(await image.arrayBuffer(), { headers: IMAGE_HEADERS });
  } catch (error) {
    console.error("Failed to draw the share image of the blog:", error);
    const fallback = await fetch(`${origin}${FALLBACK_IMAGE}`);
    return new Response(await fallback.arrayBuffer(), { headers: FALLBACK_HEADERS });
  }
}
