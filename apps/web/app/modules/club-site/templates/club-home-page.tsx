import { ClubEventsSection } from "~/modules/club-site/components/club-events-section";
import { ClubFooter } from "~/modules/club-site/components/club-footer";
import { ClubGallerySection } from "~/modules/club-site/components/club-gallery-section";
import { ClubHeader } from "~/modules/club-site/components/club-header";
import { ClubHero } from "~/modules/club-site/components/club-hero";
import { ClubValues } from "~/modules/club-site/components/club-values";
import { useClubBrand } from "~/modules/club-site/hooks/use-club-brand";
import { useTrackClubVisit } from "~/modules/club-site/hooks/use-track-club-visit";
import type { ClubHome } from "~/modules/club-site/model/club-home.types";
import { toClubPath } from "~/modules/club-site/model/club-site-paths";
import type { VisitAnalytics } from "~/modules/community/utils/visit-tracker";
import { JoinQuestionsPrompt } from "~/modules/join-questions/components/join-questions-prompt";
import { Routes } from "~/shared/lib/routing/routes";

/** The page at `/` on a club's own address. */
export function ClubHomePage({
  home,
  visitAnalytics,
}: {
  home: ClubHome;
  visitAnalytics: VisitAnalytics;
}) {
  const brand = useClubBrand();
  useTrackClubVisit({
    communityId: home.communityId,
    communitySlug: brand?.communitySlug,
    analytics: visitAnalytics,
  });
  if (!brand) return null;

  const { viewer } = home;
  return (
    <div className="min-h-screen bg-(--club-background) font-inter leading-[1.4] text-(--club-ink) antialiased">
      <ClubHeader
        brand={brand}
        viewer={
          viewer && {
            id: viewer.id,
            full_name: viewer.name,
            avatar_url: viewer.avatarUrl,
            email: viewer.email,
            managedCommunities: [],
          }
        }
        isManager={viewer?.isManager ?? false}
        hasGallery={home.photos.length > 0}
      />
      <main>
        <ClubHero home={home} brand={brand} />
        <ClubValues values={home.content.values ?? []} />
        <ClubEventsSection
          intro={home.content.events}
          events={home.events}
          communitySlug={brand.communitySlug}
        />
        <ClubGallerySection
          intro={home.content.gallery}
          photos={home.photos}
          nextEvent={
            home.nextEvent && {
              url: toClubPath(
                Routes.community.event(brand.communitySlug, home.nextEvent.slug),
                brand.communitySlug,
              ),
              coverUrl: home.nextEvent.coverUrl,
            }
          }
          instagramUrl={brand.socialLinks.instagram}
        />
      </main>
      <ClubFooter brand={brand} />
      {viewer?.isMember && !viewer.isManager && (
        <JoinQuestionsPrompt communityId={home.communityId} communityName={brand.communityName} />
      )}
    </div>
  );
}
