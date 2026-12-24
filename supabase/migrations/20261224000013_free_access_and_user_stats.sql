-- =============================================================================
-- 20261224000013_free_access_and_user_stats.sql
-- Free resources now need an account.
--
-- 1. has_entitlement(): published FREE resources are entitled only for a
--    signed-in, email-verified, active user (same rule as resolveAccess() in
--    src/features/subscriptions/logic.ts with the sign-in gate on). Premium
--    rules are unchanged. This covers the DB-stored gated rows
--    (resource_files, prompt_contents, component_sources).
-- 2. resource_access: lightweight log of code/prompt copies and downloads, written only by server code with the service role after
--    the server verified the user. Users can read their own rows; admins all.
-- 3. admin_user_stats(): aggregate user counts for the admin overview.
--    Executable by service_role only; the app calls it after requireRole("admin").
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Verified, active caller
-- -----------------------------------------------------------------------------
create or replace function public.is_verified_active_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and exists (
      select 1 from auth.users u
      where u.id = auth.uid() and u.email_confirmed_at is not null
    )
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.status = 'active'
    );
$$;

revoke all on function public.is_verified_active_user() from public;
grant execute on function public.is_verified_active_user() to anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- has_entitlement(resource): free now requires a verified, active account.
-- -----------------------------------------------------------------------------
create or replace function public.has_entitlement(p_resource_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.resources r
    where r.id = p_resource_id
      and (
        (r.status = 'published' and r.tier = 'free' and public.is_verified_active_user())
        or (auth.uid() is not null and r.creator_id = auth.uid())
        or public.is_admin()
        or exists (
          select 1 from public.purchases p
          where p.resource_id = r.id and p.user_id = auth.uid() and p.status = 'active'
        )
        or (r.status = 'published' and r.tier = 'premium' and auth.uid() is not null
            and public.has_active_subscription(auth.uid()))
      )
  );
$$;

grant execute on function public.has_entitlement(uuid) to anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- resource_access: who copied / generated / downloaded what, and when.
-- Slug (not resource_id) because most pieces live in the in-repo catalogue
-- and may not have a resources row yet.
-- -----------------------------------------------------------------------------
create table public.resource_access (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles (id) on delete cascade,
  resource_slug  text not null check (resource_slug ~ '^[a-z0-9-]{1,120}$'),
  kind           text not null check (kind in ('download', 'copy_code', 'copy_prompt')),
  created_at     timestamptz not null default now()
);
create index resource_access_created_idx on public.resource_access (created_at desc);
create index resource_access_user_created_idx on public.resource_access (user_id, created_at desc);
create index resource_access_slug_created_idx on public.resource_access (resource_slug, created_at desc);

alter table public.resource_access enable row level security;

create policy resource_access_select_own on public.resource_access
  for select to authenticated
  using (user_id = (select auth.uid()));
create policy resource_access_admin_select on public.resource_access
  for select to authenticated
  using ((select public.is_admin()));

-- No insert/update/delete policies: only the service role writes.
revoke all on public.resource_access from anon;
revoke insert, update, delete, truncate on public.resource_access from authenticated;

comment on table public.resource_access is
  'Copies, code generation and downloads of resources. Service-role inserts only, after a server-side entitlement check.';

-- -----------------------------------------------------------------------------
-- admin_user_stats(): counts only, no personal data.
-- -----------------------------------------------------------------------------
create or replace function public.admin_user_stats()
returns table (
  total_users     bigint,
  verified_users  bigint,
  new_users_7d    bigint,
  new_users_30d   bigint,
  active_users_30d bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select count(*) from auth.users u where u.deleted_at is null),
    (select count(*) from auth.users u where u.deleted_at is null and u.email_confirmed_at is not null),
    (select count(*) from auth.users u where u.deleted_at is null and u.created_at >= now() - interval '7 days'),
    (select count(*) from auth.users u where u.deleted_at is null and u.created_at >= now() - interval '30 days'),
    (select count(distinct a.user_id) from (
        select ra.user_id from public.resource_access ra where ra.created_at >= now() - interval '30 days'
        union
        select d.user_id from public.downloads d where d.user_id is not null and d.created_at >= now() - interval '30 days'
     ) a);
$$;

revoke all on function public.admin_user_stats() from public, anon, authenticated;
grant execute on function public.admin_user_stats() to service_role;
