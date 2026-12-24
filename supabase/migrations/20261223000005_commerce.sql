-- =============================================================================
-- 20261223000005_commerce.sql
-- Coupons, orders, order items, purchases (entitlements), payment events,
-- refunds and refund requests.
--
-- Every write to these tables happens on the server with the service role
-- after the server has verified the payment with PayPal. Clients can only read
-- their own rows (see the RLS migration). Orders are never deleted: user
-- deletion nulls orders.user_id so accounting history survives.
-- =============================================================================

create table public.coupons (
  id                  uuid primary key default gen_random_uuid(),
  code                text not null unique check (code = upper(code) and code ~ '^[A-Z0-9_-]{3,40}$'),
  description         text,
  discount_type       text not null check (discount_type in ('percent', 'fixed')),
  discount_value      integer not null check (discount_value > 0),
  currency            char(3) check (currency is null or currency ~ '^[A-Z]{3}$'),
  start_at            timestamptz,
  end_at              timestamptz,
  usage_limit         integer check (usage_limit is null or usage_limit > 0),
  used_count          integer not null default 0 check (used_count >= 0),
  active              boolean not null default true,
  min_subtotal_minor  integer not null default 0 check (min_subtotal_minor >= 0),
  created_by          uuid references public.profiles (id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint coupons_percent_range check (discount_type <> 'percent' or discount_value <= 100),
  constraint coupons_fixed_currency check (discount_type <> 'fixed' or currency is not null),
  constraint coupons_window check (end_at is null or start_at is null or end_at > start_at),
  constraint coupons_usage check (usage_limit is null or used_count <= usage_limit)
);
create index coupons_active_idx on public.coupons (active) where active;
create index coupons_created_by_idx on public.coupons (created_by);

create table public.orders (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid references public.profiles (id) on delete set null,
  subtotal_minor       integer not null check (subtotal_minor >= 0),
  discount_minor       integer not null default 0 check (discount_minor >= 0),
  total_minor          integer not null check (total_minor >= 0),
  currency             char(3) not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  status               text not null default 'created'
                       check (status in ('created', 'approved', 'paid', 'failed', 'cancelled', 'refunded', 'partially_refunded')),
  payment_provider     text not null default 'paypal' check (payment_provider in ('paypal', 'free', 'manual')),
  provider_order_id    text unique,
  provider_capture_id  text unique,
  coupon_id            uuid references public.coupons (id) on delete set null,
  idempotency_key      text unique,
  paid_at              timestamptz,
  failure_reason       text,
  metadata             jsonb not null default '{}'::jsonb,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  constraint orders_discount_le_subtotal check (discount_minor <= subtotal_minor),
  constraint orders_total_math check (total_minor = subtotal_minor - discount_minor),
  constraint orders_paid_at check (status not in ('paid', 'refunded', 'partially_refunded') or paid_at is not null)
);
create index orders_user_created_idx on public.orders (user_id, created_at desc);
create index orders_status_idx on public.orders (status);
create index orders_coupon_id_idx on public.orders (coupon_id);

create table public.order_items (
  id                uuid primary key default gen_random_uuid(),
  order_id          uuid not null references public.orders (id) on delete cascade,
  -- restrict: resources with sales are archived, never deleted.
  resource_id       uuid not null references public.resources (id) on delete restrict,
  creator_id        uuid references public.profiles (id) on delete set null,
  title_snapshot    text,
  unit_price_minor  integer not null check (unit_price_minor >= 0),
  currency          char(3) not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  created_at        timestamptz not null default now(),
  constraint order_items_order_resource_key unique (order_id, resource_id)
);
create index order_items_resource_id_idx on public.order_items (resource_id);
create index order_items_creator_id_idx on public.order_items (creator_id);

-- Entitlements. One row per (user, resource); revoked on refund/chargeback.
create table public.purchases (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles (id) on delete cascade,
  resource_id    uuid not null references public.resources (id) on delete restrict,
  order_id       uuid references public.orders (id) on delete set null,
  order_item_id  uuid references public.order_items (id) on delete set null,
  status         text not null default 'active' check (status in ('active', 'revoked')),
  purchased_at   timestamptz not null default now(),
  revoked_at     timestamptz,
  revoke_reason  text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint purchases_user_resource_key unique (user_id, resource_id)
);
create index purchases_resource_id_idx on public.purchases (resource_id);
create index purchases_order_id_idx on public.purchases (order_id);
create index purchases_order_item_id_idx on public.purchases (order_item_id);
create index purchases_user_active_idx on public.purchases (user_id) where status = 'active';

-- Webhook log. (provider, provider_event_id) is the idempotency key.
-- Store a sanitised payload only: no card data, no full payer address.
create table public.payment_events (
  id                 uuid primary key default gen_random_uuid(),
  provider           text not null default 'paypal' check (provider in ('paypal')),
  provider_event_id  text not null,
  event_type         text not null,
  resource_type      text,
  resource_id        text,          -- the PROVIDER's resource id (capture/order id), not public.resources
  payload            jsonb not null default '{}'::jsonb,
  status             text not null default 'received' check (status in ('received', 'processed', 'ignored', 'failed')),
  processed_at       timestamptz,
  error              text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  -- upsert target: onConflict "provider,provider_event_id"
  constraint payment_events_provider_event_key unique (provider, provider_event_id)
);
create index payment_events_status_idx on public.payment_events (status);
create index payment_events_event_type_idx on public.payment_events (event_type);
create index payment_events_resource_id_idx on public.payment_events (resource_id);

create table public.refund_requests (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles (id) on delete cascade,
  order_id       uuid not null references public.orders (id) on delete restrict,
  order_item_id  uuid references public.order_items (id) on delete set null,
  reason         text not null check (char_length(reason) between 10 and 2000),
  status         text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'refunded')),
  admin_notes    text,
  reviewed_by    uuid references public.profiles (id) on delete set null,
  reviewed_at    timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index refund_requests_user_id_idx on public.refund_requests (user_id);
create index refund_requests_order_id_idx on public.refund_requests (order_id);
create index refund_requests_order_item_id_idx on public.refund_requests (order_item_id);
create index refund_requests_reviewed_by_idx on public.refund_requests (reviewed_by);
create index refund_requests_status_idx on public.refund_requests (status);
-- At most one open request per order.
create unique index refund_requests_one_pending_per_order on public.refund_requests (order_id) where status = 'pending';

create table public.refunds (
  id                  uuid primary key default gen_random_uuid(),
  order_id            uuid not null references public.orders (id) on delete restrict,
  order_item_id       uuid references public.order_items (id) on delete set null,
  refund_request_id   uuid references public.refund_requests (id) on delete set null,
  provider_refund_id  text unique,
  amount_minor        integer not null check (amount_minor > 0),
  currency            char(3) not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  status              text not null default 'pending' check (status in ('pending', 'completed', 'failed', 'cancelled')),
  reason              text,
  requested_by        uuid references public.profiles (id) on delete set null,
  processed_by        uuid references public.profiles (id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index refunds_order_id_idx on public.refunds (order_id);
create index refunds_order_item_id_idx on public.refunds (order_item_id);
create index refunds_refund_request_id_idx on public.refunds (refund_request_id);
create index refunds_requested_by_idx on public.refunds (requested_by);
create index refunds_processed_by_idx on public.refunds (processed_by);

create table public.coupon_redemptions (
  id              uuid primary key default gen_random_uuid(),
  coupon_id       uuid not null references public.coupons (id) on delete cascade,
  user_id         uuid references public.profiles (id) on delete set null,
  order_id        uuid not null unique references public.orders (id) on delete cascade,
  discount_minor  integer not null check (discount_minor >= 0),
  created_at      timestamptz not null default now()
);
create index coupon_redemptions_coupon_id_idx on public.coupon_redemptions (coupon_id);
create index coupon_redemptions_user_id_idx on public.coupon_redemptions (user_id);

do $$
declare
  t text;
begin
  foreach t in array array['coupons', 'orders', 'purchases', 'payment_events', 'refund_requests', 'refunds'] loop
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      t || '_set_updated_at', t
    );
  end loop;
end;
$$;

-- -----------------------------------------------------------------------------
-- increment_coupon_use(coupon): called by the capture handler (service role)
-- after a paid order used a coupon. The coupons_usage CHECK rejects the
-- increment once usage_limit is reached.
-- -----------------------------------------------------------------------------
create or replace function public.increment_coupon_use(p_coupon_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.coupons set used_count = used_count + 1 where id = p_coupon_id;
$$;

revoke all on function public.increment_coupon_use(uuid) from public, anon, authenticated;
grant execute on function public.increment_coupon_use(uuid) to service_role;
