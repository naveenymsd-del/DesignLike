-- =============================================================================
-- 20261223000003_catalog.sql
-- Categories, tags, resources and their children (files, prompts, components,
-- component sources), inspiration and prompt-builder templates.
--
-- Premium protection: anything a buyer pays for lives in a separate table that
-- RLS gates on entitlement (component_sources, prompt_contents). The public
-- tables (resources, components, prompts) only hold catalogue metadata.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- categories
-- -----------------------------------------------------------------------------
create table public.categories (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  name            text not null check (char_length(name) between 1 and 80),
  description     text,
  icon            text,
  parent_id       uuid references public.categories (id) on delete set null,
  resource_types  text[] not null default '{}'
                  check (resource_types <@ array['website','landing-page','section','component','animated-component','background','typography','3d','prompt','figma','tool','inspiration','design-system']::text[]),
  href            text,
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint categories_not_own_parent check (parent_id is distinct from id)
);
create index categories_parent_id_idx on public.categories (parent_id);
create index categories_sort_order_idx on public.categories (sort_order);

-- -----------------------------------------------------------------------------
-- tags
-- -----------------------------------------------------------------------------
create table public.tags (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  name        text not null check (char_length(name) between 1 and 60),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- resources
-- -----------------------------------------------------------------------------
create table public.resources (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  title           text not null check (char_length(title) between 1 and 160),
  summary         text not null default '' check (char_length(summary) <= 500),
  description     text not null default '' check (char_length(description) <= 20000),
  resource_type   text not null check (resource_type in ('website','landing-page','section','component','animated-component','background','typography','3d','prompt','figma','tool','inspiration','design-system')),
  category_id     uuid references public.categories (id) on delete set null,
  -- NULL for DesignLike studio items, which use creator_slug/creator_name.
  creator_id      uuid references public.profiles (id) on delete set null,
  creator_slug    text check (creator_slug is null or char_length(creator_slug) <= 80),
  creator_name    text check (creator_name is null or char_length(creator_name) <= 120),
  preview_kind    text not null default 'image' check (preview_kind in ('live', 'poster', 'image')),
  preview_key     text,
  preview_image   text,                      -- storage path in public-previews
  gallery_images  text[] not null default '{}',
  demo_url        text check (demo_url is null or demo_url ~* '^https://'),
  library_key     text,
  prompt_slug     text,
  tech            text[] not null default '{}',
  styles          text[] not null default '{}',
  industries      text[] not null default '{}',
  tone            text not null default 'both' check (tone in ('light', 'dark', 'both')),
  animation       text[] not null default '{}',
  tier            text not null default 'free' check (tier in ('free', 'premium')),
  price_minor     integer not null default 0 check (price_minor >= 0),
  currency        char(3) not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  license_type    text not null default 'dl-free' check (license_type in ('dl-free', 'dl-standard', 'dl-extended')),
  is_featured     boolean not null default false,
  status          text not null default 'draft'
                  check (status in ('draft', 'pending_review', 'changes_requested', 'rejected', 'published', 'archived')),
  review_notes    text,
  compatibility   text[] not null default '{}',
  is_sample       boolean not null default false,
  published_at    timestamptz,
  download_count  integer not null default 0 check (download_count >= 0),
  view_count      integer not null default 0 check (view_count >= 0),
  search          tsvector generated always as (
                    setweight(to_tsvector('english'::regconfig, coalesce(title, '')), 'A')
                    || setweight(to_tsvector('english'::regconfig, coalesce(summary, '')), 'B')
                    || setweight(to_tsvector('english'::regconfig, coalesce(description, '')), 'C')
                  ) stored,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint resources_tier_price_check
    check ((tier = 'free' and price_minor = 0) or (tier = 'premium' and price_minor > 0)),
  constraint resources_owner_check
    check (creator_id is not null or creator_slug is not null),
  constraint resources_published_at_check
    check (status <> 'published' or published_at is not null)
);

create index resources_category_id_idx on public.resources (category_id);
create index resources_creator_id_idx on public.resources (creator_id);
create index resources_status_idx on public.resources (status);
create index resources_type_status_idx on public.resources (resource_type, status);
create index resources_tier_idx on public.resources (tier);
create index resources_published_at_idx on public.resources (published_at desc) where status = 'published';
create index resources_featured_idx on public.resources (is_featured) where is_featured;
create index resources_library_key_idx on public.resources (library_key) where library_key is not null;
create index resources_prompt_slug_idx on public.resources (prompt_slug) where prompt_slug is not null;
create index resources_search_idx on public.resources using gin (search);
create index resources_title_trgm_idx on public.resources using gin (title extensions.gin_trgm_ops);
create index resources_tech_idx on public.resources using gin (tech);
create index resources_styles_idx on public.resources using gin (styles);
create index resources_industries_idx on public.resources using gin (industries);

-- -----------------------------------------------------------------------------
-- Resource write guard (RLS cannot compare OLD and NEW).
--   * Sets published_at automatically when a resource becomes published.
--   * Admins / trusted backend: unrestricted.
--   * Creators: may only create rows for themselves as draft/pending_review,
--     may only move status between draft and pending_review, and can never
--     touch is_featured, is_sample, review_notes, published_at, counters or
--     ownership.
-- -----------------------------------------------------------------------------
create or replace function public.guard_resource_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' and new.published_at is null
     and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    new.published_at := now();
  end if;

  if public.is_trusted_backend() or public.is_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.creator_id is distinct from auth.uid() then
      raise exception 'You can only create resources as yourself' using errcode = '42501';
    end if;
    if new.status not in ('draft', 'pending_review') then
      raise exception 'New resources must be drafts or submitted for review' using errcode = '42501';
    end if;
    if new.is_featured or new.is_sample then
      raise exception 'Only admins can feature resources or mark them as samples' using errcode = '42501';
    end if;
    new.review_notes   := null;
    new.published_at   := null;
    new.download_count := 0;
    new.view_count     := 0;
    return new;
  end if;

  -- UPDATE by a non-admin (RLS already limits this to the owner's editable rows).
  if new.creator_id is distinct from old.creator_id then
    raise exception 'Resource ownership cannot be changed' using errcode = '42501';
  end if;
  if new.status is distinct from old.status and new.status not in ('draft', 'pending_review') then
    raise exception 'Creators can save drafts or submit for review; publishing is done by an admin' using errcode = '42501';
  end if;
  if new.is_featured is distinct from old.is_featured
     or new.is_sample is distinct from old.is_sample
     or new.review_notes is distinct from old.review_notes
     or new.published_at is distinct from old.published_at
     or new.download_count is distinct from old.download_count
     or new.view_count is distinct from old.view_count then
    raise exception 'That field is managed by DesignLike staff' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger resources_guard_write
  before insert or update on public.resources
  for each row execute function public.guard_resource_write();

-- Download counter, called by the download route with the service role only.
create or replace function public.increment_download_count(p_resource_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.resources set download_count = download_count + 1 where id = p_resource_id;
$$;

-- View counter, same contract.
create or replace function public.increment_view_count(p_resource_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.resources set view_count = view_count + 1 where id = p_resource_id;
$$;

revoke all on function public.increment_download_count(uuid) from public, anon, authenticated;
revoke all on function public.increment_view_count(uuid) from public, anon, authenticated;
grant execute on function public.increment_download_count(uuid) to service_role;
grant execute on function public.increment_view_count(uuid) to service_role;
revoke all on function public.guard_resource_write() from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- resource_tags
-- -----------------------------------------------------------------------------
create table public.resource_tags (
  resource_id  uuid not null references public.resources (id) on delete cascade,
  tag_id       uuid not null references public.tags (id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (resource_id, tag_id)
);
create index resource_tags_tag_id_idx on public.resource_tags (tag_id);

-- -----------------------------------------------------------------------------
-- resource_files: metadata only. Bytes live in Storage (private bucket, served
-- through server-generated signed URLs) or are generated from code.
-- -----------------------------------------------------------------------------
create table public.resource_files (
  id           uuid primary key default gen_random_uuid(),
  resource_id  uuid not null references public.resources (id) on delete cascade,
  file_name    text not null check (char_length(file_name) between 1 and 200),
  description  text,
  source       text not null default 'storage' check (source in ('storage', 'library', 'prompt')),
  file_path    text,
  bucket       text check (bucket is null or bucket in ('private-resource-files', 'public-previews')),
  file_type    text,
  file_size    bigint check (file_size is null or file_size >= 0),
  visibility   text not null default 'entitled' check (visibility in ('public', 'entitled')),
  checksum     text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint resource_files_name_unique unique (resource_id, file_name),
  constraint resource_files_storage_path_check
    check (source <> 'storage' or (file_path is not null and bucket is not null))
);

-- -----------------------------------------------------------------------------
-- prompts (public metadata) + prompt_contents (gated full text)
-- -----------------------------------------------------------------------------
create table public.prompts (
  id            uuid primary key default gen_random_uuid(),
  resource_id   uuid unique references public.resources (id) on delete set null,
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  title         text not null check (char_length(title) between 1 and 160),
  summary       text not null default '',
  category_id   uuid references public.categories (id) on delete set null,
  target_tools  text[] not null default '{}'
                check (target_tools <@ array['Claude Code','Cursor','ChatGPT','Codex','v0','Any']::text[]),
  stack         text[] not null default '{}',
  industry      text[] not null default '{}',
  style         text[] not null default '{}',
  difficulty    text not null default 'starter' check (difficulty in ('starter', 'intermediate', 'advanced')),
  tier          text not null default 'free' check (tier in ('free', 'premium')),
  price_minor   integer not null default 0 check (price_minor >= 0),
  currency      char(3) not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  version       integer not null default 1 check (version >= 1),
  poster_key    text,
  status        text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_sample     boolean not null default false,
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint prompts_tier_price_check
    check ((tier = 'free' and price_minor = 0) or (tier = 'premium' and price_minor > 0))
);
create index prompts_category_id_idx on public.prompts (category_id);
create index prompts_status_idx on public.prompts (status);
create index prompts_target_tools_idx on public.prompts using gin (target_tools);

create table public.prompt_contents (
  prompt_id        uuid primary key references public.prompts (id) on delete cascade,
  instructions     text not null default '',
  expected_output  text not null default '',
  sections         jsonb not null default '[]'::jsonb check (jsonb_typeof(sections) = 'array'),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- Prompt-builder building blocks (public when active).
create table public.prompt_templates (
  id          uuid primary key default gen_random_uuid(),
  key         text not null unique check (char_length(key) between 1 and 120),
  kind        text not null check (char_length(kind) between 1 and 60),
  label       text not null check (char_length(label) between 1 and 160),
  body        text not null,
  metadata    jsonb not null default '{}'::jsonb,
  sort_order  integer not null default 0,
  active      boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index prompt_templates_kind_idx on public.prompt_templates (kind, sort_order);

-- -----------------------------------------------------------------------------
-- components (public metadata) + component_sources (gated source code)
-- -----------------------------------------------------------------------------
create table public.components (
  id                   uuid primary key default gen_random_uuid(),
  resource_id          uuid not null unique references public.resources (id) on delete cascade,
  library_key          text unique,
  name                 text not null,
  component_type       text not null check (component_type in ('typography', 'background', 'interactive', 'effect', 'transition', 'ui', 'section', 'other')),
  preview_config       jsonb not null default '{}'::jsonb,
  dependencies         jsonb not null default '[]'::jsonb check (jsonb_typeof(dependencies) = 'array'),
  installation_steps   text[] not null default '{}',
  usage_examples       text,
  accessibility_notes  text,
  browser_notes        text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create table public.component_sources (
  component_id    uuid primary key references public.components (id) on delete cascade,
  react_source    text not null,
  css_source      text,
  html_source     text,
  generated_with  jsonb not null default '{}'::jsonb,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- inspiration_items
-- -----------------------------------------------------------------------------
create table public.inspiration_items (
  id                      uuid primary key default gen_random_uuid(),
  slug                    text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  title                   text not null check (char_length(title) between 1 and 160),
  discipline              text not null,
  summary                 text not null default '',
  notes                   text not null default '',
  poster_key              text,
  image_path              text,
  tags                    text[] not null default '{}',
  origin                  text not null default 'original' check (origin in ('original', 'external')),
  external_url            text check (external_url is null or external_url ~* '^https?://'),
  external_credit         text,
  related_resource_slugs  text[] not null default '{}',
  status                  text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_sample               boolean not null default false,
  published_at            timestamptz,
  created_by              uuid references public.profiles (id) on delete set null,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  constraint inspiration_external_attribution_check
    check (origin = 'original' or (external_url is not null and external_credit is not null))
);
create index inspiration_items_status_idx on public.inspiration_items (status);
create index inspiration_items_created_by_idx on public.inspiration_items (created_by);
create index inspiration_items_tags_idx on public.inspiration_items using gin (tags);

create trigger prompts_set_published_at
  before insert or update on public.prompts
  for each row execute function public.set_published_at();

create trigger inspiration_items_set_published_at
  before insert or update on public.inspiration_items
  for each row execute function public.set_published_at();

-- -----------------------------------------------------------------------------
-- updated_at triggers
-- -----------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'categories', 'tags', 'resources', 'resource_files', 'prompts', 'prompt_contents',
    'prompt_templates', 'components', 'component_sources', 'inspiration_items'
  ] loop
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      t || '_set_updated_at', t
    );
  end loop;
end;
$$;
