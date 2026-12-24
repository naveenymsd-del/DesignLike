-- =============================================================================
-- 20261223000008_content_admin.sql
-- Announcements, blog posts, site settings (seeded) and newsletter subscribers.
-- =============================================================================

create table public.announcements (
  id          uuid primary key default gen_random_uuid(),
  message     text not null check (char_length(message) between 1 and 280),
  link        text check (link is null or link = '/' or link ~ '^/[^/\\]' or link ~* '^https://'),
  tone        text not null default 'info' check (tone in ('info', 'promo', 'warning')),
  active      boolean not null default false,
  starts_at   timestamptz,
  ends_at     timestamptz,
  created_by  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint announcements_window check (ends_at is null or starts_at is null or ends_at > starts_at)
);
create index announcements_active_idx on public.announcements (active, starts_at, ends_at) where active;
create index announcements_created_by_idx on public.announcements (created_by);

create table public.blog_posts (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  title         text not null check (char_length(title) between 1 and 200),
  summary       text not null default '',
  body          text not null default '',          -- Markdown
  cover_image   text,
  tags          text[] not null default '{}',
  status        text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at  timestamptz,
  author_id     uuid references public.profiles (id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint blog_posts_published_at check (status <> 'published' or published_at is not null)
);
create index blog_posts_status_published_idx on public.blog_posts (status, published_at desc);
create index blog_posts_author_id_idx on public.blog_posts (author_id);

create trigger blog_posts_set_published_at
  before insert or update on public.blog_posts
  for each row execute function public.set_published_at();

-- Key/value configuration. Only allow-listed keys are publicly readable (see
-- RLS). Never store secrets here: secrets belong in server environment vars.
create table public.site_settings (
  key          text primary key check (key ~ '^[a-z0-9_.-]{1,64}$'),
  value        jsonb not null default '{}'::jsonb,
  description  text,
  updated_by   uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index site_settings_updated_by_idx on public.site_settings (updated_by);

insert into public.site_settings (key, value, description) values
  ('commission', '{"creator_share_bps": 8000, "platform_share_bps": 2000}'::jsonb,
   'Revenue split in basis points. creator_share_bps + platform_share_bps = 10000.'),
  ('checkout', '{"enabled_currencies": ["USD"], "inr_enabled": false}'::jsonb,
   'Checkout currencies. Prices are charged in the listed currency only; no FX conversion.'),
  ('homepage', '{}'::jsonb, 'Homepage curation (featured slugs, hero copy).'),
  ('seo', '{}'::jsonb, 'Default SEO metadata.')
on conflict (key) do nothing;

create table public.newsletter_subscribers (
  id               uuid primary key default gen_random_uuid(),
  email            text not null check (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  source           text check (source is null or char_length(source) <= 60),
  confirmed_at     timestamptz,
  unsubscribed_at  timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
-- Duplicate sign-ups raise 23505, which the app treats as success.
create unique index newsletter_subscribers_email_lower_key on public.newsletter_subscribers (lower(email));

do $$
declare
  t text;
begin
  foreach t in array array['announcements', 'blog_posts', 'site_settings', 'newsletter_subscribers'] loop
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      t || '_set_updated_at', t
    );
  end loop;
end;
$$;
