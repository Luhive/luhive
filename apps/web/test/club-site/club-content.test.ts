import { describe, expect, it } from "vitest";
import {
  readClubSocialLinks,
  resolveClubContent,
  resolveClubContents,
} from "~/modules/club-site/model/club-content";
import {
  buildClubThemeCss,
  CLUB_FONTS_URLS,
  resolveClubTheme,
} from "~/modules/club-site/model/club-theme";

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
const photoId = "0b0f4c1e-6c57-4b52-9d1c-7d1f0a4f3f10";
const deckContent = {
  ...fullContent,
  shortName: "Club",
  language: "az",
  pastEvents: { title: "Past events" },
  deck: {
    hero: [{ photoId, focusX: 30, label: "Opening", tone: "accent", isLabelPinned: true, eventSlug: "talk" }],
    stories: [
      {
        eventSlug: "talk",
        title: "Talk",
        text: "Two days",
        isFeatured: true,
        label: "Winners",
        tone: "green",
        cards: [{ photoId, label: "Stage" }, { words: "Open day", tone: "red" }],
        results: [{ name: "First team", note: "300 AZN" }, { name: "Second team" }],
      },
    ],
    gallery: [{ photoId }, { photoId, focusX: 100 }],
    closing: {
      title: "The next one is yours",
      text: "Bring an idea",
      label: "@you",
      drawings: [{ drawing: "idea", label: "Idea" }],
    },
  },
};
const fallbackContent = { name: "Community", tagline: "Longer text" };

describe("resolveClubContent", () => {
  it("keeps full content as it is", () => {
    expect(resolveClubContent(fullContent, community)).toEqual({
      content: fullContent,
      problem: null,
    });
  });

  it("keeps full content of the deck template as it is", () => {
    expect(resolveClubContent(deckContent, community)).toEqual({
      content: deckContent,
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
    ["an unknown language", { name: "Club", language: "xx" }],
    ["a photo id that is not an id", { name: "Club", deck: { gallery: [{ photoId: "photo-1" }] } }],
    ["eight hero cards", { name: "Club", deck: { hero: Array(8).fill({ photoId }) } }],
    [
      "six cards in a story",
      { name: "Club", deck: { stories: [{ eventSlug: "talk", cards: Array(6).fill({ photoId }) }] } },
    ],
    ["an unknown tone", { name: "Club", deck: { hero: [{ photoId, tone: "pink" }] } }],
    ["a focus outside the photo", { name: "Club", deck: { gallery: [{ photoId, focusX: 101 }] } }],
    ["a story without an event", { name: "Club", deck: { stories: [{ title: "Talk" }] } }],
    ["text instead of an object", "Club"],
    ["a list", [1]],
  ])("falls back and reports the problem for %s", (_case, stored) => {
    const { content, problem } = resolveClubContent(stored, community);
    expect(content).toEqual(fallbackContent);
    expect(problem).toBeTruthy();
  });

  it("keeps the language, the short name and the hidden link when another field is broken", () => {
    const basics = { language: "az", shortName: "Club", isWhatsappHidden: true };
    const { content } = resolveClubContent({ name: "Big", ...basics, theme: { ink: "red" } }, community);
    expect(content).toEqual({ ...fallbackContent, ...basics });
  });

  it("hides the WhatsApp group when the flag itself is broken", () => {
    const { content } = resolveClubContent({ name: "Big", isWhatsappHidden: "yes" }, community);
    expect(content).toEqual({ ...fallbackContent, isWhatsappHidden: true });
  });
});

describe("resolveClubContents", () => {
  const stored = {
    language: "az",
    languages: ["az", "en", "ru"],
    name: { az: "Klub", en: "Club", ru: "Клуб" },
    tagline: { az: "Salam", en: "Hello" },
    gallery: { title: "Foto" },
    photoAlts: { [photoId]: { az: "Zal", en: "A hall" } },
  };

  it("gives plain texts in every language, and the default one where a text is missing", () => {
    const { content, translations, problem } = resolveClubContents(stored, community);
    expect(problem).toBeNull();
    expect(content).toMatchObject({ language: "az", name: "Klub", tagline: "Salam" });
    expect(translations.en).toMatchObject({
      language: "en",
      name: "Club",
      tagline: "Hello",
      gallery: { title: "Foto" },
      photoAlts: { [photoId]: "A hall" },
    });
    expect(translations.ru).toMatchObject({ language: "ru", name: "Клуб", tagline: "Salam" });
    expect(Object.keys(translations)).toEqual(["en", "ru"]);
  });

  it("has no translations for a club in one language", () => {
    expect(resolveClubContents(fullContent, community)).toEqual({
      content: fullContent,
      defaultLanguage: "en",
      translations: {},
      problem: null,
    });
  });

  it.each([
    ["an unknown language", { ...stored, name: { az: "Klub", xx: "Club" } }],
    ["no text in the default language", { ...stored, name: { en: "Club" } }],
    ["a text that is too long", { ...stored, name: { az: "Klub", en: "C".repeat(121) } }],
  ])("reports %s", (_case, content) => {
    expect(resolveClubContents(content, community).problem).toBeTruthy();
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

  it("keeps the shared pages and dialogs white next to the grey page of the deck", () => {
    const css = buildClubThemeCss(resolveClubTheme({ background: "#112233" }, "deck"), "deck");
    expect(css).toContain("--club-background:#112233;");
    expect(css).toContain("--background:#FFFFFF;");
    expect(css).toContain("html,body{background:#FFFFFF}");
  });

  // The whole text, because the first club is live: adding a template must not change it.
  it("never changes for the club template", () => {
    expect(buildClubThemeCss(resolveClubTheme(undefined, "club"), "club")).toBe(
      ":root{--club-background:#FBF8F6;--club-surface:#EADDF7;--club-ink:#2A1E30;" +
        "--club-muted:#6E6474;--club-primary:#5B2D86;--club-accent:#E3799C;" +
        "--club-line:color-mix(in srgb, #2A1E30 12%, #FBF8F6);--background:#FBF8F6;" +
        "--foreground:#2A1E30;--card-foreground:#2A1E30;--popover-foreground:#2A1E30;" +
        "--muted-foreground:#6E6474;--primary:#5B2D86;" +
        "--primary-soft:color-mix(in srgb, #5B2D86 20%, transparent);" +
        "--primary-foreground:#FFFFFF;--accent:#5B2D86;--accent-foreground:#FFFFFF;" +
        '--ring:#5B2D86;--font-sans:"Inter", ui-sans-serif, system-ui, sans-serif}' +
        "html,body{background:#FBF8F6}",
    );
    expect(CLUB_FONTS_URLS.club).toBe(
      "https://fonts.googleapis.com/css2?family=Geologica:wght@500;600;800&family=Inter:wght@400;500;600&display=swap",
    );
  });

  it("gives the deck template its own colours, which the content can still change", () => {
    expect(resolveClubTheme({ accent: "#00FF00" }, "deck")).toEqual({
      background: "#E6E7E9",
      surface: "#FDFDFD",
      ink: "#17181A",
      muted: "#5B5E64",
      primary: "#1D5FC4",
      accent: "#00FF00",
    });
  });

  it("replaces every font of the shared pages on a deck address", () => {
    const css = buildClubThemeCss(resolveClubTheme(undefined, "deck"), "deck");
    for (const variable of ["--font-sans", "--font-inter", "--font-geologica"]) {
      expect(css).toContain(`${variable}:"Albert Sans"`);
    }
    expect(css).not.toContain('"Inter"');
    expect(CLUB_FONTS_URLS.deck).toContain("family=Albert+Sans:wght@400;500;600");
  });
});
