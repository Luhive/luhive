import type { ClubContent, ClubTheme } from "~/modules/club-site/model/club-content";
import type { ClubTemplate } from "~/modules/club-site/model/club-site.types";

const DEFAULT_THEMES: Record<ClubTemplate, ClubTheme> = {
  club: {
    background: "#FBF8F6",
    surface: "#EADDF7",
    ink: "#2A1E30",
    muted: "#6E6474",
    primary: "#5B2D86",
    accent: "#E3799C",
  },
  deck: {
    background: "#E6E7E9",
    surface: "#FDFDFD",
    ink: "#17181A",
    muted: "#5B5E64",
    primary: "#1D5FC4",
    accent: "#FFC93C",
  },
};

export const CLUB_FONTS_URLS: Record<ClubTemplate, string> = {
  club: "https://fonts.googleapis.com/css2?family=Geologica:wght@500;600;800&family=Inter:wght@400;500;600&display=swap",
  deck: "https://fonts.googleapis.com/css2?family=Albert+Sans:wght@400;500;600&family=Onest:wght@400;500;600&display=swap",
};

const INTER = '"Inter", ui-sans-serif, system-ui, sans-serif';
// Albert Sans has no Cyrillic. The browser takes those letters, and only those, from Onest.
const ALBERT_SANS = '"Albert Sans", "Onest", "Helvetica Neue", Arial, sans-serif';

/**
 * The `font-*` utilities read these. Pages shared with Luhive ask for Inter and Geologica by
 * name, so a template with its own font replaces those two as well.
 */
const FONT_VARIABLES: Record<ClubTemplate, Record<string, string>> = {
  club: { "--font-sans": INTER },
  deck: {
    "--font-sans": ALBERT_SANS,
    "--font-inter": ALBERT_SANS,
    "--font-geologica": ALBERT_SANS,
  },
};

/**
 * The shared pages and dialogs of a club address. The grey of `deck` is only for its home page:
 * the white fields and buttons of the shared components cannot be seen on it.
 */
function getSharedBackground(theme: ClubTheme, template: ClubTemplate) {
  return template === "deck" ? "#FFFFFF" : theme.background;
}

export function resolveClubTheme(
  theme: ClubContent["theme"],
  template: ClubTemplate = "club",
): ClubTheme {
  return { ...DEFAULT_THEMES[template], ...theme };
}

/**
 * Colours for a whole club address. They go on `:root` because dialogs render outside the page.
 * Only values that passed the content schema may reach this, since it writes raw CSS.
 */
export function buildClubThemeCss(theme: ClubTheme, template: ClubTemplate = "club"): string {
  const sharedBackground = getSharedBackground(theme, template);
  const variables = {
    "--club-background": theme.background,
    "--club-surface": theme.surface,
    "--club-ink": theme.ink,
    "--club-muted": theme.muted,
    "--club-primary": theme.primary,
    "--club-accent": theme.accent,
    "--club-line": `color-mix(in srgb, ${theme.ink} 12%, ${theme.background})`,
    // The shared components (buttons, inputs, dialogs) read these.
    "--background": sharedBackground,
    "--foreground": theme.ink,
    "--card-foreground": theme.ink,
    "--popover-foreground": theme.ink,
    "--muted-foreground": theme.muted,
    "--primary": theme.primary,
    "--primary-soft": `color-mix(in srgb, ${theme.primary} 20%, transparent)`,
    "--primary-foreground": "#FFFFFF",
    "--accent": theme.primary,
    "--accent-foreground": "#FFFFFF",
    "--ring": theme.primary,
    ...FONT_VARIABLES[template],
  };
  const declarations = Object.entries(variables).map(([name, value]) => `${name}:${value}`);
  return `:root{${declarations.join(";")}}html,body{background:${sharedBackground}}`;
}
