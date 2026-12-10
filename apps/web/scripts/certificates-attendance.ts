// Certificates of attendance for a regular (non-hackathon) event: one per registrant,
// no teams, no rankings. Safe to re-run: one certificate per registration, codes stay.
// Spec: docs/hackathon-certificates.md ("Attendance certificates").
//
//   pnpm certificates:attendance --event <slug> --community <slug> --dry-run
//   pnpm certificates:attendance --event <slug> --community <slug>
//   pnpm certificates:attendance --event <slug> --community <slug> --contacts out.csv
//
// Who gets one (--who):
//   attended   checked in at the door (default)
//   approved   every approved registrant who said they're going, checked in or not
// Validation by default; --prod for production (people only, never agents).
// --contacts writes the LuhiveMailService CSV (Name,Email,Greeting,Event_title,Certificate_link),
// with the owner key in each link. Emails go out from there, not from this script.
import { sql, type NodeClient } from "@luhive/db/node";
import { fail, readFlags } from "./test-env";
import { loadAppEnv, newCode, openDb, tidyName, writeCsv } from "./certificates-lib";

type Who = "attended" | "approved";
type Recipient = {
  registration_id: string;
  user_id: string | null;
  name: string | null;
  email: string | null;
  is_attended: boolean;
};
type EventRow = { id: string; title: string; is_hackathon: boolean };

const { flags } = readFlags(process.argv.slice(2));
const eventSlug = typeof flags.event === "string" ? flags.event : undefined;
const communitySlug = typeof flags.community === "string" ? flags.community : undefined;
const who = (typeof flags.who === "string" ? flags.who : "attended") as Who;
const prod = flags.prod === true;
if (!eventSlug || !communitySlug || !["attended", "approved"].includes(who)) {
  fail(
    "Usage: pnpm certificates:attendance --event <slug> --community <slug> [--who attended|approved] [--dry-run] [--contacts <out.csv>] [--prod]",
  );
}

async function findEvent(db: NodeClient): Promise<EventRow> {
  const { rows } = await sql<EventRow>`
    select e.id, e.title, e.is_hackathon
    from events e join communities c on c.id = e.community_id
    where e.slug = ${eventSlug} and c.slug = ${communitySlug}`.execute(db);
  if (rows.length !== 1) fail(`No event "${eventSlug}" in community "${communitySlug}".`);
  if (rows[0].is_hackathon) fail("This is a hackathon: use certificates:match and certificates:issue instead.");
  return rows[0];
}

async function loadRecipients(db: NodeClient, eventId: string): Promise<Recipient[]> {
  const { rows } = await sql<Recipient & { approval_status: string | null; rsvp_status: string | null }>`
    select r.id as registration_id, r.user_id, coalesce(r.is_attended, false) as is_attended,
      r.approval_status::text as approval_status, r.rsvp_status::text as rsvp_status,
      nullif(btrim(coalesce(p.full_name, r.anonymous_name)), '') as name,
      lower(btrim(coalesce(u.email, r.anonymous_email))) as email
    from event_registrations r
    left join profiles p on p.id = r.user_id
    left join auth.users u on u.id = r.user_id
    where r.event_id = ${eventId}
    order by name`.execute(db);

  const approved = rows.filter(
    (r) => (r.approval_status ?? "approved") === "approved" && (r.rsvp_status ?? "going") === "going",
  );
  const attended = rows.filter((r) => r.is_attended);
  console.log(`${rows.length} registrations · ${approved.length} approved and going · ${attended.length} checked in`);

  const chosen = who === "attended" ? attended : approved;
  if (who === "attended" && attended.length === 0) {
    fail("Nobody was checked in at this event. Re-run with --who approved to certify every approved registrant.");
  }
  const incomplete = chosen.filter((r) => !r.name || !r.email);
  if (incomplete.length) {
    console.log(`! Skipping ${incomplete.length} without a name or email: ${incomplete.map((r) => r.registration_id).join(", ")}`);
  }
  return chosen.filter((r) => r.name && r.email).map((r) => ({ ...r, name: tidyName(r.name!) }));
}

async function issue(db: NodeClient, eventId: string, recipients: Recipient[]) {
  await db.transaction().execute(async (trx) => {
    for (const r of recipients) {
      await sql`
        insert into event_certificates (
          code, event_id, registration_id, user_id, recipient_email, recipient_name, team_name, award,
          event_title, event_date, community_name, community_slug)
        select ${newCode()}, e.id, ${r.registration_id}, ${r.user_id}, ${r.email}, ${r.name}, null, 'attendee',
          e.title, (e.start_time at time zone coalesce(e.timezone, 'UTC'))::date, c.name, c.slug
        from events e join communities c on c.id = e.community_id
        where e.id = ${eventId}
        on conflict (event_id, registration_id) do update set
          user_id = coalesce(excluded.user_id, event_certificates.user_id),
          recipient_email = excluded.recipient_email,
          recipient_name = excluded.recipient_name,
          event_title = excluded.event_title,
          event_date = excluded.event_date,
          community_name = excluded.community_name,
          community_slug = excluded.community_slug,
          updated_at = now()
        where (event_certificates.recipient_name, event_certificates.event_title,
               event_certificates.community_name, event_certificates.recipient_email)
          is distinct from
              (excluded.recipient_name, excluded.event_title, excluded.community_name, excluded.recipient_email)`.execute(trx);
    }
  });

  const { rows } = await sql<{ total: number; stale: number }>`
    select count(*)::int as total,
      count(*) filter (where registration_id is null or registration_id <> all(${recipients.map((r) => r.registration_id)}::uuid[]))::int as stale
    from event_certificates where event_id = ${eventId} and revoked_at is null`.execute(db);
  console.log(`\nIssued. ${rows[0].total} live certificates for this event.`);
  if (rows[0].stale) {
    console.log(`! ${rows[0].stale} live certificates are outside this run (e.g. no longer checked in). Revoke by hand if needed.`);
  }
}

async function writeContacts(db: NodeClient, eventId: string, path: string) {
  loadAppEnv(prod);
  const CertificateOwner = await import("../app/modules/certificates/server/certificate-owner.server");
  const origin = (process.env.APP_URL ?? "https://luhive.com").replace(/\/$/, "");
  const { rows } = await sql<{ code: string; recipient_name: string; recipient_email: string; event_title: string }>`
    select code, recipient_name, recipient_email, event_title from event_certificates
    where event_id = ${eventId} and revoked_at is null
    order by recipient_name`.execute(db);
  writeCsv(
    path,
    ["Name", "Email", "Greeting", "Event_title", "Certificate_link"],
    rows.map((r) => ({
      Name: r.recipient_name,
      Email: r.recipient_email,
      Greeting: "Salam",
      Event_title: r.event_title,
      Certificate_link: `${origin}/certificate/${r.code}?k=${CertificateOwner.key(r.code)}`,
    })),
  );
  console.log(`Wrote ${rows.length} contacts to ${path} (links on ${origin})`);
}

async function main() {
  const db = openDb(prod);
  try {
    const event = await findEvent(db);
    console.log(`${event.title}`);
    const recipients = await loadRecipients(db, event.id);
    console.log(`\nAttendee (${who}): ${recipients.length}`);
    for (const r of recipients) console.log(`  ${r.name}${r.user_id ? "" : "  (no account)"}`);
    if (flags["dry-run"] === true) {
      console.log("\nDry run: nothing written.");
      return;
    }
    await issue(db, event.id, recipients);
    if (typeof flags.contacts === "string") await writeContacts(db, event.id, flags.contacts);
  } finally {
    await db.destroy();
  }
}

main().catch((error) => fail(error instanceof Error ? error.message : String(error)));
