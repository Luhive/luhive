import type { MetaDescriptor } from "react-router";

/** Search engines always get this address, whatever address the server saw. */
export const LUHIVE_ORIGIN = "https://luhive.com";

export function toStructuredDataTag(...nodes: object[]): MetaDescriptor {
  return { "script:ld+json": { "@context": "https://schema.org", "@graph": nodes } };
}

/** One line for a description tag. */
export function summarize(text: string, maxLength = 160) {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length > maxLength ? `${line.slice(0, maxLength - 1).trimEnd()}…` : line;
}
