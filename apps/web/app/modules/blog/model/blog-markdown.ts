import { parseBlogBody } from "~/modules/blog/model/blog-body";
import { BLOG_LABELS, formatBlogDate } from "~/modules/blog/model/blog-labels";
import { toBlogEventUrl, toBlogFeedUrl, toBlogUrl } from "~/modules/blog/model/blog-seo";
import { listPostLinks, toBlogArticle } from "~/modules/blog/model/blog-views";
import type { BlogArticle, BlogPost } from "~/modules/blog/model/blog.types";
import { toCommunityUrl } from "~/modules/community/model/community-seo";
import { Routes } from "~/shared/lib/routing/routes";
import { LUHIVE_ORIGIN } from "~/shared/lib/seo/seo-tags";

function toMarkdownText(text: string) {
  return parseBlogBody(text)
    .map((block) => (block.kind === "heading" ? `## ${block.text}` : block.text))
    .join("\n\n");
}

function toSection(title: string, text: string | null) {
  return text ? [`## ${title}`, text] : [];
}

/** A whole post as plain text, for AI agents. It says the same as the page. */
export function buildBlogPostMarkdown(post: BlogArticle): string {
  const labels = BLOG_LABELS[post.language];
  const eventUrl = toBlogEventUrl(post);
  const eventName = post.eventName ?? (eventUrl && labels.eventPage);
  const facts = [
    ...(eventName ? [`${labels.event}: ${eventUrl ? `[${eventName}](${eventUrl})` : eventName}`] : []),
    `${labels.date}: ${formatBlogDate(post.eventDate, post.language)}`,
    `${labels.place}: ${post.place}`,
    `${labels.organizer}: [${post.community.name}](${toCommunityUrl(post.community.slug)})`,
    `${labels.author}: ${post.author}`,
    ...(post.publishedOn
      ? [`${labels.published}: ${formatBlogDate(post.publishedOn, post.language)}`]
      : []),
    `${labels.source}: ${toBlogUrl(post.language, post.slug)}`,
  ];
  const speakers = post.speakers
    .map(({ name, role, linkedin }) => {
      const person = linkedin ? `[${name}](${linkedin})` : name;
      return `- ${role ? `${person}, ${role}` : person}`;
    })
    .join("\n");

  return `${[
    `# ${post.title}`,
    post.summary,
    facts.map((fact) => `- ${fact}`).join("\n"),
    ...toSection(labels.speakers(post.speakers.length), speakers),
    ...toSection(labels.takeaways, post.takeaways.map((takeaway) => `- ${takeaway}`).join("\n")),
    ...(post.body ? [toMarkdownText(post.body)] : []),
    ...toSection(labels.fromTheRoom, post.fromTheRoom),
    ...toSection(labels.aboutEvent, post.aboutEvent && toMarkdownText(post.aboutEvent)),
  ].join("\n\n")}\n`;
}

/** `/llms.txt`: what Luhive is and where its recaps are, for AI agents (https://llmstxt.org). */
export function buildLlmsTxt(posts: BlogPost[]): string {
  const recaps = listPostLinks(posts).flatMap(({ slug, language }) => {
    const post = posts.find((candidate) => candidate.slug === slug);
    const article = post && toBlogArticle(post, language);
    if (!article) return [];
    return `- [${article.title}](${toBlogUrl(language, slug)}.md): ${article.searchDescription}`;
  });

  return `${[
    "# Luhive",
    "> Luhive is a platform where communities in Azerbaijan run their events. It also publishes recaps of those events: who spoke, what people built and what is worth remembering",
    "Every recap is about one real event and names its date, place, organizer and author. Each one is also there as Markdown: add `.md` to its address. Most are in English and Azerbaijani. To cite a recap, link to its page without `.md`",
    ...(recaps.length > 0 ? ["## Event recaps", recaps.join("\n")] : []),
    "## More",
    [
      `- [All recaps in English](${toBlogUrl("en")})`,
      `- [All recaps in Azerbaijani](${toBlogUrl("az")})`,
      `- [Feed of new recaps](${toBlogFeedUrl("en")})`,
      `- [Communities and coming events](${LUHIVE_ORIGIN}${Routes.hub})`,
      `- [About Luhive](${LUHIVE_ORIGIN}/)`,
    ].join("\n"),
  ].join("\n\n")}\n`;
}
