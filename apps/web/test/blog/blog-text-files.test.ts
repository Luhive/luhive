import { describe, expect, it } from "vitest";
import { buildBlogFeed } from "~/modules/blog/model/blog-feed";
import { buildBlogPostMarkdown, buildLlmsTxt } from "~/modules/blog/model/blog-markdown";
import { toBlogArticle } from "~/modules/blog/model/blog-views";
import { azText, buildPost, enText } from "./build-post";

const post = buildPost("talk-in-baku", {
  eventSlug: "talk",
  eventName: "A talk",
  text: {
    en: {
      ...enText,
      title: "Q&A <live>",
      speakers: [{ name: "Speaker", role: "Founder" }],
      body: "First\n\n## Part two\n\nSecond",
      aboutEvent: "It was in Baku",
    },
    az: azText,
  },
});
const onlyAz = buildPost("only-az", { text: { az: azText } });

describe("buildBlogPostMarkdown", () => {
  it("has the text of the page, its facts and the address to cite", () => {
    const markdown = buildBlogPostMarkdown(toBlogArticle(post, "en")!);
    for (const line of [
      "# Q&A <live>",
      "- Event: [A talk](https://luhive.com/c/club/talk)",
      "- Date: December 25, 2026",
      "- Source: https://luhive.com/blog/talk-in-baku",
      "- Speaker, Founder",
      "## Part two",
      "## About the event",
    ])
      expect(markdown.split("\n")).toContain(line);
  });

  it("leaves out what the post does not have", () => {
    expect(buildBlogPostMarkdown(toBlogArticle(onlyAz, "az")!)).not.toContain("##");
  });
});

describe("buildLlmsTxt", () => {
  it("links every post once, in English when there is one", () => {
    const text = buildLlmsTxt([post, onlyAz]);
    expect(text).toContain("(https://luhive.com/blog/talk-in-baku.md)");
    expect(text).toContain("(https://luhive.com/az/blog/only-az.md)");
    expect(text).not.toContain("/az/blog/talk-in-baku");
  });
});

describe("buildBlogFeed", () => {
  it("lists the posts of one language, with safe text", () => {
    const feed = buildBlogFeed([post, onlyAz], "en");
    expect(feed.match(/<item>/g)).toHaveLength(1);
    expect(feed).toContain("<title>Q&amp;A &lt;live&gt;</title>");
    expect(feed).toContain("<pubDate>Mon, 28 Dec 2026 00:00:00 GMT</pubDate>");
  });
});
