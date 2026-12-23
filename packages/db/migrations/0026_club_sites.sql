--
-- White label sites: a community served from its own address.
--
-- One row per site. The web app reads the visitor's hostname, finds the row
-- here and shows only that community. luhive.com never needs a row.
--
-- Only the service role reads this table. Tenant scoping lives in the web app.
--

CREATE TABLE public.club_sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id uuid NOT NULL UNIQUE REFERENCES public.communities(id) ON DELETE CASCADE,
  -- Bare lowercase host, as the browser sends it: no scheme, port or path.
  hostname text NOT NULL UNIQUE
    CHECK (hostname ~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$'),
  is_live boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.club_sites ENABLE ROW LEVEL SECURITY;

-- Default privileges grant everything on new tables to the API roles.
REVOKE ALL ON public.club_sites FROM anon, authenticated;
GRANT ALL ON public.club_sites TO service_role;
