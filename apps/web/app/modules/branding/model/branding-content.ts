// Content for /branding. The files live in public/brand/ (generated from the
// master SVGs: public/landing/DesktopLogo.svg and assets/images/hub/luhive-mark.svg).
// To add or replace a variant, drop the SVG + PNG into public/brand/, list it here,
// and rebuild the ZIP: `cd public/brand && zip -q luhive-brand-assets.zip *.svg *.png`.

export const TILE_HEX = {
  light: "#FFFFFF",
  canvas: "#F6F4F1",
  dark: "#141414",
  orange: "#FF6D23",
} as const;

export const BRAND_SECTIONS = [
  { id: "naming", label: "Naming" },
  { id: "logo", label: "Logo" },
  { id: "mark", label: "Mark & icon" },
  { id: "clear-space", label: "Clear space" },
  { id: "colours", label: "Colours" },
  { id: "typography", label: "Typography" },
  { id: "misuse", label: "Misuse" },
  { id: "press", label: "Press" },
] as const;

export const BRAND_ZIP = "/brand/luhive-brand-assets.zip";
export const BRAND_CONTACT_EMAIL = "hi@luhive.com";

export type BrandTile = "light" | "canvas" | "dark" | "orange";

export type BrandAsset = {
  id: string;
  name: string;
  useOn: string;
  tile: BrandTile;
  /** Path without extension; `.svg` and `.png` both exist. */
  file: string;
  pngSize: string;
  kind: "logo" | "mark" | "icon";
};

export const LOGO_ASSETS: BrandAsset[] = [
  { id: "logo", name: "Logo", useOn: "Light backgrounds", tile: "canvas", file: "/brand/luhive-logo", pngSize: "1880 × 380", kind: "logo" },
  { id: "logo-on-dark", name: "Logo, reversed", useOn: "Dark backgrounds", tile: "dark", file: "/brand/luhive-logo-on-dark", pngSize: "1880 × 380", kind: "logo" },
  { id: "logo-white", name: "Logo, white", useOn: "Orange or photo backgrounds", tile: "orange", file: "/brand/luhive-logo-white", pngSize: "1880 × 380", kind: "logo" },
  { id: "logo-black", name: "Logo, black", useOn: "One-colour print, fax, stamps", tile: "light", file: "/brand/luhive-logo-black", pngSize: "1880 × 380", kind: "logo" },
];

export const MARK_ASSETS: BrandAsset[] = [
  { id: "mark", name: "Mark", useOn: "Light or dark backgrounds", tile: "canvas", file: "/brand/luhive-mark", pngSize: "1024 × 1024", kind: "mark" },
  { id: "mark-white", name: "Mark, white", useOn: "Orange or photo backgrounds", tile: "orange", file: "/brand/luhive-mark-white", pngSize: "1024 × 1024", kind: "mark" },
  { id: "mark-black", name: "Mark, black", useOn: "One-colour print", tile: "light", file: "/brand/luhive-mark-black", pngSize: "1024 × 1024", kind: "mark" },
];

export const ICON_ASSETS: BrandAsset[] = [
  { id: "app-icon", name: "App icon", useOn: "Avatars, social profiles", tile: "light", file: "/brand/luhive-app-icon", pngSize: "1024 × 1024", kind: "icon" },
  { id: "app-icon-dark", name: "App icon, dark", useOn: "Avatars on light feeds", tile: "canvas", file: "/brand/luhive-app-icon-dark", pngSize: "1024 × 1024", kind: "icon" },
  { id: "app-icon-light", name: "App icon, light", useOn: "Avatars on dark feeds", tile: "dark", file: "/brand/luhive-app-icon-light", pngSize: "1024 × 1024", kind: "icon" },
];

export type BrandColor = {
  name: string;
  role: string;
  hex: string;
  rgb: string;
  token: string;
  /** Text colour that reads on the swatch. */
  ink: "light" | "dark";
};

export const BRAND_COLORS: BrandColor[] = [
  { name: "Luhive Orange", role: "The mark, buttons and highlights.", hex: "#FF6D23", rgb: "255, 109, 35", token: "--primary", ink: "light" },
  { name: "Ink", role: "Wordmark, headings and text.", hex: "#141414", rgb: "20, 20, 20", token: "--landing-ink", ink: "light" },
  { name: "Canvas", role: "Warm page background.", hex: "#F6F4F1", rgb: "246, 244, 241", token: "--landing-canvas", ink: "dark" },
  { name: "White", role: "Cards and surfaces.", hex: "#FFFFFF", rgb: "255, 255, 255", token: "--background", ink: "dark" },
  { name: "Muted", role: "Secondary text.", hex: "#6B6B6B", rgb: "107, 107, 107", token: "--muted-foreground", ink: "light" },
];

export const BRAND_FONTS = [
  {
    name: "Manrope",
    role: "Product UI, headings and body text.",
    sample: "Where communities gather.",
    weights: [
      { label: "Regular", weight: 400 },
      { label: "Medium", weight: 500 },
      { label: "Semibold", weight: 600 },
      { label: "Bold", weight: 700 },
    ],
    href: "https://fonts.google.com/specimen/Manrope",
    fontFamily: "var(--font-sans)",
  },
  {
    name: "Geologica",
    role: "Display moments: the Hub, certificates, big numbers.",
    sample: "Doors open at 18:30.",
    weights: [
      { label: "Medium", weight: 500 },
      { label: "Bold", weight: 700 },
    ],
    href: "https://fonts.google.com/specimen/Geologica",
    fontFamily: "var(--font-geologica)",
  },
];

export const NAMING_RULES = {
  do: ["Luhive"],
  dont: ["LuHive", "LUHIVE", "luhive", "Lu Hive", "Luhive.com (as a name)"],
};

/** Misuse rules, each drawn as a broken example in the "Don't" grid. */
export const MISUSE = [
  { id: "recolor", label: "Don't recolour the mark." },
  { id: "stretch", label: "Don't stretch or squash the logo." },
  { id: "rotate", label: "Don't rotate the logo." },
  { id: "effects", label: "Don't add shadows, outlines or effects." },
  { id: "contrast", label: "Don't place it on low-contrast backgrounds." },
  { id: "rearrange", label: "Don't rearrange the mark and wordmark." },
] as const;

export type MisuseId = (typeof MISUSE)[number]["id"];

export const BOILERPLATE =
  "Luhive is the platform for communities that run events. Organisers create event pages, sell tickets, check people in and keep in touch with their members in one place, while members discover communities and events around them. Luhive is built in Baku, Azerbaijan.";
