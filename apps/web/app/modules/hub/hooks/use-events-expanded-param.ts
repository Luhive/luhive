import { useCallback } from "react";
import { useSearchParams } from "react-router";

const EVENTS_VIEW_PARAM = "events";
const EVENTS_VIEW_ALL = "all";

/** "See all" for events lives in `?events=all` so the expanded list can be shared. */
export function useEventsExpandedParam() {
  const [searchParams, setSearchParams] = useSearchParams();
  const isExpanded = searchParams.get(EVENTS_VIEW_PARAM) === EVENTS_VIEW_ALL;

  const setIsExpanded = useCallback(
    (nextIsExpanded: boolean) => {
      const next = new URLSearchParams(searchParams);
      if (nextIsExpanded) next.set(EVENTS_VIEW_PARAM, EVENTS_VIEW_ALL);
      else next.delete(EVENTS_VIEW_PARAM);
      setSearchParams(next, {
        replace: true,
        preventScrollReset: true,
        // The list is already loaded, so the toggle doesn't wait on any loader.
        defaultShouldRevalidate: false,
      });
    },
    [searchParams, setSearchParams],
  );

  return [isExpanded, setIsExpanded] as const;
}
