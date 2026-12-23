import { lazy, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLoaderData, type HeadersFunction } from "react-router";

import type { Route } from "./+types/index";

import { clubSiteContext } from "~/modules/club-site/server/club-site-context.server";
import { loadClubHomePage } from "~/modules/club-site/server/club-home-loader.server";
import { meta as landingMeta } from "~/modules/landing/model/landing-meta";
import { loader as loadLandingPage } from "~/modules/landing/server/landing-loader.server";
import "~/shared/lib/i18n";

import type { LandingHubPreview } from "~/modules/landing/model/landing-hub-preview";
import { LandingNavbar } from "~/modules/landing/components/landing-navbar";
import { LandingAbout } from "~/modules/landing/components/landing-about";
import { LandingPartners } from "~/modules/landing/components/landing-partners";
import { LandingAcknowledgement } from "~/modules/landing/components/landing-acknowledgement";
import { LandingFeatures } from "~/modules/landing/components/landing-features";
import { LandingPricing } from "~/modules/landing/components/landing-pricing";
import { LandingFAQ } from "~/modules/landing/components/landing-faq";
import { LandingFooter } from "~/modules/landing/components/landing-footer";

// Loaded only on a club's own address, so the landing page does not carry it.
const ClubHomePage = lazy(() =>
  import("~/modules/club-site/templates/club-home-page").then((module) => ({
    default: module.ClubHomePage,
  })),
);

export async function loader(args: Route.LoaderArgs) {
  const clubSite = args.context.get(clubSiteContext);
  return clubSite ? loadClubHomePage(args, clubSite) : loadLandingPage(args);
}

export const headers: HeadersFunction = ({ loaderHeaders }) => loaderHeaders;

export function meta({ loaderData }: Route.MetaArgs) {
  return loaderData && "clubMeta" in loaderData ? loaderData.clubMeta : landingMeta();
}

export default function HomePage() {
  const loaderData = useLoaderData<typeof loader>();
  if ("clubHome" in loaderData) {
    return <ClubHomePage home={loaderData.clubHome} visitAnalytics={loaderData.visitAnalytics} />;
  }
  return <LandingPage hubPreview={loaderData.hubPreview} />;
}

function LandingPage({ hubPreview }: { hubPreview: LandingHubPreview | null }) {
  useTranslation();

  useEffect(() => {
    document.documentElement.style.scrollBehavior = "smooth";
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <LandingNavbar />
      <LandingAbout hubPreview={hubPreview} />
      <LandingPartners />
      <LandingAcknowledgement />
      <LandingFeatures />
      <LandingPricing />
      <LandingFAQ />
      <LandingFooter />
    </div>
  );
}
