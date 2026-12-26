export { communityEventsMeta as meta } from "~/modules/community/model/community-home-meta";

import { useOutletContext, useLocation } from "react-router";
import { useEffect, useRef } from "react";
import { EventsContent } from "~/modules/events/components/event-list/events-content";
import type { Database } from "~/shared/models/database.types";

type Community = Database["public"]["Tables"]["communities"]["Row"];
type Event = Database["public"]["Tables"]["events"]["Row"];

interface OutletContext {
  community: Community | null;
  loading: boolean;
  slug: string;
  activeTab: 'upcoming' | 'past';
  onEventClick?: (event: Event) => void;
}

export default function EventsIndex() {
  const { community, loading, slug, activeTab, onEventClick } = useOutletContext<OutletContext>();
  const location = useLocation();
  const hasRestoredScrollRef = useRef(false);
  const savedScrollRef = useRef<number | null>(null);

  const navigationState = location.state as { events?: Event[] } | null;
  const initialEvents = navigationState?.events || [];

  useEffect(() => {
    const handleScrollSave = ((event: CustomEvent<number>) => {
      savedScrollRef.current = event.detail;
    }) as EventListener;
    window.addEventListener("saveOverlayScroll", handleScrollSave);
    return () => window.removeEventListener("saveOverlayScroll", handleScrollSave);
  }, []);

  useEffect(() => {
    if (initialEvents.length > 0 && !hasRestoredScrollRef.current) {
      if (savedScrollRef.current !== null) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            window.scrollTo(0, savedScrollRef.current!);
            hasRestoredScrollRef.current = true;
            savedScrollRef.current = null;
          });
        });
      } else {
        hasRestoredScrollRef.current = true;
      }
    }
  }, [initialEvents.length]);

  return (
    <EventsContent
      community={community}
      loading={loading}
      slug={slug}
      activeTab={activeTab}
      initialEvents={initialEvents}
      onEventClick={onEventClick}
    />
  );
}
