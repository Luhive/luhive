import { Routes } from "~/shared/lib/routing/routes";

/** Call after saving an event in the browser. The server skips drafts. A failure is not shown. */
export function announceEventToSearchClient(eventId: string) {
  fetch(Routes.api.events.searchNotice, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ eventId }),
    // The form leaves the page right after saving.
    keepalive: true,
  }).catch((error) => console.error("Failed to announce the event to search engines:", error));
}
