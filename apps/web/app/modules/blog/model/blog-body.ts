export type BlogBodyBlock = { kind: "heading" | "paragraph"; text: string };

const HEADING_MARK = "## ";

/** Splits the body at its empty lines. Line breaks inside a paragraph do not show. */
export function parseBlogBody(body: string): BlogBodyBlock[] {
  return body
    .split(/\n\s*\n/)
    .map((block) => block.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .map((text) =>
      text.startsWith(HEADING_MARK)
        ? { kind: "heading", text: text.slice(HEADING_MARK.length) }
        : { kind: "paragraph", text },
    );
}
