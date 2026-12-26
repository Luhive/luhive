import {
  type RouteConfig,
  index,
  route,
  layout,
} from "@react-router/dev/routes";
import { CLUB_LANGUAGES } from "./modules/club-site/model/club-content-schema";

export default [
  // Landing page (standalone, no navigation layout)
  index("routes/web/index.tsx"),

  // The home page of a club in its other languages. 404 on luhive.com.
  ...CLUB_LANGUAGES.map((language) =>
    route(language, "routes/club/home.tsx", { id: `club-home-${language}` }),
  ),

  // Routes with top navigation layout
  layout("routes/web/layout.tsx", [
    route("hub-legacy", "routes/web/hub-legacy.tsx"),
    route("profile", "routes/web/profile.tsx"),
    // Hackathon certificates (docs/hackathon-certificates.md)
    route("certificate/:code", "routes/web/certificate.tsx"),
    route("c/:slug", "routes/web/community-layout.tsx", [
      index("routes/web/community-index.tsx"),
      route("announcements/new", "routes/web/announcement-new.tsx"),
      route(
        "announcements/:announcementId",
        "routes/web/announcement-detail.tsx",
      ),
      route("events", "routes/web/events-layout.tsx", [
        index("routes/web/events-index.tsx"),
      ]),
      route("events/:eventId", "routes/web/event-legacy-redirect.tsx"),
      route(
        "events/:eventId/collaboration",
        "routes/web/event-collaboration-legacy-redirect.tsx",
      ),
      route(":eventSlug/collaboration", "routes/web/event-collaboration.tsx"),
      route(":eventSlug/join/:code", "routes/web/event-team-join.tsx"),
      route(":eventSlug", "routes/web/event-detail.tsx", [
        route("register", "routes/web/event-register.tsx"),
      ]),
      route(
        ":eventSlug/invite/accept",
        "routes/web/event-invite-accept.tsx",
      ),
    ]),
    route(
      "c/:slug/collaboration-invite/:collaborationId",
      "routes/web/collaboration-invite.tsx",
    ),
    route("c/:slug/admin-invite/:inviteId", "routes/web/admin-invite.tsx"),
    // The community pages again, without `/c/:slug`, for a club's own address. 404 on luhive.com.
    // Keep in step with SHORT_PATHS and LUHIVE_SEGMENTS in club-site-paths.ts.
    layout("routes/club/community-layout.tsx", [
      route("announcements/:announcementId", "routes/club/announcement-detail.tsx"),
      route("events", "routes/club/events-layout.tsx", [
        index("routes/club/events-index.tsx"),
      ]),
      route(":eventSlug/join/:code", "routes/club/event-team-join.tsx"),
      route(":eventSlug", "routes/club/event-detail.tsx", [
        route("register", "routes/club/event-register.tsx"),
      ]),
      route(":eventSlug/invite/accept", "routes/club/event-invite-accept.tsx"),
    ]),
    // Directory: one page per event or topic (docs/inmerge-2026-directory.md)
    route("directory/inmerge-2026", "routes/web/directory-inmerge-2026.tsx"),
    // The blog in English and Azerbaijani (docs/blog.md)
    route("blog", "routes/web/blog.tsx"),
    route("blog/:postSlug", "routes/web/blog-post.tsx"),
    route("az/blog", "routes/web/blog-az.tsx"),
    route("az/blog/:postSlug", "routes/web/blog-post-az.tsx"),
    route("create-community", "routes/web/create-community.tsx"),
    route(
      "create-community/success",
      "routes/web/create-community-success.tsx",
    ),

    // route("c/:slug/events/:eventId/verify", "routes/web/event-verify.tsx"),
    // route(
    //   "c/:slug/events/:eventId/verification-sent",
    //   "routes/web/event-verification-sent.tsx",
    // ),
  ]),

  // Hub, standalone with its own navigation
  route("hub", "routes/web/hub.tsx"),
  route("login", "routes/auth/login.tsx"),
  route("signup", "routes/auth/register.tsx"),

  route("privacy-policy", "routes/web/privacy-policy.tsx"),
  route("terms-of-service", "routes/web/terms-conditions.tsx"),
  route("unsubscribe", "routes/web/unsubscribe.tsx"),
  // Newsletter of the blog (docs/newsletter.md)
  route("unsubscribe/newsletter", "routes/web/newsletter-unsubscribe.tsx"),
  route("az/unsubscribe/newsletter", "routes/web/newsletter-unsubscribe-az.tsx"),

  // Mobile app waitlist (docs/mobile-app-waitlist.md)
  route("app", "routes/web/mobile-app.tsx"),

  // Brand assets and guidelines
  route("branding", "routes/web/branding.tsx"),
  route("brand", "routes/web/branding-redirect.tsx", { id: "brand-redirect" }),
  route("press", "routes/web/branding-redirect.tsx", { id: "press-redirect" }),

  // Dashboard: parent route owns :slug, children are relative
  route("dashboard/:slug", "routes/dashboard/layout.tsx", [
    index("routes/dashboard/overview.tsx"),
    route("profile", "routes/dashboard/edit-profile.tsx"),
    route("events", "routes/dashboard/events.tsx"),
    route("collab-requests", "routes/dashboard/collab-requests.tsx"),
    route("announcements", "routes/dashboard/announcements.tsx"),
    route("announcements/new", "routes/dashboard/announcements-new.tsx"),
    route(
      "announcements/:announcementId/edit",
      "routes/dashboard/announcements-edit.tsx",
    ),
    route("events/:eventId/edit", "routes/dashboard/event-edit.tsx"),
    route("events/create", "routes/dashboard/events-create.tsx"),
    route(
      "events/create-external",
      "routes/dashboard/events-create-external.tsx",
    ),
    route(
      "events/:eventId/edit-external",
      "routes/dashboard/event-edit-external.tsx",
    ),
    route(
      "events/:eventId/statistics",
      "routes/dashboard/event-statistics.tsx",
    ),
    route("events/:eventId/scanner", "routes/dashboard/event-scanner.tsx"),
    route("attenders", "routes/dashboard/attenders.tsx"),
    route("forms", "routes/dashboard/forms.tsx"),
    route("forms/:formId", "routes/dashboard/forms-detail.tsx"),
    route("settings", "routes/dashboard/settings.tsx"),
  ]),

  route("logout", "routes/auth/logout.tsx"),

  route("auth/email-sent/verify", "routes/auth/verify-email-sent.tsx"),
  route("auth/email-sent/reset", "routes/auth/reset-password-email-sent.tsx"),

  route("auth/verify", "routes/auth/verify.tsx"),
  route("auth/verify-otp", "routes/auth/verify-otp.tsx"),
  route("auth/forgot-password", "routes/auth/forgot-password.tsx"),
  route("auth/verify/reset-password", "routes/auth/verify-reset-password.tsx"),

  // OG image generation
  route("api/og/event/:slug/:eventSlug", "routes/api/og/event.tsx"),
  route("api/og/hub/:week", "routes/api/og/hub.tsx"),
  route("api/og/app", "routes/api/og/app.tsx"),
  route("api/og/blog/:language/:postSlug?", "routes/api/og/blog.tsx"),
  route("api/og/certificate/:code", "routes/api/og/certificate.tsx"),
  route("api/certificates/share", "routes/api/certificates/share.tsx"),

  // Events API routes
  route("api/events/create", "routes/api/events/create.tsx"),
  route("api/events/update", "routes/api/events/update.tsx"),
  route("api/events/hackathon", "routes/api/events/hackathon.tsx"),
  route(
    "api/events/attenders-emails",
    "routes/api/events/attenders-emails.tsx",
  ),
  route("api/events/attenders-list", "routes/api/events/attenders-list.tsx"),
  route("api/events/invite", "routes/api/events/invite.tsx"),
  route("api/current-user", "routes/api/current-user.tsx"),
  route("api/profile/name", "routes/api/profile/name.tsx"),
  route("api/hub/events/:eventId/preview", "routes/api/hub/event-preview.tsx"),
  route("api/events/registration-state", "routes/api/events/registration-state.tsx"),
  route("api/events/event-statistics", "routes/api/events/event-statistics.tsx"),
  route("api/events/event-revenue", "routes/api/events/event-revenue.tsx"),
  route(
    "api/events/community-ticket-revenue",
    "routes/api/events/community-ticket-revenue.tsx",
  ),
  route(
    "api/events/update-registration-status",
    "routes/api/events/update-registration-status.tsx",
  ),
  route("api/events/ticket-orders", "routes/api/events/ticket-orders.tsx"),
  route("api/events/ticket-payment", "routes/api/events/ticket-payment.tsx"),
  route("api/events/ticket-receipt", "routes/api/events/ticket-receipt.tsx"),
  route(
    "api/events/payment-instructions",
    "routes/api/events/payment-instructions.tsx",
  ),
  route("api/events/search-notice", "routes/api/events/search-notice.tsx"),
  route("api/events/schedule-update", "routes/api/events/schedule-update.tsx"),
  route("api/events/send-reminders", "routes/api/events/send-reminders.tsx"),
  route("api/join-community", "routes/api/join-community.tsx"),
  route(
    "api/community/update-member-role",
    "routes/api/community/update-member-role.tsx",
  ),
  route("api/community/invites", "routes/api/community/invites.tsx"),
  route("api/community/club-address", "routes/api/community/club-address.tsx"),
  route("api/community/join-answers", "routes/api/community/join-answers.tsx"),
  route("api/community/join-form", "routes/api/community/join-form.tsx"),
  route("api/community/member-answers", "routes/api/community/member-answers.tsx"),
  route(
    "api/events/new-event-notification",
    "routes/api/events/new-event-notification.tsx",
  ),
  route(
    "api/internal/paid-registration-email",
    "routes/api/internal/paid-registration-email.tsx",
  ),
  route("api/events/check-in", "routes/api/events/check-in.tsx"),
  route("api/events/access", "routes/api/events/access.tsx"),
  route(
    "api/events/delete-registration",
    "routes/api/events/delete-registration.tsx",
  ),
  route(
    "api/announcements/new-announcement-notification",
    "routes/api/announcements/new-announcement-notification.tsx",
  ),
  route(
    "api/announcements/track-view",
    "routes/api/announcements/track-view.tsx",
  ),
  route(
    "api/announcements/track-email-open",
    "routes/api/announcements/track-email-open.tsx",
  ),

  // Integrations API routes (Google Forms)
  route(
    "api/integrations/google-forms/auth",
    "routes/api/integrations/google-forms/auth.tsx",
  ),
  route(
    "api/integrations/google-forms/callback",
    "routes/api/integrations/google-forms/callback.tsx",
  ),
  route(
    "api/integrations/google-forms/status",
    "routes/api/integrations/google-forms/status.tsx",
  ),
  route(
    "api/integrations/google-forms/list",
    "routes/api/integrations/google-forms/list.tsx",
  ),
  route(
    "api/integrations/google-forms/disconnect",
    "routes/api/integrations/google-forms/disconnect.tsx",
  ),
  route(
    "api/integrations/google-forms/:formId",
    "routes/api/integrations/google-forms/form-id.tsx",
  ),
  route(
    "api/integrations/google-forms/:formId/responses",
    "routes/api/integrations/google-forms/form-id-responses.tsx",
  ),

  // Formerly Netlify rewrites and an edge function.
  route("stats.js", "routes/stats.tsx"),
  // Not static files, because every club address has its own.
  route("robots.txt", "routes/robots.tsx"),
  route("sitemap.xml", "routes/sitemap.tsx"),
  // The blog for AI agents and feed readers (docs/blog.md)
  route("llms.txt", "routes/llms.tsx"),
  route("blog/rss.xml", "routes/web/blog-feed.tsx"),
  route("az/blog/rss.xml", "routes/web/blog-feed-az.tsx"),
  route("blog/:postSlug.md", "routes/web/blog-post-markdown.tsx"),
  route("az/blog/:postSlug.md", "routes/web/blog-post-markdown-az.tsx"),
  route("api/send", "routes/api/send.tsx"),
  route("tools", "routes/tools.tsx"),
  route("tools/*", "routes/tools-proxy.tsx"),
] satisfies RouteConfig;
