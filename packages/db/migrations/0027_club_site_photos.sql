--
-- White label sites: photos from a club's meetups, shown on the club page.
--
-- One row per photo. The file itself is in the club-site-photos bucket.
--
-- Only the service role reads and writes this table. Tenant scoping lives in the web app.
--

CREATE TABLE public.club_site_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  club_site_id uuid NOT NULL REFERENCES public.club_sites(id) ON DELETE CASCADE,
  storage_path text NOT NULL UNIQUE,
  alt text NOT NULL CHECK (char_length(alt) BETWEEN 1 AND 200),
  caption text CHECK (char_length(caption) <= 120),
  taken_on date,
  width integer NOT NULL CHECK (width > 0),
  height integer NOT NULL CHECK (height > 0),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX club_site_photos_club_site_id_sort_order_idx
  ON public.club_site_photos (club_site_id, sort_order);

ALTER TABLE public.club_site_photos ENABLE ROW LEVEL SECURITY;

-- Default privileges grant everything on new tables to the API roles.
REVOKE ALL ON public.club_site_photos FROM anon, authenticated;
GRANT ALL ON public.club_site_photos TO service_role;

-- Public, so anyone can view a photo by its link. No storage policies: only the server writes.
INSERT INTO storage.buckets (id, name, public) VALUES ('club-site-photos', 'club-site-photos', true)
ON CONFLICT (id) DO NOTHING;
