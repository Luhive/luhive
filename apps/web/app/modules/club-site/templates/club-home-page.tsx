import { ClubEventsSection } from "~/modules/club-site/components/club-events-section";
import { ClubFooter } from "~/modules/club-site/components/club-footer";
import { ClubHeader } from "~/modules/club-site/components/club-header";
import { ClubHero } from "~/modules/club-site/components/club-hero";
import { ClubValues } from "~/modules/club-site/components/club-values";
import { useClubBrand } from "~/modules/club-site/hooks/use-club-brand";
import type { ClubHome } from "~/modules/club-site/model/club-home.types";

/** The page at `/` on a club's own address. */
export function ClubHomePage({ home }: { home: ClubHome }) {
  const brand = useClubBrand();
  if (!brand) return null;

  return (
    <div className="min-h-screen bg-(--club-background) font-inter leading-[1.4] text-(--club-ink) antialiased">
      <ClubHeader brand={brand} viewer={home.viewer} />
      <main>
        <ClubHero home={home} brand={brand} />
        <ClubValues values={home.content.values ?? []} />
        <ClubEventsSection
          intro={home.content.events}
          events={home.events}
          communitySlug={brand.communitySlug}
        />
      </main>
      <ClubFooter brand={brand} />
    </div>
  );
}
