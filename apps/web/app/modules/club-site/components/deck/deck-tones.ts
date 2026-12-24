import type { DeckTone } from "~/modules/club-site/model/club-content";

type ToneColors = { background: string; text: string };

/** The accent is light, so its text is dark. White on the others is at least 4.5:1. */
export const DECK_TONE_COLORS: Record<DeckTone, ToneColors> = {
  primary: { background: "var(--club-primary)", text: "#fff" },
  accent: { background: "var(--club-accent)", text: "var(--club-ink)" },
  green: { background: "#12613f", text: "#fff" },
  red: { background: "#d3263a", text: "#fff" },
  ink: { background: "var(--club-ink)", text: "#fff" },
};
