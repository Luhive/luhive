import { describe, expect, it } from "vitest";
import { readClubSocialLinks, resolveClubContent } from "~/modules/club-site/model/club-content";
import { buildClubThemeCss, resolveClubTheme } from "~/modules/club-site/model/club-theme";

const community = { name: "Community", tagline: "Short line", description: "Longer text" };
const value = { icon: "chat", title: "Talk", text: "A lot" };
const fullContent = {
  name: "Club",
  tagline: "Welcome",
  heroImageUrl: "https://example.com/hero.jpg",
  theme: {
    background: "#FBF8F6",
    surface: "#EADDF7",
    ink: "#2A1E30",
    muted: "#6E6474",
    primary: "#5B2D86",
    accent: "#E3799C",
  },
  values: [value, { ...value, icon: "cards" }, { ...value, icon: "heart" }],
  events: { title: "Upcoming meetups", text: "Pick one" },
  gallery: { title: "Inside", text: "Photos" },
};
const fallbackContent = { name: "Community", tagline: "Longer text" };

describe("resolveClubContent", () => {
  it("keeps full content as it is", () => {
    expect(resolveClubContent(fullContent, community)).toEqual({
      content: fullContent,
      problem: null,
    });
  });

  it("needs only a name", () => {
    expect(resolveClubContent({ name: "Club" }, community).content).toEqual({ name: "Club" });
  });

  it.each([[{}], [null], [undefined]])("uses the community's own texts for %j", (stored) => {
    expect(resolveClubContent(stored, community)).toEqual({
      content: fallbackContent,
      problem: null,
    });
  });

  it("falls back from the description to the community's tagline, then to nothing", () => {
    expect(resolveClubContent({}, { ...community, description: " " }).content.tagline).toBe(
      "Short line",
    );
    expect(
      resolveClubContent({}, { name: "Community", tagline: null, description: null }).content,
    ).toEqual({ name: "Community" });
  });

  it.each([
    ["no name", { tagline: "Welcome" }],
    ["an empty name", { name: "  " }],
    ["a colour name", { name: "Club", theme: { primary: "red" } }],
    ["CSS inside a colour", { name: "Club", theme: { primary: "#5B2D86;}body{display:none" } }],
    ["a javascript: image", { name: "Club", heroImageUrl: "javascript:alert(1)" }],
    ["an http image", { name: "Club", heroImageUrl: "http://example.com/a.jpg" }],
    ["four values", { name: "Club", values: [value, value, value, value] }],
    ["an unknown icon", { name: "Club", values: [{ ...value, icon: "star" }] }],
    ["text instead of an object", "Club"],
    ["a list", [1]],
  ])("falls back and reports the problem for %s", (_case, stored) => {
    const { content, problem } = resolveClubContent(stored, community);
    expect(content).toEqual(fallbackContent);
    expect(problem).toBeTruthy();
  });
});

describe("readClubSocialLinks", () => {
  it("keeps https links only", () => {
    expect(
      readClubSocialLinks({
        whatsapp: "https://chat.whatsapp.com/abc",
        instagram: "javascript:alert(1)",
      }),
    ).toEqual({ whatsapp: "https://chat.whatsapp.com/abc", instagram: null });
  });

  it.each([[null], [{}], ["text"], [{ whatsapp: "", instagram: "http://instagram.com/a" }]])(
    "finds no links in %j",
    (stored) => {
      expect(readClubSocialLinks(stored)).toEqual({ whatsapp: null, instagram: null });
    },
  );
});

describe("club theme", () => {
  it("fills in the colours that are not set", () => {
    const theme = resolveClubTheme({ primary: "#112233" });
    expect(theme.primary).toBe("#112233");
    expect(theme.background).toBe("#FBF8F6");
    expect(buildClubThemeCss(theme)).toContain("--primary:#112233;");
  });
});
