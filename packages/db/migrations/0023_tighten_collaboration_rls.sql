--
-- Tightens the row-level security that guards communities and co-hosted
-- events. These tables are reachable straight from the browser with the anon
-- key, so the policies are the only gate; the app's own checks do not apply
-- to someone calling the API directly.
--
-- What was possible before, and is closed here:
--
--   * community_members: any signed-in user could insert themselves into any
--     community with role 'owner', and any admin could rewrite any membership
--     in their community (including making themselves owner).
--   * event_collaborations: a host admin could insert another community as an
--     already-accepted co-host, without its consent. A co-host admin could
--     rewrite event_id, role and status on their own row and so become host or
--     co-host of any event.
--   * event_registrations, event_visits: admins of a community with a pending
--     or rejected invite could read attendee names, emails, phones and answers.
--   * communities, events: a moderator or admin could rewrite created_by (or
--     move an event to another community). Every rule above trusts those
--     columns, so that would have been a way around all of them.
--
-- What the app does through these policies, and must keep working:
--
--   * a signed-in user joins a community as a plain member;
--   * the creator of an event inserts its host row, and the host side invites
--     a co-host as a pending row;
--   * an admin of the invited community accepts or rejects that invite;
--   * host admins and accepted co-host admins read an event's registrations.
--
-- Everything else on these tables (role changes, notification preferences,
-- approving registrations, statistics) goes through the service role and is
-- not affected.
--

-- ---------------------------------------------------------------------------
-- Who administers a community: an owner or admin member, or its creator. The
-- app treats the creator as owner even without a membership row, so the
-- policies do too. SECURITY DEFINER so the answer does not depend on which
-- rows the caller's own policies let them see.
-- ---------------------------------------------------------------------------

CREATE FUNCTION public.is_community_admin(p_community_id uuid) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.community_members cm
    WHERE cm.community_id = p_community_id
      AND cm.user_id = (SELECT auth.uid())
      AND cm.role IN ('owner', 'admin')
  ) OR EXISTS (
    SELECT 1
    FROM public.communities c
    WHERE c.id = p_community_id
      AND c.created_by = (SELECT auth.uid())
  );
$$;

-- Who runs an event and may therefore see its attendees: an admin of the
-- community that owns it, or an admin of a co-host community whose invite was
-- accepted. A pending or rejected invite gives nothing, and neither does
-- having created the event: this is the same rule the app applies.
--
-- SECURITY DEFINER for a second reason here: a co-host cannot read a draft
-- event through its own policies, and the answer must not change with the
-- event's status.
CREATE FUNCTION public.is_event_organizer(p_event_id uuid) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.events e
    WHERE e.id = p_event_id
      AND public.is_community_admin(e.community_id)
  ) OR EXISTS (
    SELECT 1
    FROM public.event_collaborations ec
    WHERE ec.event_id = p_event_id
      AND ec.role = 'co-host'
      AND ec.status = 'accepted'
      AND public.is_community_admin(ec.community_id)
  );
$$;

-- The community that owns an event, but only for someone on the event's own
-- side: its creator (who inserts the host row right after creating it, and may
-- be a moderator) or an admin of that community. NULL for everyone else, which
-- makes every comparison in the INSERT policy below fail.
--
-- SECURITY DEFINER so a founder without a membership row can still act on a
-- draft event, which their own policies would hide from them.
CREATE FUNCTION public.event_community_for_inviter(p_event_id uuid) RETURNS uuid
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  SELECT e.community_id
  FROM public.events e
  WHERE e.id = p_event_id
    AND (
      e.created_by = (SELECT auth.uid())
      OR public.is_community_admin(e.community_id)
    );
$$;

-- Policies call these for every role that queries the tables, anon included:
-- without EXECUTE a signed-out read would fail instead of returning no rows.
REVOKE ALL ON FUNCTION public.is_community_admin(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_event_organizer(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.event_community_for_inviter(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_community_admin(uuid) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_event_organizer(uuid) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.event_community_for_inviter(uuid) TO anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- communities and events: the columns everything above trusts
-- ---------------------------------------------------------------------------

-- is_community_admin trusts communities.created_by, and the collaboration
-- rules trust events.created_by and events.community_id. The existing UPDATE
-- policies let a moderator or admin change any column, so these could be
-- rewritten to pass every check in this file. A policy cannot compare the old
-- row with the new one, so a trigger pins them for browser and user-scoped
-- requests. It compares values, so a request that sends the same value back
-- (the event editor does) still works. The service role is not restricted.
CREATE FUNCTION public.protect_community_identity() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') AND (
    NEW.id IS DISTINCT FROM OLD.id
    OR NEW.created_by IS DISTINCT FROM OLD.created_by
    OR NEW.verified IS DISTINCT FROM OLD.verified
    OR NEW.is_show IS DISTINCT FROM OLD.is_show
    OR NEW.parent_community_id IS DISTINCT FROM OLD.parent_community_id
  ) THEN
    RAISE EXCEPTION 'id, created_by, verified, is_show and parent_community_id of a community cannot be changed by a client'
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_protect_community_identity
    BEFORE UPDATE ON public.communities
    FOR EACH ROW EXECUTE FUNCTION public.protect_community_identity();

CREATE FUNCTION public.protect_event_identity() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') AND (
    NEW.id IS DISTINCT FROM OLD.id
    OR NEW.created_by IS DISTINCT FROM OLD.created_by
    OR NEW.community_id IS DISTINCT FROM OLD.community_id
  ) THEN
    RAISE EXCEPTION 'id, created_by and community_id of an event cannot be changed by a client'
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_protect_event_identity
    BEFORE UPDATE ON public.events
    FOR EACH ROW EXECUTE FUNCTION public.protect_event_identity();

-- Editing a community is for its admins. The old policy had no WITH CHECK and
-- included moderators, whom the app never lets into the dashboard.
DROP POLICY "Community members with roles can update" ON public.communities;
CREATE POLICY "Community members with roles can update" ON public.communities
    FOR UPDATE
    USING (public.is_community_admin(id))
    WITH CHECK (public.is_community_admin(id));

-- ---------------------------------------------------------------------------
-- community_members
-- ---------------------------------------------------------------------------

-- The policies are dropped by exact name, without IF EXISTS: if a name here
-- does not match the database, the migration must stop rather than leave the
-- old, looser policy in place next to the new one (permissive policies are
-- OR-ed together). The check at the end of the file covers the same risk for
-- policies this file does not know about.

-- Joining is always as a plain member. Owners and admins are only ever created
-- by the server with the service role.
DROP POLICY "Users can join communities" ON public.community_members;
CREATE POLICY "Users can join communities" ON public.community_members
    FOR INSERT
    WITH CHECK (
        ((SELECT auth.uid()) = user_id)
        AND (role = 'member')
        AND (community_id IS NOT NULL)
    );

-- No client updates a membership: role changes and preferences are server
-- actions with their own checks. The old policy had no WITH CHECK, so it let
-- an admin set any role on any row of their community.
DROP POLICY "Admins can update memberships" ON public.community_members;

-- ---------------------------------------------------------------------------
-- event_collaborations
-- ---------------------------------------------------------------------------

-- Two rows may be inserted, both by the event's own side (its creator, or an
-- admin of the community that owns it):
--   * the host row, for the community that owns the event;
--   * an invite for another community, which starts pending. Only that
--     community can accept it, through the UPDATE policy below.
DROP POLICY "Community owners can invite collaborations" ON public.event_collaborations;
CREATE POLICY "Community owners can invite collaborations" ON public.event_collaborations
    FOR INSERT
    WITH CHECK (
        (invited_by = (SELECT auth.uid()))
        AND (
            (
                role = 'host'
                AND status = 'accepted'
                AND community_id = public.event_community_for_inviter(event_id)
            )
            OR (
                role = 'co-host'
                AND status = 'pending'
                AND accepted_at IS NULL
                AND community_id <> public.event_community_for_inviter(event_id)
            )
        )
    );

-- An admin of the invited community answers the invite, once: only a pending
-- row can be answered, so a rejected invite cannot be turned into an accepted
-- one later without the host inviting again. Host rows are never updated by a
-- client.
DROP POLICY "Community owners can update their collaborations" ON public.event_collaborations;
CREATE POLICY "Community owners can update their collaborations" ON public.event_collaborations
    FOR UPDATE
    USING (
        (role = 'co-host')
        AND (status = 'pending')
        AND public.is_community_admin(community_id)
    )
    WITH CHECK (
        (role = 'co-host')
        AND (
            (status = 'accepted' AND accepted_at IS NOT NULL)
            OR (status = 'rejected' AND accepted_at IS NULL)
        )
        AND public.is_community_admin(community_id)
    );

-- A policy cannot compare the old row with the new one, so which columns an
-- answer may touch is enforced with column privileges: only the status and its
-- timestamps. event_id, community_id, role and invited_by cannot be rewritten
-- by a client at all. The service role keeps its own, unrestricted grants.
REVOKE UPDATE ON TABLE public.event_collaborations FROM PUBLIC, anon, authenticated;
GRANT UPDATE (status, accepted_at, updated_at) ON TABLE public.event_collaborations TO authenticated;

-- ---------------------------------------------------------------------------
-- event_registrations
-- ---------------------------------------------------------------------------

-- Attendee data is for the people running the event (is_event_organizer).
-- Moderators are no longer included; the app never gave them the dashboard.
--
-- "Allow user to see their own registration" is a separate policy and stays.
DROP POLICY "Allow community admins to see all registrations" ON public.event_registrations;
CREATE POLICY "Allow community admins to see all registrations" ON public.event_registrations
    FOR SELECT
    USING (public.is_event_organizer(event_id));

-- ---------------------------------------------------------------------------
-- event_visits
-- ---------------------------------------------------------------------------

-- Same audience as registrations, decided by the event rather than by the
-- community recorded on the visit: that column is the page the visitor came
-- through, so a community whose invite was rejected could still read the
-- visits tagged with it. No client reads other people's visits today
-- (statistics use the service role), so this only removes access.
DROP POLICY "Community admins can view event visits" ON public.event_visits;
CREATE POLICY "Community admins can view event visits" ON public.event_visits
    FOR SELECT
    USING (public.is_event_organizer(event_id));

-- ---------------------------------------------------------------------------
-- Final check
-- ---------------------------------------------------------------------------

-- Permissive policies are OR-ed, so one extra policy for the same command
-- (added by hand in a dashboard, or surviving under a different name) would
-- quietly reopen what this file closes. Stop, and roll the whole migration
-- back, unless the commands tightened above are covered by exactly the
-- policies written here. Policies for other commands are left alone: the
-- databases are known to differ there (events, reading collaborations).
DO $$
DECLARE
  v_unexpected text;
  v_missing text;
BEGIN
  WITH guarded(tablename, cmd) AS (
    VALUES
      ('community_members', 'INSERT'),
      ('community_members', 'UPDATE'),
      ('event_collaborations', 'INSERT'),
      ('event_collaborations', 'UPDATE'),
      ('event_registrations', 'SELECT'),
      ('event_visits', 'SELECT'),
      ('communities', 'UPDATE')
  ), expected(tablename, cmd, policyname) AS (
    VALUES
      ('community_members', 'INSERT', 'Users can join communities'),
      ('event_collaborations', 'INSERT', 'Community owners can invite collaborations'),
      ('event_collaborations', 'UPDATE', 'Community owners can update their collaborations'),
      ('event_registrations', 'SELECT', 'Allow community admins to see all registrations'),
      ('event_registrations', 'SELECT', 'Allow user to see their own registration'),
      ('event_visits', 'SELECT', 'Community admins can view event visits'),
      ('communities', 'UPDATE', 'Community members with roles can update')
  ), actual AS (
    -- A policy FOR ALL applies to every command, so it counts against each.
    SELECT DISTINCT p.tablename::text AS tablename, g.cmd, p.policyname::text AS policyname
    FROM pg_catalog.pg_policies p
    JOIN guarded g ON g.tablename = p.tablename::text AND p.cmd IN (g.cmd, 'ALL')
    WHERE p.schemaname = 'public'
  )
  SELECT
    (SELECT string_agg(a.tablename || ' ' || a.cmd || ': ' || a.policyname, '; ')
       FROM actual a
       WHERE NOT EXISTS (
         SELECT 1 FROM expected e
         WHERE (e.tablename, e.cmd, e.policyname) = (a.tablename, a.cmd, a.policyname))),
    (SELECT string_agg(e.tablename || ' ' || e.cmd || ': ' || e.policyname, '; ')
       FROM expected e
       WHERE NOT EXISTS (
         SELECT 1 FROM actual a
         WHERE (a.tablename, a.cmd, a.policyname) = (e.tablename, e.cmd, e.policyname)))
  INTO v_unexpected, v_missing;

  IF v_unexpected IS NOT NULL OR v_missing IS NOT NULL THEN
    RAISE EXCEPTION 'RLS policies differ from what 0023 expects. Unexpected: [%]. Missing: [%].',
      coalesce(v_unexpected, 'none'), coalesce(v_missing, 'none');
  END IF;
END;
$$;
