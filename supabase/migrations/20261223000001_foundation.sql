-- =============================================================================
-- 20261223000001_foundation.sql
-- Extensions and shared helper functions used by every later migration.
--
-- Conventions used across the schema:
--   * UUID primary keys from gen_random_uuid() (core in PostgreSQL 13+).
--   * Enumerations are `text` columns with CHECK constraints (no Postgres enum
--     types), so adding a value is a single ALTER ... DROP/ADD CONSTRAINT.
--   * Money is stored as integer minor units + a 3-letter currency code.
--   * Every function is created with an explicit `set search_path = ''` and
--     schema-qualifies everything it touches.
-- =============================================================================

create schema if not exists extensions;
create extension if not exists pg_trgm with schema extensions;

-- -----------------------------------------------------------------------------
-- updated_at maintenance
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- is_trusted_backend(): true when the statement runs as a server-side role.
--
-- Supabase's API gateway (PostgREST) connects as `authenticator` and switches
-- to `anon`, `authenticated` or `service_role` with SET ROLE according to the
-- signed JWT, so `current_user` is the most robust signal of who is calling:
-- it cannot be influenced by request headers or user-editable JWT claims.
-- `postgres` / `supabase_admin` cover the SQL editor, migrations, seeds and
-- SECURITY DEFINER functions owned by postgres.
--
-- IMPORTANT: this function must stay SECURITY INVOKER. Inside a SECURITY
-- DEFINER function `current_user` would always be the owner.
-- -----------------------------------------------------------------------------
create or replace function public.is_trusted_backend()
returns boolean
language sql
stable
set search_path = ''
as $$
  select current_user in ('service_role', 'postgres', 'supabase_admin');
$$;

comment on function public.is_trusted_backend() is
  'True when running as service_role/postgres/supabase_admin (server code, SQL editor, SECURITY DEFINER functions). Must remain SECURITY INVOKER.';

-- -----------------------------------------------------------------------------
-- set_published_at(): stamps published_at the first time a row is published.
-- Used by tables with a status/published_at pair (except resources, whose
-- guard trigger does the same).
-- -----------------------------------------------------------------------------
create or replace function public.set_published_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end;
$$;
