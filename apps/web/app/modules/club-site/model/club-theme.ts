import type { ClubContent, ClubTheme } from "~/modules/club-site/model/club-content";

const DEFAULT_CLUB_THEME: ClubTheme = {
  background: "#FBF8F6",
  surface: "#EADDF7",
  ink: "#2A1E30",
  muted: "#6E6474",
  primary: "#5B2D86",
  accent: "#E3799C",
};

export const CLUB_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Geologica:wght@500;600;800&family=Inter:wght@400;500;600&display=swap";

export function resolveClubTheme(theme: ClubContent["theme"]): ClubTheme {
  return { ...DEFAULT_CLUB_THEME, ...theme };
}

/**
 * Colours for a whole club address. They go on `:root` because dialogs render outside the page.
 * Only values that passed the content schema may reach this, since it writes raw CSS.
 */
export function buildClubThemeCss(theme: ClubTheme): string {
  const variables = {
    "--club-background": theme.background,
    "--club-surface": theme.surface,
    "--club-ink": theme.ink,
    "--club-muted": theme.muted,
    "--club-primary": theme.primary,
    "--club-accent": theme.accent,
    "--club-line": `color-mix(in srgb, ${theme.ink} 12%, ${theme.background})`,
    // The shared components (buttons, inputs, dialogs) read these.
    "--background": theme.background,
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
    "--font-sans": '"Inter", ui-sans-serif, system-ui, sans-serif',
  };
  const declarations = Object.entries(variables).map(([name, value]) => `${name}:${value}`);
  return `:root{${declarations.join(";")}}html,body{background:${theme.background}}`;
}
