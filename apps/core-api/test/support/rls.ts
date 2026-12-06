import { randomUUID } from "node:crypto";
import { sql, type Transaction } from "kysely";
import type { DB } from "@luhive/db";
import { testEmail, testExternalId } from "./fixtures";

type Tx = Transaction<DB>;

/**
 * Helpers for testing row-level security.
 *
 * Tests connect as the database owner, which bypasses RLS, so fixtures are
 * written freely. `actAs` then switches the transaction to the `authenticated`
 * role with a JWT for one user: from there every statement is judged by the
 * policies exactly as a request from that user's browser would be.
 */

/** A community created by `creatorId`. No membership row is added: see `addMember`. */
export async function createCommunity(tx: Tx, creatorId: string): Promise<string> {
  const slug = testExternalId("rls-community");
  const result = await sql<{ id: string }>`
    insert into public.communities (name, slug, created_by)
    values (${slug}, ${slug}, ${creatorId})
    returning id
  `.execute(tx);
  return result.rows[0]!.id;
}

export async function addMember(
  tx: Tx,
  communityId: string,
  userId: string,
  role: "owner" | "admin" | "moderator" | "member",
): Promise<void> {
  await sql`
    insert into public.community_members (community_id, user_id, role)
    values (${communityId}, ${userId}, ${role})
  `.execute(tx);
}

export async function createEvent(
  tx: Tx,
  communityId: string,
  createdBy: string,
  status: "draft" | "published" = "published",
): Promise<string> {
  const slug = testExternalId("rls-event");
  const result = await sql<{ id: string }>`
    insert into public.events (community_id, title, event_type, start_time, timezone, created_by, slug, status)
    values (${communityId}, ${slug}, 'online', now() + interval '7 days', 'UTC', ${createdBy}, ${slug}, ${status}::public.event_status)
    returning id
  `.execute(tx);
  return result.rows[0]!.id;
}

export async function addCollaboration(
  tx: Tx,
  input: {
    eventId: string;
    communityId: string;
    role: "host" | "co-host";
    status: "pending" | "accepted" | "rejected";
    invitedBy: string;
  },
): Promise<string> {
  const result = await sql<{ id: string }>`
    insert into public.event_collaborations (event_id, community_id, role, status, invited_by)
    values (${input.eventId}, ${input.communityId}, ${input.role}, ${input.status}, ${input.invitedBy})
    returning id
  `.execute(tx);
  return result.rows[0]!.id;
}

export async function addRegistration(tx: Tx, eventId: string, userId: string): Promise<string> {
  const result = await sql<{ id: string }>`
    insert into public.event_registrations (event_id, user_id, is_verified, approval_status)
    values (${eventId}, ${userId}, true, 'approved')
    returning id
  `.execute(tx);
  return result.rows[0]!.id;
}

export async function addVisit(tx: Tx, eventId: string, communityId: string): Promise<string> {
  const result = await sql<{ id: string }>`
    insert into public.event_visits (event_id, community_id, session_id)
    values (${eventId}, ${communityId}, ${testExternalId("rls-session")})
    returning id
  `.execute(tx);
  return result.rows[0]!.id;
}

/**
 * Everything after this runs under RLS as `userId`, until `actAsOwner`.
 * `set_config` is run first, while still the connection role; the role switch
 * is last so nothing after it runs with elevated rights.
 */
export async function actAs(tx: Tx, userId: string): Promise<void> {
  await switchRole(tx, "authenticated", { sub: userId, role: "authenticated" });
}

/** Everything after this runs under RLS as a signed-out visitor. */
export async function actAsAnon(tx: Tx): Promise<void> {
  await switchRole(tx, "anon", { role: "anon" });
}

/** Back to the connection role, which bypasses RLS: to add fixtures or read the truth. */
export async function actAsOwner(tx: Tx): Promise<void> {
  await sql`reset role`.execute(tx);
}

async function switchRole(tx: Tx, role: "authenticated" | "anon", claims: object): Promise<void> {
  await sql`reset role`.execute(tx);
  await sql`select set_config('request.jwt.claims', ${JSON.stringify(claims)}, true)`.execute(tx);
  await sql.raw(`set local role ${role}`).execute(tx);
}

/** Postgres "insufficient_privilege": an RLS WITH CHECK or a missing column grant refused the write. */
export const DENIED = "42501";

/**
 * Runs `statement` inside a savepoint and returns the SQLSTATE it failed with,
 * or null when it succeeded. A refused write aborts the transaction, so the
 * savepoint is what lets a test carry on and assert afterwards.
 */
export async function failureCode(tx: Tx, statement: () => Promise<unknown>): Promise<string | null> {
  await sql`savepoint rls_probe`.execute(tx);
  try {
    await statement();
    await sql`release savepoint rls_probe`.execute(tx);
    return null;
  } catch (error) {
    await sql`rollback to savepoint rls_probe`.execute(tx);
    return (error as { code?: string }).code ?? "unknown";
  }
}

/** Number of rows a statement changed, as a plain number. */
export function affected(result: { numAffectedRows?: bigint }): number {
  return Number(result.numAffectedRows ?? 0n);
}
