-- The directory matchmaker can now leave whole kinds of people out ("no
-- investors"): `p_types` keeps only entries whose type is in the list, inside
-- the similarity search, so the limit is filled with people who qualify.
-- Filtering after the search would leave too few of them.
--
-- Null or empty `p_types` returns exactly what the three-argument version did.
-- That version is dropped so a call with named arguments has one candidate;
-- callers that pass only the first three arguments keep working through the
-- default.

drop function if exists directory.match_entries(text, extensions.vector, int);

create function directory.match_entries(
  p_listing text,
  p_query extensions.vector(1024),
  p_limit int default 30,
  p_types text[] default null
)
returns table (entry_slug text, similarity double precision)
language sql
stable
set search_path = ''
as $$
  select e.entry_slug,
         1 - (e.embedding operator(extensions.<=>) p_query) as similarity
  from directory.embeddings e
  where e.listing = p_listing
    and (
      p_types is null
      or cardinality(p_types) = 0
      or exists (
        select 1
        from directory.entries n
        where n.listing = e.listing
          and n.slug = e.entry_slug
          and n.data->>'type' = any(p_types)
      )
    )
  order by e.embedding operator(extensions.<=>) p_query
  limit least(greatest(p_limit, 1), 100);
$$;

revoke all on function directory.match_entries(text, extensions.vector, int, text[]) from public, anon, authenticated;
grant execute on function directory.match_entries(text, extensions.vector, int, text[]) to service_role;
