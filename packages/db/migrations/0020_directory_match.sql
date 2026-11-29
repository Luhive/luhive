-- Similarity search for the directory matchmaker (docs/inmerge-2026-directory.md,
-- "Matchmaker logic"): the entries of one listing closest to a prompt embedding.
-- Called only from server routes with the service role, like the tables it reads.

create or replace function directory.match_entries(
  p_listing text,
  p_query extensions.vector(1024),
  p_limit int default 30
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
  order by e.embedding operator(extensions.<=>) p_query
  limit least(greatest(p_limit, 1), 100);
$$;

revoke all on function directory.match_entries(text, extensions.vector, int) from public, anon, authenticated;
grant execute on function directory.match_entries(text, extensions.vector, int) to service_role;
