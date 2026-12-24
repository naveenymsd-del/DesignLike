-- =============================================================================
-- 20261224000014_razorpay.sql
-- DesignLike Pro through Razorpay (India, INR: UPI AutoPay, cards, netbanking)
-- next to PayPal (USD).
--
-- 1. subscriptions.provider may now be 'razorpay'. Same table, same statuses,
--    same entitlement rule: has_active_subscription() never looks at the
--    provider, so both providers unlock premium resources identically.
-- 2. payment_events.provider may now be 'razorpay'. The unique
--    (provider, provider_event_id) key deduplicates Razorpay webhooks
--    (X-Razorpay-Event-Id) exactly as it does PayPal's.
--
-- RLS is unchanged: users read their own subscription rows; only the service
-- role writes, after reading the subscription back from the provider.
-- Keep in sync with src/types/database.ts (SubscriptionRow, PaymentEventRow).
-- =============================================================================

alter table public.subscriptions drop constraint if exists subscriptions_provider_check;
alter table public.subscriptions
  add constraint subscriptions_provider_check check (provider in ('paypal', 'razorpay'));

alter table public.payment_events drop constraint if exists payment_events_provider_check;
alter table public.payment_events
  add constraint payment_events_provider_check check (provider in ('paypal', 'razorpay'));

-- Lookups by (provider, provider_subscription_id) from the sync code.
create index if not exists subscriptions_provider_sub_idx on public.subscriptions (provider, provider_subscription_id);

comment on table public.subscriptions is
  'DesignLike Pro subscriptions (PayPal in USD, Razorpay in INR). Service-role writes only, after a server-side GET from the provider.';
comment on column public.subscriptions.cancel_at_period_end is
  'True once renewal is cancelled. Razorpay keeps the subscription active until the cycle ends (cancel_at_cycle_end); the row is stored as cancelled with access to current_period_end.';
