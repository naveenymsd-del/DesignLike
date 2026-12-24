-- =============================================================================
-- 20261223000002_profiles_identity.sql
-- Profiles, role helpers, the role/status guard, audit log and the one-time
-- admin bootstrap.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- profiles: one row per auth.users row, created by trigger on sign-up.
-- -----------------------------------------------------------------------------
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text,
  display_name  text check (display_name is null or char_length(display_name) between 1 and 80),
  username      text check (username is null or username ~ '^[A-Za-z0-9_-]{3,32}$'),
  avatar_url    text check (avatar_url is null or char_length(avatar_url) <= 2048),
  bio           text check (bio is null or char_length(bio) <= 2000),
  website       text check (website is null or (website ~* '^https?://' and char_length(website) <= 2048)),
  role          text not null default 'customer' check (role in ('customer', 'creator', 'admin')),
  status        text not null default 'active' check (status in ('active', 'suspended')),
  onboarded_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

comment on table public.profiles is 'Public-schema mirror of auth.users. role/status are the ONLY source of authorization truth.';

-- Case-insensitive uniqueness for usernames (citext-like without the extension).
create unique index profiles_username_lower_key on public.profiles (lower(username));
create index profiles_email_lower_idx on public.profiles (lower(email));
create index profiles_role_idx on public.profiles (role) where role <> 'customer';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Role helpers. SECURITY DEFINER so they can read profiles regardless of the
-- caller's RLS (prevents policy recursion). Suspended accounts get no rights.
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin' and p.status = 'active'
  );
$$;

-- Admins pass creator checks (mirrors src/lib/auth/session.ts role ranking).
create or replace function public.is_creator()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('creator', 'admin') and p.status = 'active'
  );
$$;

-- -----------------------------------------------------------------------------
-- New-user trigger: copies display_name from user metadata. Role and status are
-- NEVER read from metadata (users control raw_user_meta_data at sign-up).
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
begin
  v_name := nullif(
    btrim(left(regexp_replace(coalesce(new.raw_user_meta_data ->> 'display_name', ''), '[[:cntrl:]]', '', 'g'), 80)),
    ''
  );
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, v_name)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep profiles.email in sync when the user confirms an email change.
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_updated
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

-- -----------------------------------------------------------------------------
-- Profile guard: users may edit their own profile (RLS), but role, status,
-- email and id are only writable by an active admin or a trusted backend role.
-- Admins cannot change their OWN role/status (prevents accidental lock-out).
-- SECURITY INVOKER on purpose: is_trusted_backend() inspects current_user.
-- -----------------------------------------------------------------------------
create or replace function public.guard_profile_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id is distinct from old.id then
    raise exception 'profiles.id cannot be changed' using errcode = '42501';
  end if;

  if public.is_trusted_backend() then
    return new;
  end if;

  if public.is_admin() then
    if new.id = auth.uid()
       and (new.role is distinct from old.role or new.status is distinct from old.status) then
      raise exception 'Admins cannot change their own role or status' using errcode = '42501';
    end if;
    return new;
  end if;

  if new.role is distinct from old.role
     or new.status is distinct from old.status
     or new.email is distinct from old.email then
    raise exception 'role, status and email can only be changed by an administrator' using errcode = '42501';
  end if;

  return new;
end;
$$;

create trigger profiles_guard_update
  before update on public.profiles
  for each row execute function public.guard_profile_update();

-- -----------------------------------------------------------------------------
-- audit_logs: append-only.
-- -----------------------------------------------------------------------------
create table public.audit_logs (
  id           uuid primary key default gen_random_uuid(),
  actor_id     uuid references public.profiles (id) on delete set null,
  action       text not null check (char_length(action) between 1 and 100),
  entity_type  text check (entity_type is null or char_length(entity_type) <= 60),
  entity_id    text check (entity_id is null or char_length(entity_id) <= 200),
  metadata     jsonb not null default '{}'::jsonb,
  -- text (not inet) so callers can log values such as "unknown" without failing.
  ip           text check (ip is null or char_length(ip) <= 64),
  created_at   timestamptz not null default now()
);

create index audit_logs_actor_id_idx on public.audit_logs (actor_id);
create index audit_logs_entity_idx on public.audit_logs (entity_type, entity_id);
create index audit_logs_action_idx on public.audit_logs (action);
create index audit_logs_created_at_idx on public.audit_logs (created_at desc);

-- Blocks UPDATE/DELETE for every role. The single allowed update is the
-- ON DELETE SET NULL performed by the actor_id foreign key.
create or replace function public.prevent_audit_log_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE'
     and old.actor_id is not null and new.actor_id is null
     and (new.id, new.action, new.entity_type, new.entity_id, new.metadata, new.ip, new.created_at)
         is not distinct from
         (old.id, old.action, old.entity_type, old.entity_id, old.metadata, old.ip, old.created_at) then
    return new;
  end if;
  raise exception 'audit_logs is append-only' using errcode = '42501';
end;
$$;

create trigger audit_logs_append_only
  before update or delete on public.audit_logs
  for each row execute function public.prevent_audit_log_mutation();

-- -----------------------------------------------------------------------------
-- bootstrap_first_admin(email): promote the first admin. Works only while no
-- admin exists. Executable only by service_role (and the postgres owner, i.e.
-- the SQL editor). Usage:  select public.bootstrap_first_admin('owner@example.com');
-- -----------------------------------------------------------------------------
create or replace function public.bootstrap_first_admin(target_email text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
begin
  if target_email is null or btrim(target_email) = '' then
    raise exception 'target_email is required' using errcode = '22023';
  end if;

  -- Serialise concurrent bootstrap attempts.
  perform pg_advisory_xact_lock(hashtext('public.bootstrap_first_admin'));

  if exists (select 1 from public.profiles where role = 'admin') then
    raise exception 'An admin already exists. Promote further admins from the admin dashboard.'
      using errcode = '42501';
  end if;

  select u.id into v_user_id
  from auth.users u
  where lower(u.email) = lower(btrim(target_email))
  limit 1;

  if v_user_id is null then
    raise exception 'No account with that email exists yet. Sign up first, then run this again.'
      using errcode = 'P0002';
  end if;

  -- In case the profile trigger did not run (e.g. users imported before it existed).
  insert into public.profiles (id, email)
  select u.id, u.email from auth.users u where u.id = v_user_id
  on conflict (id) do nothing;

  update public.profiles set role = 'admin', status = 'active' where id = v_user_id;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (null, 'admin.bootstrap', 'profile', v_user_id::text, jsonb_build_object('method', 'bootstrap_first_admin'));

  return v_user_id;
end;
$$;

-- Function privileges ----------------------------------------------------------
revoke all on function public.bootstrap_first_admin(text) from public, anon, authenticated;
grant execute on function public.bootstrap_first_admin(text) to service_role;

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.handle_user_email_change() from public, anon, authenticated;
revoke all on function public.prevent_audit_log_mutation() from public, anon, authenticated;
revoke all on function public.guard_profile_update() from public, anon, authenticated;
