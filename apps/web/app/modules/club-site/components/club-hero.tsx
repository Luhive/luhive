import { ClubMembership } from "~/modules/club-site/components/club-membership";
import { ClubSocialPills } from "~/modules/club-site/components/club-social-pills";
import type { ClubHome } from "~/modules/club-site/model/club-home.types";
import type { ClubBrand } from "~/modules/club-site/model/club-site.types";
import { cn } from "~/shared/lib/utils/cn";

function MemberCount({ count }: { count: number }) {
  return (
    <p>
      <b className="block text-[15px] font-semibold">
        {count} {count === 1 ? "member" : "members"}
      </b>
      <span className="block text-[13px] text-(--club-muted)">joined here</span>
    </p>
  );
}

function NextMeetup({ label, coverUrl }: { label: string; coverUrl: string | null }) {
  return (
    <p
      className={cn(
        "inline-flex items-center rounded-full bg-white/70 pr-3.5 text-[14px] font-medium max-[760px]:flex",
        coverUrl
          ? "gap-2.5 py-1 pl-1 max-[760px]:rounded-2xl max-[760px]:p-2 max-[760px]:pr-3.5"
          : "gap-2 py-[7px] pl-3",
      )}
    >
      {coverUrl ? (
        <img
          src={coverUrl}
          alt=""
          className="size-7 shrink-0 rounded-full object-cover max-[760px]:size-11 max-[760px]:rounded-[10px]"
        />
      ) : (
        <span aria-hidden className="size-2 shrink-0 rounded-full bg-(--club-accent)" />
      )}
      {label}
    </p>
  );
}

export function ClubHero({ home, brand }: { home: ClubHome; brand: ClubBrand }) {
  const { name, tagline, heroImageUrl } = home.content;

  return (
    <div className="px-6 max-[760px]:px-3">
      <section
        className={cn(
          "grid items-center gap-10 rounded-[32px] bg-(--club-surface) py-14 pl-[max(24px,calc((100vw-1120px)/2-24px))] pr-24 max-[1100px]:px-10 max-[1100px]:py-12 max-[760px]:grid-cols-1 max-[760px]:gap-7 max-[760px]:rounded-3xl max-[760px]:px-5.5 max-[760px]:pb-7 max-[760px]:pt-8",
          heroImageUrl && "grid-cols-[minmax(0,1fr)_420px] max-[1100px]:grid-cols-[minmax(0,1fr)_320px]",
        )}
      >
        <div className="min-w-0">
          {home.nextMeetupLabel && (
            <NextMeetup label={home.nextMeetupLabel} coverUrl={home.nextEvent?.coverUrl ?? null} />
          )}
          <h1 className="my-7 break-words font-geologica text-[clamp(44px,6vw,80px)] font-extrabold leading-none tracking-[-0.04em] max-[760px]:my-5">
            {name}
          </h1>
          {tagline && (
            <p className="max-w-[520px] text-[19px] leading-normal text-(--club-muted) max-[760px]:text-[17px]">
              {tagline}
            </p>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-6 max-[760px]:gap-4.5">
            <ClubMembership
              communityId={home.communityId}
              communityName={brand.communityName}
              dashboardUrl={home.dashboardUrl}
              viewer={home.viewer}
            />
            {home.memberCount ? <MemberCount count={home.memberCount} /> : null}
          </div>
          {!heroImageUrl && (
            <div className="mt-8">
              <ClubSocialPills links={brand.socialLinks} />
            </div>
          )}
        </div>

        {heroImageUrl && (
          <div className="flex flex-col items-center gap-4 max-[760px]:order-first">
            <img
              src={heroImageUrl}
              alt=""
              fetchPriority="high"
              className="h-auto w-[420px] max-[1100px]:w-80 max-[760px]:w-[min(260px,70vw)]"
            />
            <ClubSocialPills links={brand.socialLinks} />
          </div>
        )}
      </section>
    </div>
  );
}
