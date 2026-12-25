let isConsumed = false;

/**
 * True once per page load, when the visitor opened the current URL directly.
 * Reloads and Back are excluded so they keep their restored scroll position.
 */
export function consumeOpenedLink() {
  if (isConsumed) return false;
  isConsumed = true;
  const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  return entry?.type === "navigate" && entry.name === window.location.href;
}
