-- =============================================================================
-- 20261223000007_creators.sql
-- Creator applications, payout settings, payout requests and earnings, plus
-- the SECURITY DEFINER workflows that must be atomic:
--   * review_creator_application()  (admin)  application + role change + audit
--   * creator_available_balance()   (self/admin)
--   * request_payout()              (creator) balance check under a lock
-- =============================================================================

create table public.creator_applications (
  id                     uuid primary key default gen_random_uuid(),
  user_id                uuid not null references public.profiles (id) on delete cascade,
  status                 text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  portfolio_url          text check (portfolio_url is null or (portfolio_url ~* '^https?://' and char_length(portfolio_url) <= 2048)),
  experience             text check (experience is null or char_length(experience) <= 4000),
  message                text check (message is null or char_length(message) <= 4000),
  specialties            text[] not null default '{}',
  ownership_declaration  boolean not null check (ownership_declaration),
  reviewed_by            uuid references public.profiles (id) on delete set null,
  reviewed_at            timestamptz,
  review_notes           text,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);
create index creator_applications_user_id_idx on public.creator_applications (user_id);
create index creator_applications_status_idx on public.creator_applications (status);
create index creator_applications_reviewed_by_idx on public.creator_applications (reviewed_by);
create unique index creator_applications_one_pending_per_user
  on public.creator_applications (user_id) where status = 'pending';

create table public.payout_settings (
  creator_id     uuid primary key references public.profiles (id) on delete cascade,
  payout_method  text not null default 'paypal' check (payout_method in ('paypal', 'bank_manual')),
  paypal_email   text check (paypal_email is null or (char_length(paypal_email) <= 254 and paypal_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  country_code   char(2) check (country_code is null or country_code ~ '^[A-Z]{2}$'),
  verified       boolean not null default false,
  verified_at    timestamptz,
  verified_by    uuid references public.profiles (id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint payout_settings_paypal_email check (payout_method <> 'paypal' or paypal_email is not null)
);
create index payout_settings_verified_by_idx on public.payout_settings (verified_by);

-- Creators may edit their own payout settings, but verification fields are
-- admin-only, and changing the destination resets verification.
create or replace function public.guard_payout_settings_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if public.is_trusted_backend() or public.is_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.verified := false;
    new.verified_at := null;
    new.verified_by := null;
    return new;
  end if;
  if new.creator_id is distinct from old.creator_id then
    raise exception 'creator_id cannot be changed' using errcode = '42501';
  end if;
  if new.payout_method is distinct from old.payout_method
     or new.paypal_email is distinct from old.paypal_email
     or new.country_code is distinct from old.country_code then
    new.verified := false;
    new.verified_at := null;
    new.verified_by := null;
  else
    new.verified := old.verified;
    new.verified_at := old.verified_at;
    new.verified_by := old.verified_by;
  end if;
  return new;
end;
$$;

create trigger payout_settings_guard_write
  before insert or update on public.payout_settings
  for each row execute function public.guard_payout_settings_write();

create table public.payout_requests (
  id             uuid primary key default gen_random_uuid(),
  creator_id     uuid not null references public.profiles (id) on delete restrict,
  amount_minor   integer not null check (amount_minor > 0),
  currency       char(3) not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  payout_method  text not null check (payout_method in ('paypal', 'bank_manual')),
  status         text not null default 'requested' check (status in ('requested', 'approved', 'rejected', 'paid')),
  reference      text,
  admin_notes    text,
  requested_at   timestamptz not null default now(),
  processed_at   timestamptz,
  processed_by   uuid references public.profiles (id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index payout_requests_creator_id_idx on public.payout_requests (creator_id, requested_at desc);
create index payout_requests_status_idx on public.payout_requests (status);
create index payout_requests_processed_by_idx on public.payout_requests (processed_by);

create table public.creator_earnings (
  id                 uuid primary key default gen_random_uuid(),
  -- restrict: financial history must survive; anonymise instead of deleting creators with earnings.
  creator_id         uuid not null references public.profiles (id) on delete restrict,
  order_item_id      uuid not null unique references public.order_items (id) on delete restrict,
  gross_minor        integer not null check (gross_minor >= 0),
  payment_fee_minor  integer not null default 0 check (payment_fee_minor >= 0),
  platform_fee_minor integer not null default 0 check (platform_fee_minor >= 0),
  net_minor          integer not null,
  currency           char(3) not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  status             text not null default 'pending' check (status in ('pending', 'available', 'paid', 'reversed')),
  available_at       timestamptz,
  payout_request_id  uuid references public.payout_requests (id) on delete set null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint creator_earnings_net_math check (net_minor = gross_minor - payment_fee_minor - platform_fee_minor)
);
create index creator_earnings_creator_status_idx on public.creator_earnings (creator_id, status);
create index creator_earnings_payout_request_id_idx on public.creator_earnings (payout_request_id);
create index creator_earnings_available_at_idx on public.creator_earnings (available_at) where status = 'pending';

do $$
declare
  t text;
begin
  foreach t in array array['creator_applications', 'payout_settings', 'payout_requests', 'creator_earnings'] loop
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      t || '_set_updated_at', t
    );
  end loop;
end;
$$;

-- -----------------------------------------------------------------------------
-- creator_available_balance(creator, currency)
--   lifetime cleared earnings (available + paid)
-- - lifetime payout requests that are not rejected (requested/approved/paid)
-- Callable for yourself, by admins, or by the trusted backend.
--
-- Split in two so the access check can use is_trusted_backend() (which needs
-- SECURITY INVOKER to see the real caller): the public wrapper checks access,
-- and the SECURITY DEFINER helper in the non-API `private` schema sums rows the
-- caller's RLS would hide. PostgREST only exposes `public`, so the helper is
-- not callable from clients.
-- -----------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

create or replace function private.creator_balance(p_creator_id uuid, p_currency text)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select greatest(
    coalesce((select sum(e.net_minor) from public.creator_earnings e
              where e.creator_id = p_creator_id and e.currency = p_currency
                and e.status in ('available', 'paid')), 0)
    - coalesce((select sum(r.amount_minor) from public.payout_requests r
                where r.creator_id = p_creator_id and r.currency = p_currency
                  and r.status in ('requested', 'approved', 'paid')), 0),
    0
  )::integer;
$$;

revoke all on function private.creator_balance(uuid, text) from public, anon;
grant execute on function private.creator_balance(uuid, text) to authenticated, service_role;

create or replace function public.creator_available_balance(p_creator_id uuid, p_currency text default 'USD')
returns integer
language plpgsql
stable
set search_path = ''
as $$
begin
  if p_creator_id is distinct from auth.uid()
     and not public.is_trusted_backend()
     and not public.is_admin() then
    raise exception 'You can only view your own balance' using errcode = '42501';
  end if;
  return private.creator_balance(p_creator_id, p_currency);
end;
$$;

-- -----------------------------------------------------------------------------
-- request_payout(amount, currency): the ONLY way for a creator to create a
-- payout request. Takes a per-creator advisory lock so two concurrent requests
-- cannot both spend the same balance. Requires verified payout settings.
-- -----------------------------------------------------------------------------
create or replace function public.request_payout(p_amount_minor integer, p_currency text default 'USD')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid      uuid := auth.uid();
  v_settings public.payout_settings%rowtype;
  v_balance  integer;
  v_id       uuid;
begin
  if v_uid is null then
    raise exception 'Sign in to request a payout' using errcode = '42501';
  end if;
  if not public.is_creator() then
    raise exception 'Only active creators can request payouts' using errcode = '42501';
  end if;
  if p_amount_minor is null or p_amount_minor <= 0 then
    raise exception 'Payout amount must be positive' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtext('payout:' || v_uid::text));

  select * into v_settings from public.payout_settings where creator_id = v_uid;
  if not found or not v_settings.verified then
    raise exception 'Add and verify your payout details before requesting a payout' using errcode = '42501';
  end if;

  v_balance := public.creator_available_balance(v_uid, p_currency);
  if p_amount_minor > v_balance then
    raise exception 'Requested amount exceeds your available balance' using errcode = '22023';
  end if;

  insert into public.payout_requests (creator_id, amount_minor, currency, payout_method, status)
  values (v_uid, p_amount_minor, p_currency, v_settings.payout_method, 'requested')
  returning id into v_id;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (v_uid, 'payout.requested', 'payout_request', v_id::text,
          jsonb_build_object('amount_minor', p_amount_minor, 'currency', p_currency));

  return v_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- review_creator_application(id, decision, notes): admin-only, atomic.
-- Approving promotes a customer to creator (never demotes an admin).
-- -----------------------------------------------------------------------------
create or replace function public.review_creator_application(
  p_application_id uuid,
  p_decision text,
  p_notes text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_app public.creator_applications%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Only admins can review creator applications' using errcode = '42501';
  end if;
  if p_decision not in ('approved', 'rejected') then
    raise exception 'Decision must be approved or rejected' using errcode = '22023';
  end if;

  select * into v_app from public.creator_applications where id = p_application_id for update;
  if not found then
    raise exception 'Application not found' using errcode = 'P0002';
  end if;
  if v_app.status <> 'pending' then
    raise exception 'This application has already been reviewed' using errcode = '22023';
  end if;

  update public.creator_applications
  set status = p_decision, reviewed_by = auth.uid(), reviewed_at = now(), review_notes = p_notes
  where id = p_application_id;

  if p_decision = 'approved' then
    update public.profiles set role = 'creator' where id = v_app.user_id and role = 'customer';
  end if;

  insert into public.notifications (user_id, title, message, type, link)
  values (
    v_app.user_id,
    case when p_decision = 'approved' then 'Your creator application was approved' else 'Your creator application was not approved' end,
    case when p_decision = 'approved' then 'You can now submit resources from your creator dashboard.'
         else coalesce(nullif(btrim(p_notes), ''), 'You can apply again with an updated portfolio.') end,
    'creator',
    case when p_decision = 'approved' then '/creator' else '/creators/apply' end
  );

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), 'creator_application.' || p_decision, 'creator_application', p_application_id::text,
          jsonb_build_object('user_id', v_app.user_id));
end;
$$;

revoke all on function public.guard_payout_settings_write() from public, anon, authenticated;
revoke all on function public.creator_available_balance(uuid, text) from public, anon;
grant execute on function public.creator_available_balance(uuid, text) to authenticated, service_role;
revoke all on function public.request_payout(integer, text) from public, anon;
grant execute on function public.request_payout(integer, text) to authenticated;
revoke all on function public.review_creator_application(uuid, text, text) from public, anon;
grant execute on function public.review_creator_application(uuid, text, text) to authenticated;
