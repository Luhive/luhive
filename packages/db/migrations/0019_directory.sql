-- 0019_directory.sql
create schema if not exists directory;

revoke all on schema directory from public, anon, authenticated;
grant usage on schema directory to service_role;

create extension if not exists vector with schema extensions;

-- Matchmaker runs (phase 2)
create table directory.intents (
  id uuid primary key default gen_random_uuid(),
  listing text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  prompt text not null,
  matched_slugs text[] not null default '{}',
  saved boolean not null default false,
  created_at timestamptz not null default now()
);
create index intents_user_day_idx on directory.intents (user_id, created_at);

-- CSV downloads (phase 1)
create table directory.downloads (
  id uuid primary key default gen_random_uuid(),
  listing text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  filters jsonb not null default '{}',
  row_count int not null,
  created_at timestamptz not null default now()
);
create index downloads_user_day_idx on directory.downloads (user_id, created_at);

-- Semantic search (phase 2)
create table directory.embeddings (
  listing text not null,
  entry_slug text not null,
  content_hash text not null,
  embedding extensions.vector(1024) not null,
  primary key (listing, entry_slug)
);

alter table directory.intents enable row level security;
alter table directory.downloads enable row level security;
alter table directory.embeddings enable row level security;

grant select, insert, update, delete on all tables in schema directory to service_role;
