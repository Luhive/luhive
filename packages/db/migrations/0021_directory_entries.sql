-- The people of a directory listing (docs/inmerge-2026-directory.md). They live
-- here rather than in the repository so the list is not published with the
-- code; `apps/web/scripts/directory-import.ts` loads them from a local CSV.
-- Same access rules as the rest of the schema: service role only, RLS on, no policies.

create table directory.entries (
  listing text not null,
  slug text not null,
  -- Default order within the listing: earliest session first, then name.
  position int not null,
  -- One DirectoryPerson as the app reads it.
  data jsonb not null,
  primary key (listing, slug)
);
create index entries_listing_position_idx on directory.entries (listing, position);

alter table directory.entries enable row level security;

grant select, insert, update, delete on directory.entries to service_role;
