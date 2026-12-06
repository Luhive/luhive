# Event collaboration audit

Date: 2026-12-06. Read-only audit of the event collaboration (co-host) flow: public page and routing, co-host dashboard and permissions, invite lifecycle, emails, and the RLS underneath.

50 issues: 4 critical, 9 high, 22 medium, 15 low. One more (SEC-11) was found while fixing.

## Fix status

Updated 2026-12-06, after six PRs merged to `main` and deployed to luhive.com, and migration 0023 applied to the production database.

| | Count | Issues |
|---|---|---|
| Fixed | 23 | SEC-1 to SEC-7, SEC-11, INV-1, EML-3, EML-7, PUB-1, PUB-2, DSH-1 to DSH-6, DSH-10, EML-1, EML-4, EML-11 |
| Partly fixed | 2 | DSH-7, EML-2 |
| Open | 26 | Everything else. No critical or high issue is open |

| PR | Contents |
|---|---|
| [#206](https://github.com/Luhive/luhive/pull/206) | SEC-2, SEC-4, SEC-7, EML-11 |
| [#207](https://github.com/Luhive/luhive/pull/207) | SEC-11 |
| [#208](https://github.com/Luhive/luhive/pull/208) | PUB-1, EML-1, EML-4 |
| [#209](https://github.com/Luhive/luhive/pull/209) | Co-host permissions: PUB-2, DSH-1 to DSH-6, DSH-10, part of DSH-7 and EML-2 |
| [#210](https://github.com/Luhive/luhive/pull/210) | RLS migration 0023: SEC-1, SEC-3, SEC-5, SEC-6 |
| [#213](https://github.com/Luhive/luhive/pull/213) | Invites for draft events, host and co-host notifications, no meeting link in member emails: INV-1, EML-3, EML-7 |

Shipped but not verified:

- Nothing was tested signed in as a host or co-host on production.
- No real registration was run to confirm the new email recipients and wording.
- Whether `CRON_SECRET` is set in production. If it is missing, reminders are refused (SEC-7 fix).
- Whether EML-1 was the actual cause of Luhive's missing emails.

- **Status**: **C** = confirmed in code, **S** = suspected (needs production data or a runtime test).
- `baseline` = `packages/db/migrations/0000_baseline.sql`. Other paths are under `apps/web/app/` unless they start with `packages/` or `apps/`.

## Degrees

- **Critical**: exploitable by outsiders or any logged-in user; data or email abuse.
- **High**: core flow broken for real users, or personal data exposed to the wrong party.
- **Medium**: feature misbehaves or misleads, workaround exists.
- **Low**: edge case, cosmetic, or dormant.

## Reported symptoms and their causes

| Symptom | Cause | Issue | Fix |
|---|---|---|---|
| Clicking "Luhive" on the event page shows Summeet | Community layout never reloads when the slug changes | PUB-1 | Fixed (#208) |
| No "Manage event" for the co-host | Button checks membership of the URL community only; all links use the host URL | PUB-2 | Fixed (#209) |
| Co-host can do almost nothing in the dashboard | `requireEventManager` only ever admits the host community | DSH-1 | Fixed (#209) |
| No email when someone registers | Recipients need an owner/admin membership row with `notify_registrations = true`; creators without one are skipped (likely cause, unconfirmed for Luhive) | EML-1 | Fixed (#208); cause still unconfirmed |

## Security

| ID | Degree | Problem | Where | St. | Fix |
|---|---|---|---|---|---|
| SEC-1 | Critical | Any user can insert themselves into any community as `owner` (policy only checks `user_id`); "Admins can update memberships" has no WITH CHECK | baseline:1647, 1294 | S (depends on table grants) | **Fixed** (#210) |
| SEC-2 | Critical | `/api/events/collaboration-notification` has no auth: anyone can email all members of any community from Luhive's sender with arbitrary title and link; also logs member emails | `routes/api/events/collaboration-notification.tsx:8` | C | **Fixed** (#206) |
| SEC-3 | Critical | Collaboration UPDATE policy lets an admin rewrite `event_id`, `role`, `status` on their own row: become host or accepted co-host of any event, read its registrations, check people in | baseline:1529 | C (policy text) | **Fixed** (#210) |
| SEC-4 | Critical | Event update checks the `communityId` in the payload, not the caller; reminders, hackathon flags and custom questions are then written with the service role, so any logged-in user can overwrite them | `modules/events/server/event-update-action.server.ts:109` | C | **Fixed** (#206) |
| SEC-5 | High | Collaboration INSERT policy does not constrain `status` or target: a host admin can attach any community as an accepted co-host without consent | baseline:1515 | C | **Fixed** (#210) |
| SEC-6 | High | Registrations SELECT policy ignores collaboration status: pending and rejected invitees (and moderators) can read attendee names, emails, phones, answers. Same gap on `event_visits` | baseline:1320, 1544 | C | **Fixed** (#210) |
| SEC-7 | Medium | `CRON_SECRET` falls back to `"development-secret"`; if the env var is missing, anyone can trigger reminder runs | `modules/events/server/api-send-reminders.server.tsx:36` | S | **Fixed** (#206) |
| SEC-8 | Low | All collaboration rows are publicly readable, including pending/rejected and `invited_by` ids | baseline:1597 | C | Open |
| SEC-9 | Low | `event_reminders` / `sent_reminders` policies compare membership id to community id, so they never match (harmless today, writes use service role) | baseline:1543, 1686 | C | Open |
| SEC-10 | Low | Registration POST resolves the event with `publishedOnly: false`; draft-visible admins can register for unpublished events | `modules/events/server/event-detail-action.server.ts:113` | S | Open |
| SEC-11 | High | `/api/events/registration-confirmation` had no auth: anyone could send a Luhive-branded registration email to any address with arbitrary title and link. Found during the SEC-2 fix; nothing called it | `routes/api/events/registration-confirmation.tsx` (removed) | C | **Fixed** (#207) |

## Public page and routing

| ID | Degree | Problem | Where | St. | Fix |
|---|---|---|---|---|---|
| PUB-1 | High | Moving in-app between communities keeps the previous community's data: clicking "Luhive" shows Summeet's header, events and Join (which joins Summeet). Also affects `/events` and new-announcement | `routes/web/community-layout.tsx:5` | C | **Fixed** (#208) |
| PUB-2 | Medium | "Manage event" checks membership of the URL community only: co-host admin on the host URL sees no button; host admin on the co-host URL gets the registration form; creator without a membership row never sees it | `modules/events/server/event-detail-loader.server.ts:178`, `event-preview-sidebar.tsx:417` | C | **Fixed** (#209) |
| PUB-3 | Medium | Canonical URL, title, OG image and share links follow the URL community, so each co-hosted event has two canonicals | `event-detail-meta.ts:17`, `event-og-image.server.tsx:180` | C | Open |
| PUB-4 | Medium | Co-host URL 404s once the collaboration is removed or rejected; no redirect to the host URL | `modules/events/server/resolve-public-event.server.ts:63` | C | Open |
| PUB-5 | Low | Profile lists the admin's own draft events; links 404. Unordered `limit(50)` can drop rows | `modules/profile/data/profile-events-repo.server.ts:102` | C | Open |
| PUB-6 | Low | Hub shows only the host; event hidden if host has `is_show = false` even when the co-host is visible | `packages/db/migrations/0005_hub_events.sql:22` | C | Open |
| PUB-7 | Low | Legacy collaboration URL redirects to a route with no loader or component (blank page) | `routes/web/event-collaboration-legacy-redirect.tsx:24` | C | Open |
| PUB-8 | Low | "Upcoming/past" uses `start_time` on community listings but `end_time` on the event page and hub | `event-list.tsx:41`, `events-content.tsx:45` | C | Open |
| PUB-9 | Low | Event preview briefly shows the previous event's hosts | `event-preview-sidebar.tsx:89` | S | Open |
| PUB-10 | Low | Cmd/ctrl-click on a host name opens in the same tab | `modules/events/components/shared/hosted-by.tsx:88` | C | Open |

## Co-host dashboard and permissions

| ID | Degree | Problem | Where | St. | Fix |
|---|---|---|---|---|---|
| DSH-1 | High | `requireEventManager` says "host or co-host" but only checks the host community: co-hosts get 403 on attendee emails, ticket status, mark-paid, refund, receipts, hackathon teams | `modules/events/server/require-event-manager.server.ts:34` | C | **Fixed** (#209) |
| DSH-2 | Medium | Approve/reject buttons shown to co-hosts; server refuses after an optimistic update | `api-update-registration-status.server.tsx:57` | C | **Fixed** (#209) |
| DSH-3 | Medium | Delete attendee as co-host shows "removed" but deletes nothing (RLS, 0 rows, no error) | `attenders-table.tsx:~506`, baseline:1345 | C | **Fixed** (#209) |
| DSH-4 | Medium | Host-side delete goes direct to the DB and skips ticket-order release; the server action that does it is not registered in `routes.ts` | `api-delete-registration.server.tsx:67` | C | **Fixed** (#209) |
| DSH-5 | Medium | "Invite someone" button shown to co-hosts, returns 403 | `api-invite.server.ts:113` | C | **Fixed** (#209) |
| DSH-6 | Medium | Statistics allowed for co-hosts server-side, but no link in the UI | `event-list-admin.tsx:840` | C | **Fixed** (#209) |
| DSH-7 | Medium | Co-hosted events appear in the list only when published, with nothing marking them as co-hosted and no scanner/analytics entry | `modules/events/data/events-repo.client.ts:202` | C | **Partly** (#209): labelled as co-hosted with an analytics link; drafts still hidden, no scanner link |
| DSH-8 | Medium | Invite/remove co-host: app-level auth check is a no-op (always true); remove returns success when RLS deleted nothing and never checks the row belongs to the event | `modules/events/server/collaboration-action.server.ts:98, 402` | C | Open |
| DSH-9 | Medium | A host admin can delete the host row itself, after which the event can't be edited or invited to | baseline:1563 | C | Open |
| DSH-10 | Low | Check-in denied for a user who administers both host and co-host communities | `modules/events/server/api-check-in.server.ts:32` | C | **Fixed** (#209) |
| DSH-11 | Low | RLS grants moderators event and registration access, but the app never lets them into the dashboard | baseline:1302–1333 | C | Open |

### Co-host rules (decided 2026-12-06)

Implemented in `modules/events/model/event-access.ts` (`eventCapabilities`) and enforced by `modules/events/server/event-access.server.ts`.

| Area | Co-host admins | Host only |
|---|---|---|
| Attendee data | Emails, phones, answers, export | |
| Attendee actions | Check in, approve / reject, invite attendees | Remove attendees |
| Payments | See payment status, read-only | Mark paid, refund, receipts, price, payment instructions |
| Event | Edit details, hackathon teams, statistics | Co-host list, publish / cancel / delete |

### What an accepted co-host can do now

| Action | Before | Now |
|---|---|---|
| See event in dashboard | Only once published; nothing marks it as co-hosted | Labelled "Co-host"; drafts still hidden (needs RLS change) |
| View attendees | Emails and payment status blank | Full details and payment status |
| QR check-in | Works | Works, also for admins of both communities |
| Statistics | Direct URL only | Linked from the event list |
| Approve / reject | Buttons shown, server refuses | Works |
| Invite attendees | 403 | Works |
| Hackathon teams | 403 | Works |
| Delete attendee | Says "removed", deletes nothing | Hidden; host-only, and now goes through the server |
| Mark paid, refund, receipts | 403 | Hidden; host-only by decision |
| Edit event | Not available | **Not built yet**: decided as allowed, except price, payment instructions and status |
| Invite co-hosts | Not available | Host-only by decision |

## Invite lifecycle

| ID | Degree | Problem | Where | St. | Fix |
|---|---|---|---|---|---|
| INV-1 | High | Invites for draft events can't be opened (404); sidebar badge counts them but the list is empty; a direct accept flips the row then errors | `collaboration-invite-loader.server.ts:75`, `routes/dashboard/collab-requests.tsx:84` | C | **Fixed** (#213) |
| INV-2 | Medium | Accept/reject has no "still pending" check: double click sends the member blast twice; accepted↔rejected can be flipped any time | `modules/events/data/collaborations-repo.server.ts:175` | C | Open |
| INV-3 | Medium | After a rejection the community can never be re-invited; pending invites can't be cancelled | `collaborations-repo.server.ts:142`, `collaboration-list.tsx:117` | C | Open |
| INV-4 | Medium | Co-host cannot leave a collaboration; invites never expire | baseline:1563 | C | Open |
| INV-5 | Low | Host-row insert failure on event create is only logged, leaving an uneditable event | `event-create-action.server.ts:196` | S | Open |
| INV-6 | Low | Unused `accept-collaboration` / `reject-collaboration` intents are still reachable | `collaboration-action.server.ts:193` | C | Open |

## Emails

| ID | Degree | Problem | Where | St. | Fix |
|---|---|---|---|---|---|
| EML-1 | High | Registration notification only goes to owner/admin membership rows with `notify_registrations = true`; a community creator without that row gets nothing, the toggle shows ON and saving it fails | `send-registration-notification.server.ts:41`, `notification-settings-repo.server.ts:23` | C (code); S as cause for Luhive | **Fixed** (#208) |
| EML-2 | High | Paid / receipt / pay-at-door emails tell co-hosts to "mark them as paid" but they get 403; CTA goes to the public page; approval-required registrations carry no "needs approval" signal | `templates/event-registration-notification-email.tsx:97` | C | **Partly** (#209): co-host wording and dashboard link done; no "needs approval" signal yet |
| EML-3 | High | "Collaboration accepted" email to the host is never sent (only wired to an unused intent); reject and remove notify nobody | `collaboration-invite-action.server.ts:47` | C | **Fixed** (#213) |
| EML-4 | Medium | Co-hosts resolved by community name, which isn't unique: a same-named community receives registrant name and email; a `"` in the name drops the co-host | `send-registration-notification.server.ts:49` | C | **Fixed** (#208) |
| EML-5 | Medium | Accepting an invite created with the event re-sends "New event" to all host members, whenever it is accepted | `collaboration-invite-action.server.ts:84` | C | Open |
| EML-6 | Medium | Collaboration blasts show time in server UTC, not the event timezone | `collaboration-invite-action.server.ts:95` | C | Open |
| EML-7 | Medium | Collaboration and new-event blasts include the online meeting link for all members, bypassing approval and payment | `templates/new-collaboration-event-email.tsx:51` | C | **Fixed** (#213) |
| EML-8 | Medium | Registering via the co-host URL labels the co-host as host (and again as co-host); real host missing; paid path brands differently | `complete-event-registration.server.ts:606` | C | Open |
| EML-9 | Medium | Reschedule email skipped when any other field changes in the same save; other host admins not notified | `event-form.tsx:374` | C | Open |
| EML-10 | Medium | No email to anyone on event cancellation or deletion | `routes/dashboard/events.tsx:98` | C | Open |
| EML-11 | Medium | Accept blast is sent by the server fetching its own public URL; Cloudflare may block it and failures are only logged | `collaboration-invite-action.server.ts:127` | S | **Fixed** (#206) |
| EML-12 | Low | Invite email goes only to the co-host's creator, not its admins; send failures swallowed | `collaboration-action.server.ts:150` | C | Open |
| EML-13 | Low | Some links built from `url.origin` (http behind Cloudflare); reminders hard-code `https://luhive.com` | `api-event-schedule-update.server.tsx:96` | C | Open |
| EML-14 | Low | Draft → published on update sends no new-event email; new-event email goes to host members only | `notify-new-event.server.ts` | C | Open |
| EML-15 | Low | Member blast does one sequential user lookup per member; large communities may time out | `modules/community/utils/community-members.ts` | S | Open |
| EML-16 | Low | Paid confirmation can be sent twice on a retried webhook (5 s timeout, stamp set at the end) | `apps/integration-api/src/services/notify-paid-registration.ts:3` | S | Open |
| EML-17 | Low | Co-host admins receive the host's registration count and total revenue (product decision) | `send-paid-registration-confirmation.server.ts:144` | C | Open |

## Remaining work, in suggested order

1. **Verify what shipped**: the four items under "Shipped but not verified" above.
2. **RLS**: SEC-1, SEC-3, SEC-5 and SEC-6 are done (#210, migration `0023_tighten_collaboration_rls.sql`, 52 tests in `apps/core-api/test/rls.db.test.ts`). Further RLS hardening is parked on purpose, because data access is moving to separate backend APIs. Known and left open:
   - A registrant can update their own `event_registrations` row (`approval_status`, `is_verified`, `is_attended`, `checkin_token`) and insert an already-approved one, skipping approval and payment. Worth watching until the API move.
   - An admin can delete the owner's `community_members` row.
   - A community can be inserted already `verified`.
   - `kysely_migration` and `kysely_migration_lock` are writable by `anon` (seen on validation, production not checked).
   - DSH-8, DSH-9, SEC-8, SEC-9.
3. **Co-host event editing**: a co-host mode for the edit page and form, and the rest of DSH-7.
4. **Invite lifecycle and emails**: INV-1, EML-3 and EML-7 are done (#213). Left: the remaining INV-*, EML-* and PUB-*, all medium or low.

## Not covered

- Luhive's actual `community_members` rows and `notify_registrations` values (decides EML-1 as the cause).
- Attendee broadcasts, which live in the separate mail-service repo.
- Delivery and spam placement of the emails.
