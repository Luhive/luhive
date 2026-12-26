import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useMatches,
  useRouteLoaderData,
} from "react-router";
import { useEffect } from "react";

import { ClubHead } from "~/modules/club-site/components/club-head";
import {
  CLUB_SLUG_ATTRIBUTE,
  clubShortLinksMiddleware,
} from "~/modules/club-site/model/club-short-links";
import { toClubBrand } from "~/modules/club-site/server/club-brand.server";
import { clubSiteContext } from "~/modules/club-site/server/club-site-context.server";
import { clubSiteMiddleware } from "~/modules/club-site/server/club-site-middleware.server";
import { getUmamiSite } from "~/shared/lib/analytics/umami-site";
import { analytics } from "~/shared/lib/analytics/analytics";
import { readFirstTouchSource } from "~/shared/lib/first-touch.server";
import { sharedCacheGuardMiddleware } from "~/shared/lib/http/shared-cache-guard.server";
import { getPublicEnv } from "~/shared/lib/public-env";
import { supabaseMiddleware } from "~/shared/lib/supabase/supabase-middleware.server";
import { rememberBrowserTimezone } from "~/shared/lib/timezone-cookie";
import { PublicEnvScript } from "~/shared/components/public-env-script";

import type { Route } from "./+types/root";
import "./app.css";
import manrope400Url from "./assets/fonts/manrope-v20-latin_latin-ext-regular.woff2?url";
import manrope500Url from "./assets/fonts/manrope-v20-latin_latin-ext-500.woff2?url";
import manrope600Url from "./assets/fonts/manrope-v20-latin_latin-ext-600.woff2?url";
import manrope700Url from "./assets/fonts/manrope-v20-latin_latin-ext-700.woff2?url";
import { Toaster } from "~/shared/components/ui/sonner";
import { NavigationProgress } from "~/shared/components/navigation-progress";
import ErrorComponent from "./routes/error";
import { QueryProvider } from "~/shared/lib/query/query-provider";

export const middleware: Route.MiddlewareFunction[] = [
  sharedCacheGuardMiddleware,
  clubSiteMiddleware,
  supabaseMiddleware,
];

export const clientMiddleware: Route.ClientMiddlewareFunction[] = [clubShortLinksMiddleware];

export async function loader({ request, context }: Route.LoaderArgs) {
  const clubSite = context.get(clubSiteContext);
  return {
    firstTouchSource: readFirstTouchSource(request),
    publicEnv: getPublicEnv(),
    clubBrand: clubSite && toClubBrand(clubSite),
  };
}

export const links: Route.LinksFunction = () => [
  // Preload local Manrope font files for faster first paint
  { rel: "preload", href: manrope400Url, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  { rel: "preload", href: manrope500Url, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  { rel: "preload", href: manrope600Url, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  { rel: "preload", href: manrope700Url, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  // Nunito font for landing page logo
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
  { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Nunito:wght@200;300;400;500;600;700;800;900&display=swap" },
];

const DEFAULT_VIEWPORT = "width=device-width, initial-scale=1";

/** Routes in another language than English say so with `handle = { language: "az" }`. */
function usePageLanguage() {
  const matches = useMatches();
  return matches
    .map((match) => (match.handle as { language?: string } | undefined)?.language)
    .find(Boolean);
}

/** Routes opt into edge-to-edge layout with `handle = { viewportFit: "cover" }`. */
function useViewportContent() {
  const matches = useMatches();
  const isEdgeToEdge = matches.some(
    (match) => (match.handle as { viewportFit?: string } | undefined)?.viewportFit === "cover",
  );
  return isEdgeToEdge ? `${DEFAULT_VIEWPORT}, viewport-fit=cover` : DEFAULT_VIEWPORT;
}

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const viewportContent = useViewportContent();
  const pageLanguage = usePageLanguage();
  const rootData = useRouteLoaderData<typeof loader>("root");
  const umamiSite = getUmamiSite(rootData?.clubBrand?.hostname);

  useEffect(() => {
    analytics.trackPageView(location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    rememberBrowserTimezone();
  }, []);

  return (
    <html lang={pageLanguage ?? rootData?.clubBrand?.language ?? "en"} {...{ [CLUB_SLUG_ATTRIBUTE]: rootData?.clubBrand?.communitySlug }}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content={viewportContent} />
        {rootData && <PublicEnvScript env={rootData.publicEnv} />}
        <Meta />
        <Links />
        {rootData?.clubBrand && <ClubHead brand={rootData.clubBrand} />}
        <script
          defer
          src="/stats.js"
          data-website-id="f5c72579-b361-4002-bda5-bd5ffb7e247d"
          data-host-url={umamiSite.hostUrl}
          data-tag={umamiSite.tag}
          data-domains={umamiSite.domains}
          data-performance="true"
        />
      </head>
      <body>
        <NavigationProgress />
        {children}
        <Toaster position="bottom-right" />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {

  return (
    <QueryProvider>
      <Outlet />
    </QueryProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (!isRouteErrorResponse(error)) {
    console.error(error);
  }


  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error instanceof Error) {
    details = error.message || details;
    stack = error.stack;
  }

  return <ErrorComponent message={message} details={details} stack={stack} />;
}
