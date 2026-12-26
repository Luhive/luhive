import { BLOG_LANGUAGES } from "~/modules/blog/model/blog-schema";
import { listBlogAlternates, toBlogUrl } from "~/modules/blog/model/blog-seo";
import { listPostLanguages } from "~/modules/blog/model/blog-views";
import type { BlogPost } from "~/modules/blog/model/blog.types";
import { buildUrlElement } from "~/shared/lib/seo/sitemap-xml";

function findLastModified({ updatedOn, publishedOn }: BlogPost) {
  return updatedOn ?? publishedOn ?? null;
}

/** The list and every published post, in each language they have. Empty with nothing published. */
export function buildBlogSitemapElements(posts: BlogPost[]): string[] {
  const published = posts.filter(({ status }) => status === "published");
  const listLanguages = BLOG_LANGUAGES.filter((language) =>
    published.some(({ text }) => text[language]),
  );

  return [
    ...listLanguages.map((language) => {
      const dates = published
        .filter(({ text }) => text[language])
        .flatMap((post) => findLastModified(post) ?? []);
      return buildUrlElement(
        toBlogUrl(language),
        dates.sort().at(-1) ?? null,
        listBlogAlternates(listLanguages),
      );
    }),
    ...published.flatMap((post) => {
      const languages = listPostLanguages(post);
      return languages.map((language) =>
        buildUrlElement(
          toBlogUrl(language, post.slug),
          findLastModified(post),
          listBlogAlternates(languages, post.slug),
        ),
      );
    }),
  ];
}
