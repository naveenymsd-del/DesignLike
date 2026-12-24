-- =============================================================================
-- 20261223000004_user_library.sql
-- Per-user library: saved resources, collections, recently viewed, downloads.
-- =============================================================================

create table public.saved_resources (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  resource_id  uuid not null references public.resources (id) on delete cascade,
  created_at   timestamptz not null default now(),
  constraint saved_resources_user_resource_key unique (user_id, resource_id)
);
create index saved_resources_resource_id_idx on public.saved_resources (resource_id);

create table public.collections (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  name         text not null check (char_length(name) between 1 and 80),
  slug         text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  description  text check (description is null or char_length(description) <= 500),
  visibility   text not null default 'private' check (visibility in ('private', 'public')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint collections_user_slug_key unique (user_id, slug)
);
create index collections_visibility_idx on public.collections (visibility) where visibility = 'public';

create table public.collection_items (
  id             uuid primary key default gen_random_uuid(),
  collection_id  uuid not null references public.collections (id) on delete cascade,
  resource_id    uuid not null references public.resources (id) on delete cascade,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  constraint collection_items_collection_resource_key unique (collection_id, resource_id)
);
create index collection_items_resource_id_idx on public.collection_items (resource_id);

create table public.recently_viewed (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  resource_id  uuid not null references public.resources (id) on delete cascade,
  viewed_at    timestamptz not null default now(),
  -- upsert target: onConflict "user_id,resource_id"
  constraint recently_viewed_user_resource_key unique (user_id, resource_id)
);
create index recently_viewed_user_viewed_at_idx on public.recently_viewed (user_id, viewed_at desc);
create index recently_viewed_resource_id_idx on public.recently_viewed (resource_id);

-- Written by the download route with the service role; users can read their own.
create table public.downloads (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references public.profiles (id) on delete set null,
  resource_id  uuid not null references public.resources (id) on delete cascade,
  file_id      uuid references public.resource_files (id) on delete set null,
  file_name    text not null check (char_length(file_name) between 1 and 200),
  created_at   timestamptz not null default now()
);
create index downloads_user_created_idx on public.downloads (user_id, created_at desc);
create index downloads_resource_created_idx on public.downloads (resource_id, created_at desc);
create index downloads_file_id_idx on public.downloads (file_id);

create trigger collections_set_updated_at
  before update on public.collections
  for each row execute function public.set_updated_at();
