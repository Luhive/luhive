import { randomUUID } from "node:crypto";
import { sql, type Transaction } from "kysely";
import type { DB } from "@luhive/db";
import { afterAll, describe, expect, it } from "vitest";
import { closeTestDb, inRolledBackTx } from "./support/database";
import { testEmail, testExternalId } from "./support/fixtures";
import {
  DENIED,
  actAs,
  actAsAnon,
  actAsOwner,
  addCollaboration,
  addMember,
  addRegistration,
  addVisit,
  affected,
  createCommunity,
  createEvent,
  failureCode,
} from "./support/rls";

afterAll(closeTestDb);

type Tx = Transaction<DB>;

/**
 * One co-hosted event and everyone with a different relationship to it.
 *
 *   host community     founder (created it, no membership row), hostAdmin
 *                      (owner row, created the event), secondAdmin (admin
 *                      row, created nothing), moderator, member
 *   accepted co-host   coHostAdmin
 *   pending invite     pendingAdmin
 *   rejected invite    rejectedAdmin
 *   nobody             outsider
 *   attendees          attendee (registered), outsider is not
 */
async function world(tx: Tx, eventStatus: "draft" | "published" = "published") {
  const id = () => randomUUID();
  const w = {
    founder: id(), hostAdmin: id(), moderator: id(), member: id(), coHostAdmin: id(),
    coHostMember: id(), pendingAdmin: id(), pendingMember: id(), rejectedAdmin: id(), outsider: id(),
    attendee: id(), secondAdmin: id(),
    host: id(), coHost: id(), pending: id(), rejected: id(),
    // A community with no relation to the event, for invite attempts.
    other: id(),
    event: id(), hostRow: id(), acceptedRow: id(), pendingRow: id(), rejectedRow: id(),
  };

  const users = [
    w.founder, w.hostAdmin, w.moderator, w.member, w.coHostAdmin,
    w.coHostMember, w.pendingAdmin, w.pendingMember, w.rejectedAdmin, w.outsider, w.attendee,
    w.secondAdmin,
  ];
  const communities = [
    [w.host, w.founder], [w.coHost, w.coHostAdmin], [w.pending, w.pendingAdmin],
    [w.rejected, w.rejectedAdmin], [w.other, w.outsider],
  ] as const;
  const members = [
    [w.host, w.hostAdmin, "owner"], [w.host, w.moderator, "moderator"], [w.host, w.member, "member"],
    [w.coHost, w.coHostAdmin, "owner"], [w.coHost, w.coHostMember, "member"],
    [w.pending, w.pendingAdmin, "admin"], [w.pending, w.pendingMember, "member"],
    [w.rejected, w.rejectedAdmin, "admin"], [w.host, w.secondAdmin, "admin"],
  ] as const;
  const collaborations = [
    [w.hostRow, w.host, "host", "accepted"], [w.acceptedRow, w.coHost, "co-host", "accepted"],
    [w.pendingRow, w.pending, "co-host", "pending"], [w.rejectedRow, w.rejected, "co-host", "rejected"],
  ] as const;
  const eventSlug = testExternalId("rls-event");

  // One statement for the whole world: every statement is a round trip to a
  // remote database, and foreign keys are only checked when it ends.
  await sql`
    with new_users as (
      insert into auth.users (id, email, aud, role)
      select u.id, u.email, 'authenticated', 'authenticated'
      from unnest(${users}::uuid[], ${users.map(() => testEmail("rls"))}::text[]) as u(id, email)
    ), new_profiles as (
      insert into public.profiles (id, full_name)
      select u.id, 'RLS Test User' from unnest(${users}::uuid[]) as u(id)
    ), new_communities as (
      insert into public.communities (id, name, slug, created_by)
      select c.id, c.slug, c.slug, c.created_by
      from unnest(
        ${communities.map((c) => c[0])}::uuid[],
        ${communities.map(() => testExternalId("rls-community"))}::text[],
        ${communities.map((c) => c[1])}::uuid[]
      ) as c(id, slug, created_by)
    ), new_members as (
      insert into public.community_members (community_id, user_id, role)
      select m.community_id, m.user_id, m.role
      from unnest(
        ${members.map((m) => m[0])}::uuid[],
        ${members.map((m) => m[1])}::uuid[],
        ${members.map((m) => m[2])}::text[]
      ) as m(community_id, user_id, role)
    ), new_event as (
      insert into public.events (id, community_id, title, event_type, start_time, timezone, created_by, slug, status)
      values (${w.event}, ${w.host}, ${eventSlug}, 'online', now() + interval '7 days', 'UTC',
              ${w.hostAdmin}, ${eventSlug}, ${eventStatus}::public.event_status)
    )
    insert into public.event_collaborations (id, event_id, community_id, role, status, invited_by)
    select c.id, ${w.event}, c.community_id, c.role, c.status, ${w.hostAdmin}
    from unnest(
      ${collaborations.map((c) => c[0])}::uuid[],
      ${collaborations.map((c) => c[1])}::uuid[],
      ${collaborations.map((c) => c[2])}::text[],
      ${collaborations.map((c) => c[3])}::text[]
    ) as c(id, community_id, role, status)
  `.execute(tx);

  return w;
}

async function roleOf(tx: Tx, communityId: string, userId: string): Promise<string | null> {
  const result = await sql<{ role: string }>`
    select role from public.community_members
    where community_id = ${communityId} and user_id = ${userId}
  `.execute(tx);
  return result.rows[0]?.role ?? null;
}

async function collaboration(tx: Tx, id: string) {
  const result = await sql<{ event_id: string; community_id: string; role: string; status: string }>`
    select event_id, community_id, role, status from public.event_collaborations where id = ${id}
  `.execute(tx);
  return result.rows[0];
}

function insertMembership(tx: Tx, communityId: string, userId: string, role: string) {
  return sql`
    insert into public.community_members (community_id, user_id, role)
    values (${communityId}, ${userId}, ${role})
  `.execute(tx);
}

function insertCollaboration(
  tx: Tx,
  row: { eventId: string; communityId: string; role: string; status: string; invitedBy: string },
) {
  return sql`
    insert into public.event_collaborations (event_id, community_id, role, status, invited_by)
    values (${row.eventId}, ${row.communityId}, ${row.role}, ${row.status}, ${row.invitedBy})
  `.execute(tx);
}

async function visibleRegistrations(tx: Tx, eventId: string): Promise<number> {
  const result = await sql<{ count: string }>`
    select count(*)::text as count from public.event_registrations where event_id = ${eventId}
  `.execute(tx);
  return Number(result.rows[0]!.count);
}

async function visibleVisits(tx: Tx, eventId: string): Promise<number> {
  const result = await sql<{ count: string }>`
    select count(*)::text as count from public.event_visits where event_id = ${eventId}
  `.execute(tx);
  return Number(result.rows[0]!.count);
}

describe("community_members: joining and roles", () => {
  it("lets a signed-in user join any community as a plain member", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      await actAs(tx, w.outsider);
      expect(await failureCode(tx, () => insertMembership(tx, w.host, w.outsider, "member"))).toBeNull();

      await actAsOwner(tx);
      expect(await roleOf(tx, w.host, w.outsider)).toBe("member");
    });
  });

  it("uses the member default when no role is sent", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      await actAs(tx, w.outsider);
      const code = await failureCode(tx, () =>
        sql`insert into public.community_members (community_id, user_id) values (${w.host}, ${w.outsider})`.execute(tx),
      );
      expect(code).toBeNull();
    });
  });

  it.each(["owner", "admin", "moderator"])(
    "refuses a user inserting themselves as %s",
    async (role) => {
      await inRolledBackTx(async (tx) => {
        const w = await world(tx);

        await actAs(tx, w.outsider);
        expect(await failureCode(tx, () => insertMembership(tx, w.host, w.outsider, role))).toBe(DENIED);

        await actAsOwner(tx);
        expect(await roleOf(tx, w.host, w.outsider)).toBeNull();
      });
    },
  );

  it("refuses inserting a membership for someone else", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      await actAs(tx, w.outsider);
      expect(await failureCode(tx, () => insertMembership(tx, w.host, w.attendee, "member"))).toBe(DENIED);
    });
  });

  it("does not let a member, or an admin, change a role", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);
      await addMember(tx, w.host, w.attendee, "admin");

      // A plain member promoting themselves.
      await actAs(tx, w.member);
      const asMember = await sql`
        update public.community_members set role = 'owner'
        where community_id = ${w.host} and user_id = ${w.member}
      `.execute(tx);
      expect(affected(asMember)).toBe(0);

      // An admin promoting themselves to owner, and demoting the owner.
      await actAs(tx, w.attendee);
      const promote = await sql`
        update public.community_members set role = 'owner'
        where community_id = ${w.host} and user_id = ${w.attendee}
      `.execute(tx);
      const demote = await sql`
        update public.community_members set role = 'member'
        where community_id = ${w.host} and user_id = ${w.hostAdmin}
      `.execute(tx);
      expect(affected(promote)).toBe(0);
      expect(affected(demote)).toBe(0);

      await actAsOwner(tx);
      expect(await roleOf(tx, w.host, w.member)).toBe("member");
      expect(await roleOf(tx, w.host, w.attendee)).toBe("admin");
      expect(await roleOf(tx, w.host, w.hostAdmin)).toBe("owner");
    });
  });

  it("refuses promoting an existing membership through an upsert", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      await actAs(tx, w.member);
      const code = await failureCode(tx, () =>
        sql`
          insert into public.community_members (community_id, user_id, role)
          values (${w.host}, ${w.member}, 'member')
          on conflict (community_id, user_id) do update set role = 'owner'
        `.execute(tx),
      );
      expect(code).toBe(DENIED);

      await actAsOwner(tx);
      expect(await roleOf(tx, w.host, w.member)).toBe("member");
    });
  });

  it("refuses a signed-out visitor joining", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      await actAsAnon(tx);
      expect(await failureCode(tx, () => insertMembership(tx, w.host, w.outsider, "member"))).toBe(DENIED);
    });
  });

  it("no longer has a policy that lets a client update memberships", async () => {
    await inRolledBackTx(async (tx) => {
      const result = await sql<{ policyname: string }>`
        select policyname from pg_policies
        where schemaname = 'public' and tablename = 'community_members' and cmd = 'UPDATE'
      `.execute(tx);
      expect(result.rows).toEqual([]);
    });
  });

  it("still lets a user leave a community", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      await actAs(tx, w.member);
      const left = await sql`
        delete from public.community_members where community_id = ${w.host} and user_id = ${w.member}
      `.execute(tx);
      expect(affected(left)).toBe(1);
    });
  });
});

describe("event_collaborations: creating rows", () => {
  it("lets the event's creator insert the host row", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);
      // A fresh event with no host row yet, as right after creation.
      const event = await createEvent(tx, w.host, w.hostAdmin);

      await actAs(tx, w.hostAdmin);
      const code = await failureCode(tx, () =>
        insertCollaboration(tx, {
          eventId: event, communityId: w.host, role: "host", status: "accepted", invitedBy: w.hostAdmin,
        }),
      );
      expect(code).toBeNull();
    });
  });

  it("lets a moderator who created the event insert its host row", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);
      const event = await createEvent(tx, w.host, w.moderator);

      await actAs(tx, w.moderator);
      const code = await failureCode(tx, () =>
        insertCollaboration(tx, {
          eventId: event, communityId: w.host, role: "host", status: "accepted", invitedBy: w.moderator,
        }),
      );
      expect(code).toBeNull();
    });
  });

  it("lets an admin who did not create a draft event insert its host row and invite", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);
      // Created by the moderator, still a draft, no host row yet.
      const event = await createEvent(tx, w.host, w.moderator, "draft");

      // The founder has no membership row, so their own policies hide the draft.
      for (const [label, userId, invited] of [
        ["second admin", w.secondAdmin, null],
        ["founder", w.founder, w.other],
      ] as const) {
        await actAs(tx, userId);
        const code = await failureCode(tx, () =>
          invited === null
            ? insertCollaboration(tx, {
                eventId: event, communityId: w.host, role: "host", status: "accepted", invitedBy: userId,
              })
            : insertCollaboration(tx, {
                eventId: event, communityId: invited, role: "co-host", status: "pending", invitedBy: userId,
              }),
        );
        expect(code, label).toBeNull();
      }
    });
  });

  it("refuses a signed-out visitor inserting a collaboration", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      await actAsAnon(tx);
      const code = await failureCode(tx, () =>
        insertCollaboration(tx, {
          eventId: w.event, communityId: w.other, role: "co-host", status: "pending", invitedBy: w.hostAdmin,
        }),
      );
      expect(code).toBe(DENIED);
    });
  });

  it("lets a host admin, and the host community's creator, invite a co-host as pending", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);
      const second = await createCommunity(tx, w.outsider);

      await actAs(tx, w.hostAdmin);
      expect(
        await failureCode(tx, () =>
          insertCollaboration(tx, {
            eventId: w.event, communityId: w.other, role: "co-host", status: "pending", invitedBy: w.hostAdmin,
          }),
        ),
      ).toBeNull();

      // The founder has no membership row; the app treats them as owner.
      await actAs(tx, w.founder);
      expect(
        await failureCode(tx, () =>
          insertCollaboration(tx, {
            eventId: w.event, communityId: second, role: "co-host", status: "pending", invitedBy: w.founder,
          }),
        ),
      ).toBeNull();
    });
  });

  it("refuses attaching another community as an already-accepted co-host", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      await actAs(tx, w.hostAdmin);
      for (const status of ["accepted", "rejected"]) {
        const code = await failureCode(tx, () =>
          insertCollaboration(tx, {
            eventId: w.event, communityId: w.other, role: "co-host", status, invitedBy: w.hostAdmin,
          }),
        );
        expect(code, status).toBe(DENIED);
      }
    });
  });

  it("refuses a pending invite that arrives already stamped as accepted", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      await actAs(tx, w.hostAdmin);
      const code = await failureCode(tx, () =>
        sql`
          insert into public.event_collaborations (event_id, community_id, role, status, invited_by, accepted_at)
          values (${w.event}, ${w.other}, 'co-host', 'pending', ${w.hostAdmin}, now())
        `.execute(tx),
      );
      expect(code).toBe(DENIED);
    });
  });

  it("refuses making another community the host, or the host community a co-host", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);
      const event = await createEvent(tx, w.host, w.hostAdmin);

      await actAs(tx, w.hostAdmin);
      const foreignHost = await failureCode(tx, () =>
        insertCollaboration(tx, {
          eventId: event, communityId: w.other, role: "host", status: "accepted", invitedBy: w.hostAdmin,
        }),
      );
      const selfCoHost = await failureCode(tx, () =>
        insertCollaboration(tx, {
          eventId: event, communityId: w.host, role: "co-host", status: "pending", invitedBy: w.hostAdmin,
        }),
      );
      expect(foreignHost).toBe(DENIED);
      expect(selfCoHost).toBe(DENIED);
    });
  });

  it("refuses invites from people who do not run the event", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      // outsider administers `other`; coHostAdmin runs an accepted co-host;
      // member and moderator belong to the host community without running it.
      for (const [label, userId] of [
        ["outsider", w.outsider],
        ["accepted co-host admin", w.coHostAdmin],
        ["host member", w.member],
        ["host moderator", w.moderator],
      ] as const) {
        await actAs(tx, userId);
        const code = await failureCode(tx, () =>
          insertCollaboration(tx, {
            eventId: w.event, communityId: w.other, role: "co-host", status: "pending", invitedBy: userId,
          }),
        );
        expect(code, label).toBe(DENIED);
      }
    });
  });

  it("refuses an invite recorded under someone else's name", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      await actAs(tx, w.hostAdmin);
      const code = await failureCode(tx, () =>
        insertCollaboration(tx, {
          eventId: w.event, communityId: w.other, role: "co-host", status: "pending", invitedBy: w.founder,
        }),
      );
      expect(code).toBe(DENIED);
    });
  });
});

describe("event_collaborations: answering an invite", () => {
  it("lets an admin of the invited community accept", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      await actAs(tx, w.pendingAdmin);
      // The exact columns the app writes.
      const result = await sql`
        update public.event_collaborations
        set status = 'accepted', accepted_at = now(), updated_at = now()
        where id = ${w.pendingRow}
      `.execute(tx);
      expect(affected(result)).toBe(1);

      await actAsOwner(tx);
      expect((await collaboration(tx, w.pendingRow))?.status).toBe("accepted");
    });
  });

  it("lets an admin of the invited community reject", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      await actAs(tx, w.pendingAdmin);
      const result = await sql`
        update public.event_collaborations set status = 'rejected', updated_at = now()
        where id = ${w.pendingRow}
      `.execute(tx);
      expect(affected(result)).toBe(1);
    });
  });

  it("does not let anyone else answer for the invited community", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      for (const [label, userId] of [
        ["host admin", w.hostAdmin],
        ["host founder", w.founder],
        ["another co-host's admin", w.coHostAdmin],
        ["outsider", w.outsider],
      ] as const) {
        await actAs(tx, userId);
        const result = await sql`
          update public.event_collaborations set status = 'accepted' where id = ${w.pendingRow}
        `.execute(tx);
        expect(affected(result), label).toBe(0);
      }

      await actAsOwner(tx);
      expect((await collaboration(tx, w.pendingRow))?.status).toBe("pending");
    });
  });

  it("does not let a plain member of the invited community answer", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      await actAs(tx, w.pendingMember);
      const result = await sql`
        update public.event_collaborations set status = 'rejected', updated_at = now()
        where id = ${w.pendingRow}
      `.execute(tx);
      expect(affected(result)).toBe(0);

      await actAsOwner(tx);
      expect((await collaboration(tx, w.pendingRow))?.status).toBe("pending");
    });
  });

  it.each([
    ["role", sql`role = 'host'`],
    ["event_id", sql`event_id = event_id`],
    ["community_id", sql`community_id = community_id`],
    ["invited_by", sql`invited_by = invited_by`],
    ["invited_at", sql`invited_at = now()`],
  ])("refuses an invited admin rewriting %s on their own row", async (_column, assignment) => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      // Alone, and smuggled in next to a legitimate answer.
      await actAs(tx, w.pendingAdmin);
      const alone = await failureCode(tx, () =>
        sql`update public.event_collaborations set ${assignment} where id = ${w.pendingRow}`.execute(tx),
      );
      const withAnswer = await failureCode(tx, () =>
        sql`
          update public.event_collaborations
          set status = 'accepted', accepted_at = now(), ${assignment}
          where id = ${w.pendingRow}
        `.execute(tx),
      );
      expect(alone).toBe(DENIED);
      expect(withAnswer).toBe(DENIED);

      await actAsOwner(tx);
      expect(await collaboration(tx, w.pendingRow)).toMatchObject({
        event_id: w.event, community_id: w.pending, role: "co-host", status: "pending",
      });
    });
  });

  it("refuses an invited admin moving their row to another event as host", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);
      // An event the co-host has nothing to do with.
      const target = await createEvent(tx, w.other, w.outsider);

      await actAs(tx, w.pendingAdmin);
      const code = await failureCode(tx, () =>
        sql`
          update public.event_collaborations
          set event_id = ${target}, role = 'host', status = 'accepted', accepted_at = now()
          where id = ${w.pendingRow}
        `.execute(tx),
      );
      expect(code).toBe(DENIED);

      await actAsOwner(tx);
      expect(await collaboration(tx, w.pendingRow)).toMatchObject({
        event_id: w.event, role: "co-host", status: "pending",
      });
    });
  });

  it("refuses an answer that is not a clean accept or reject", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      await actAs(tx, w.pendingAdmin);
      for (const [label, assignment] of [
        ["left pending", sql`status = 'pending', updated_at = now()`],
        ["accepted without a timestamp", sql`status = 'accepted'`],
        ["rejected but stamped as accepted", sql`status = 'rejected', accepted_at = now()`],
      ] as const) {
        const code = await failureCode(tx, () =>
          sql`update public.event_collaborations set ${assignment} where id = ${w.pendingRow}`.execute(tx),
        );
        expect(code, label).toBe(DENIED);
      }
    });
  });

  it("lets an invite be answered only once", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      // Rejected earlier: cannot be turned into an accepted co-host later.
      await actAs(tx, w.rejectedAdmin);
      const reaccept = await sql`
        update public.event_collaborations
        set status = 'accepted', accepted_at = now(), updated_at = now()
        where id = ${w.rejectedRow}
      `.execute(tx);
      expect(affected(reaccept)).toBe(0);

      // Accepted earlier: a second answer changes nothing either.
      await actAs(tx, w.coHostAdmin);
      const again = await sql`
        update public.event_collaborations set status = 'rejected', updated_at = now()
        where id = ${w.acceptedRow}
      `.execute(tx);
      expect(affected(again)).toBe(0);

      await actAsOwner(tx);
      expect((await collaboration(tx, w.rejectedRow))?.status).toBe("rejected");
      expect((await collaboration(tx, w.acceptedRow))?.status).toBe("accepted");
    });
  });

  it("returns the row to the app when it accepts", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      // The app's accept is an UPDATE ... RETURNING *.
      await actAs(tx, w.pendingAdmin);
      const result = await sql<{ id: string; status: string }>`
        update public.event_collaborations
        set status = 'accepted', accepted_at = now(), updated_at = now()
        where id = ${w.pendingRow}
        returning *
      `.execute(tx);
      expect(result.rows).toMatchObject([{ id: w.pendingRow, status: "accepted" }]);
    });
  });

  it("refuses a host admin accepting on the invited community's behalf through an upsert", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      await actAs(tx, w.hostAdmin);
      const code = await failureCode(tx, () =>
        sql`
          insert into public.event_collaborations (event_id, community_id, role, status, invited_by)
          values (${w.event}, ${w.pending}, 'co-host', 'pending', ${w.hostAdmin})
          on conflict (event_id, community_id)
          do update set status = 'accepted', accepted_at = now()
        `.execute(tx),
      );
      expect(code).toBe(DENIED);

      await actAsOwner(tx);
      expect((await collaboration(tx, w.pendingRow))?.status).toBe("pending");
    });
  });

  it("does not let the host's own row be changed", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      await actAs(tx, w.hostAdmin);
      const result = await sql`
        update public.event_collaborations set status = 'rejected' where id = ${w.hostRow}
      `.execute(tx);
      expect(affected(result)).toBe(0);

      await actAsOwner(tx);
      expect((await collaboration(tx, w.hostRow))?.status).toBe("accepted");
    });
  });

  it("refuses any update from a signed-out visitor", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      await actAsAnon(tx);
      const code = await failureCode(tx, () =>
        sql`update public.event_collaborations set status = 'accepted' where id = ${w.pendingRow}`.execute(tx),
      );
      expect(code).toBe(DENIED);
    });
  });
});

describe.each(["published", "draft"] as const)("attendee data on a %s event", (eventStatus) => {
  async function withAttendees(tx: Tx) {
    const w = await world(tx, eventStatus);
    await addRegistration(tx, w.event, w.attendee);
    await addRegistration(tx, w.event, w.member);
    await addVisit(tx, w.event, w.host);
    // A visit that came through the rejected community's page.
    await addVisit(tx, w.event, w.rejected);
    return w;
  }

  it("shows registrations and visits to the people running the event", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await withAttendees(tx);

      for (const [label, userId] of [
        ["host admin", w.hostAdmin],
        ["host founder without a membership row", w.founder],
        ["host admin who did not create the event", w.secondAdmin],
        ["accepted co-host admin", w.coHostAdmin],
      ] as const) {
        await actAs(tx, userId);
        expect(await visibleRegistrations(tx, w.event), `${label}: registrations`).toBe(2);
        expect(await visibleVisits(tx, w.event), `${label}: visits`).toBe(2);
      }
    });
  });

  it("hides them from pending and rejected invitees, moderators, members and outsiders", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await withAttendees(tx);
      // Having created the event gives no access by itself.
      await sql`update public.events set created_by = ${w.moderator} where id = ${w.event}`.execute(tx);

      for (const [label, userId] of [
        ["pending invitee admin", w.pendingAdmin],
        ["rejected invitee admin", w.rejectedAdmin],
        ["host moderator who created the event", w.moderator],
        ["plain member of the accepted co-host", w.coHostMember],
        ["outsider", w.outsider],
      ] as const) {
        await actAs(tx, userId);
        expect(await visibleRegistrations(tx, w.event), `${label}: registrations`).toBe(0);
        expect(await visibleVisits(tx, w.event), `${label}: visits`).toBe(0);
      }
    });
  });

  it("still shows a user their own registration, and nothing else", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await withAttendees(tx);

      await actAs(tx, w.attendee);
      const rows = await sql<{ user_id: string }>`
        select user_id from public.event_registrations where event_id = ${w.event}
      `.execute(tx);
      expect(rows.rows.map((row) => row.user_id)).toEqual([w.attendee]);
      expect(await visibleVisits(tx, w.event)).toBe(0);
    });
  });

  it("returns nothing to a signed-out visitor, without an error", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await withAttendees(tx);

      await actAsAnon(tx);
      expect(await visibleRegistrations(tx, w.event)).toBe(0);
      expect(await visibleVisits(tx, w.event)).toBe(0);
    });
  });

  it("stops showing them once an accepted invite is rejected", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await withAttendees(tx);
      await sql`update public.event_collaborations set status = 'rejected' where id = ${w.acceptedRow}`.execute(tx);

      await actAs(tx, w.coHostAdmin);
      expect(await visibleRegistrations(tx, w.event)).toBe(0);
      expect(await visibleVisits(tx, w.event)).toBe(0);
    });
  });
});

describe("communities and events: the columns the rules trust", () => {
  it("refuses an admin making themselves the community's creator", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);
      await addRegistration(tx, w.event, w.attendee);

      await actAs(tx, w.secondAdmin);
      for (const [label, assignment] of [
        ["created_by", sql`created_by = ${w.secondAdmin}`],
        ["verified", sql`verified = true`],
        ["is_show", sql`is_show = false`],
        ["parent_community_id", sql`parent_community_id = ${w.other}`],
      ] as const) {
        const code = await failureCode(tx, () =>
          sql`update public.communities set ${assignment} where id = ${w.host}`.execute(tx),
        );
        expect(code, label).toBe(DENIED);
      }

      await actAsOwner(tx);
      const community = await sql<{ created_by: string; verified: boolean; is_show: boolean }>`
        select created_by, verified, is_show from public.communities where id = ${w.host}
      `.execute(tx);
      expect(community.rows[0]).toMatchObject({ created_by: w.founder, verified: false, is_show: true });
    });
  });

  it("does not let a moderator, member or outsider edit a community at all", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);
      await addRegistration(tx, w.event, w.attendee);

      for (const [label, userId] of [
        ["moderator", w.moderator],
        ["member", w.member],
        ["outsider", w.outsider],
      ] as const) {
        await actAs(tx, userId);
        const result = await sql`
          update public.communities set created_by = ${userId} where id = ${w.host}
        `.execute(tx);
        expect(affected(result), label).toBe(0);
        // And so no way into the attendee list.
        expect(await visibleRegistrations(tx, w.event), label).toBe(0);
      }
    });
  });

  it("still lets admins and the founder edit their community's profile", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      for (const [label, userId] of [
        ["owner", w.hostAdmin],
        ["admin", w.secondAdmin],
        ["founder without a membership row", w.founder],
      ] as const) {
        await actAs(tx, userId);
        const result = await sql`
          update public.communities
          set tagline = ${label}, logo_url = 'https://example.com/logo.png', cover_url = null
          where id = ${w.host}
        `.execute(tx);
        expect(affected(result), label).toBe(1);
      }
    });
  });

  it("refuses rewriting who created an event or which community owns it", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);
      await addRegistration(tx, w.event, w.attendee);

      // The events policy lets moderators and admins update events.
      for (const [label, userId] of [
        ["moderator", w.moderator],
        ["owner", w.hostAdmin],
      ] as const) {
        await actAs(tx, userId);
        const creator = await failureCode(tx, () =>
          sql`update public.events set created_by = ${w.moderator} where id = ${w.event} and created_by <> ${w.moderator}`.execute(tx),
        );
        const moved = await failureCode(tx, () =>
          sql`update public.events set community_id = ${w.other} where id = ${w.event}`.execute(tx),
        );
        expect(creator, `${label}: created_by`).toBe(DENIED);
        expect(moved, `${label}: community_id`).toBe(DENIED);
      }

      await actAsOwner(tx);
      const event = await sql<{ created_by: string; community_id: string }>`
        select created_by, community_id from public.events where id = ${w.event}
      `.execute(tx);
      expect(event.rows[0]).toEqual({ created_by: w.hostAdmin, community_id: w.host });
    });
  });

  it("still lets the event be edited, including sending the same community back", async () => {
    await inRolledBackTx(async (tx) => {
      const w = await world(tx);

      // The event editor writes community_id with its unchanged value.
      await actAs(tx, w.hostAdmin);
      const result = await sql`
        update public.events
        set title = 'Renamed', community_id = ${w.host}, status = 'draft'
        where id = ${w.event}
      `.execute(tx);
      expect(affected(result)).toBe(1);
    });
  });
});
