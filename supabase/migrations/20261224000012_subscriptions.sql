-- =============================================================================
-- 20261224000012_subscriptions.sql
-- DesignLike Pro: monthly / yearly subscriptions through PayPal Subscriptions v1.
--
-- Rows are written ONLY by server code with the service role, after the server
-- has read the subscription back from PayPal (return route, cancel, webhook).
-- Users can read their own rows. An active subscription (or a cancelled one
-- still inside its paid period) unlocks every published premium resource, via
-- has_active_subscription() inside has_entitlement().
--
-- Keep in sync with src/features/subscriptions/logic.ts (isSubscriptionEntitling)
-- and src/types/database.ts (SubscriptionRow).
-- =============================================================================

create table public.subscriptions (
  id                        uuid primary key default gen_random_uuid(),
  user_id                   uuid not null references public.profiles (id) on delete cascade,
  provider                  text not null default 'paypal' check (provider in ('paypal')),
  provider_subscription_id  text not null,
  provider_plan_id          text,
  plan                      text not null check (plan in ('monthly', 'yearly')),
  status                    text not null default 'approval_pending'
                            check (status in ('approval_pending', 'active', 'suspended', 'cancelled', 'expired')),
  -- End of the period already paid for (PayPal next_billing_time while active).
  current_period_end        timestamptz,
  -- True once renewal is cancelled; access continues until current_period_end.
  cancel_at_period_end      boolean not null default false,
  cancelled_at              timestamptz,
  last_payment_at           timestamptz,
  last_synced_at            timestamptz,
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now(),
  -- upsert target: onConflict "provider_subscription_id"
  constraint subscriptions_provider_subscription_key unique (provider_subscription_id),
  constraint subscriptions_cancelled_at check (status <> 'cancelled' or cancelled_at is not null)
);
create index subscriptions_user_created_idx on public.subscriptions (user_id, created_at desc);
create index subscriptions_user_live_idx on public.subscriptions (user_id) where status in ('active', 'cancelled');

create trigger subscriptions_set_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

alter table public.subscriptions enable row level security;

create policy subscriptions_select_own on public.subscriptions
  for select to authenticated using (user_id = (select auth.uid()));
create policy subscriptions_admin_select on public.subscriptions
  for select to authenticated using ((select public.is_admin()));

-- No INSERT/UPDATE/DELETE policy: writes come only from the service role (BYPASSRLS).
revoke all on public.subscriptions from anon;
revoke insert, update, delete, truncate on public.subscriptions from authenticated;

-- -----------------------------------------------------------------------------
-- has_active_subscription(uid): does this user have a subscription that grants
-- access right now?
--   active    -> until current_period_end + 7 days (renewal retries / late webhook)
--   cancelled -> until current_period_end (the period already paid for)
-- Signed-in callers may only ask about themselves (admins about anyone).
-- Service role / SQL editor have no auth.uid() and may ask about anyone;
-- anon has no EXECUTE privilege.
-- -----------------------------------------------------------------------------
create or replace function public.has_active_subscription(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_user_id is not null
    and (auth.uid() is null or p_user_id = auth.uid() or public.is_admin())
    and exists (
      select 1 from public.subscriptions s
      where s.user_id = p_user_id
        and (
          (s.status = 'active' and (s.current_period_end is null or s.current_period_end > now() - interval '7 days'))
          or (s.status = 'cancelled' and s.current_period_end > now())
        )
    );
$$;

revoke all on function public.has_active_subscription(uuid) from public, anon;
grant execute on function public.has_active_subscription(uuid) to authenticated, service_role;

-- -----------------------------------------------------------------------------
-- has_entitlement(resource): now also true for published premium resources
-- while the caller has an active subscription. Used by the resource_files,
-- prompt_contents and component_sources policies.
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
        (r.status = 'published' and r.tier = 'free')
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

comment on table public.subscriptions is
  'DesignLike Pro subscriptions (PayPal). Service-role writes only, after a server-side GET from PayPal.';
