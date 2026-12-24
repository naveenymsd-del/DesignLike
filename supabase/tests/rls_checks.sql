-- =============================================================================
-- supabase/tests/rls_checks.sql
-- Critical security checks, run against a LOCAL Supabase with:
--     supabase start
--     supabase test db
-- (pgTAP; everything runs in one transaction and is rolled back.)
--
-- Impersonation pattern used below:
--   select set_config('request.jwt.claims', '{"sub":"<uuid>","role":"authenticated"}', true);
--   set local role authenticated;      -- or anon
--   ...
--   reset role;                        -- back to postgres for fixtures
-- =============================================================================
begin;
create extension if not exists pgtap with schema extensions;

select plan(48);

-- -----------------------------------------------------------------------------
-- Fixtures (as postgres)
-- -----------------------------------------------------------------------------
-- A, B: customers. C: creator. D: admin. A tries to smuggle a role via metadata.
insert into auth.users (id, email, raw_user_meta_data) values
  ('11111111-1111-4111-8111-111111111111', 'a@test.local', '{"display_name":"Ada","role":"admin"}'),
  ('22222222-2222-4222-8222-222222222222', 'b@test.local', '{"display_name":"Bo"}'),
  ('33333333-3333-4333-8333-333333333333', 'c@test.local', '{"display_name":"Cy Creator"}'),
  ('44444444-4444-4444-8444-444444444444', 'd@test.local', '{"display_name":"Di Admin"}');

select is(
  (select role from public.profiles where id = '11111111-1111-4111-8111-111111111111'),
  'customer',
  'sign-up metadata cannot set a role'
);
select is(
  (select display_name from public.profiles where id = '11111111-1111-4111-8111-111111111111'),
  'Ada',
  'display_name is copied from sign-up metadata'
);

select lives_ok(
  $$ select public.bootstrap_first_admin('d@test.local') $$,
  'bootstrap_first_admin promotes the first admin (as postgres)'
);
select throws_ok(
  $$ select public.bootstrap_first_admin('a@test.local') $$,
  '42501', null,
  'bootstrap_first_admin refuses once an admin exists'
);
update public.profiles set role = 'creator' where id = '33333333-3333-4333-8333-333333333333';

insert into public.categories (id, slug, name) values
  ('aaaaaaaa-0000-4000-8000-000000000001', 'rls-test', 'RLS test');

insert into public.resources (id, slug, title, resource_type, category_id, creator_slug, creator_name, tier, price_minor, license_type, status) values
  ('aaaaaaaa-0000-4000-8000-0000000000f1', 'rls-free', 'Free thing', 'component', 'aaaaaaaa-0000-4000-8000-000000000001', 'designlike-studio', 'DesignLike Studio', 'free', 0, 'dl-free', 'published'),
  ('aaaaaaaa-0000-4000-8000-0000000000f2', 'rls-premium', 'Premium thing', 'component', 'aaaaaaaa-0000-4000-8000-000000000001', 'designlike-studio', 'DesignLike Studio', 'premium', 900, 'dl-standard', 'published');

insert into public.components (id, resource_id, library_key, name, component_type) values
  ('cccccccc-0000-4000-8000-0000000000f1', 'aaaaaaaa-0000-4000-8000-0000000000f1', 'rls-free', 'Free thing', 'effect'),
  ('cccccccc-0000-4000-8000-0000000000f2', 'aaaaaaaa-0000-4000-8000-0000000000f2', 'rls-premium', 'Premium thing', 'effect');
insert into public.component_sources (component_id, react_source) values
  ('cccccccc-0000-4000-8000-0000000000f1', 'export const Free = () => null;'),
  ('cccccccc-0000-4000-8000-0000000000f2', 'export const Premium = () => null;');

insert into public.resource_files (resource_id, file_name, source, file_path, bucket, visibility) values
  ('aaaaaaaa-0000-4000-8000-0000000000f2', 'premium.zip', 'storage', 'rls/premium.zip', 'private-resource-files', 'entitled');

-- B bought the premium resource.
insert into public.orders (id, user_id, subtotal_minor, total_minor, status, paid_at) values
  ('bbbbbbbb-0000-4000-8000-000000000001', '22222222-2222-4222-8222-222222222222', 900, 900, 'paid', now());
insert into public.order_items (id, order_id, resource_id, unit_price_minor) values
  ('bbbbbbbb-0000-4000-8000-000000000011', 'bbbbbbbb-0000-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-0000000000f2', 900);
insert into public.purchases (user_id, resource_id, order_id, order_item_id) values
  ('22222222-2222-4222-8222-222222222222', 'aaaaaaaa-0000-4000-8000-0000000000f2', 'bbbbbbbb-0000-4000-8000-000000000001', 'bbbbbbbb-0000-4000-8000-000000000011');

insert into public.collections (id, user_id, name, slug, visibility) values
  ('dddddddd-0000-4000-8000-000000000001', '22222222-2222-4222-8222-222222222222', 'B private', 'b-private', 'private');

insert into public.notifications (id, user_id, title) values
  ('eeeeeeee-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 'Hello');

-- -----------------------------------------------------------------------------
-- anon
-- -----------------------------------------------------------------------------
select set_config('request.jwt.claims', '{"role":"anon"}', true);
set local role anon;

select throws_ok($$ select id from public.orders $$, '42501', null, 'anon cannot read orders');
select throws_ok($$ select id from public.purchases $$, '42501', null, 'anon cannot read purchases');
select is_empty($$ select id from public.profiles $$, 'anon cannot read profiles');
select isnt_empty($$ select 1 from public.public_profiles where id = '33333333-3333-4333-8333-333333333333' $$,
  'public_profiles lists creators');
select is_empty($$ select 1 from public.public_profiles where id = '44444444-4444-4444-8444-444444444444' $$,
  'public_profiles does not list admins');
select hasnt_column('public', 'public_profiles', 'email', 'public_profiles has no email column');
select throws_ok($$ update public.public_profiles set display_name = 'x' $$, '42501', null,
  'public_profiles is read-only');
select isnt_empty($$ select 1 from public.resources where slug = 'rls-premium' $$, 'anon sees published resources');
select is_empty($$ select 1 from public.component_sources where component_id = 'cccccccc-0000-4000-8000-0000000000f2' $$,
  'anon cannot read premium component source');
select isnt_empty($$ select 1 from public.component_sources where component_id = 'cccccccc-0000-4000-8000-0000000000f1' $$,
  'anon can read free component source');
select is_empty($$ select 1 from public.resource_files where file_name = 'premium.zip' $$,
  'anon cannot see entitled file rows of premium resources');
select lives_ok($$ insert into public.newsletter_subscribers (email) values ('news@test.local') $$,
  'anon can subscribe to the newsletter');
select throws_ok($$ insert into public.newsletter_subscribers (email) values ('NEWS@test.local') $$, '23505', null,
  'duplicate newsletter email raises 23505');
select throws_ok($$ select email from public.newsletter_subscribers $$, '42501', null,
  'anon cannot read the newsletter list');
reset role;

-- -----------------------------------------------------------------------------
-- customer A
-- -----------------------------------------------------------------------------
select set_config('request.jwt.claims', '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}', true);
set local role authenticated;

select is_empty($$ select 1 from public.collections where id = 'dddddddd-0000-4000-8000-000000000001' $$,
  'user A cannot read user B''s private collection');
select throws_ok(
  $$ insert into public.collection_items (collection_id, resource_id)
     values ('dddddddd-0000-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-0000000000f1') $$,
  '42501', null, 'user A cannot add items to user B''s collection');
select throws_ok($$ update public.profiles set role = 'admin' where id = '11111111-1111-4111-8111-111111111111' $$,
  '42501', null, 'customer cannot change own role');
select throws_ok($$ update public.profiles set status = 'active', email = 'x@y.z' where id = '11111111-1111-4111-8111-111111111111' $$,
  '42501', null, 'customer cannot change own email in profiles');
select lives_ok($$ update public.profiles set display_name = 'Ada L' where id = '11111111-1111-4111-8111-111111111111' $$,
  'customer can edit own display name');
select is_empty($$ select 1 from public.orders $$, 'user A sees no orders of user B');
select throws_ok(
  $$ insert into public.purchases (user_id, resource_id) values ('11111111-1111-4111-8111-111111111111', 'aaaaaaaa-0000-4000-8000-0000000000f2') $$,
  '42501', null, 'users cannot grant themselves purchases');
select is_empty($$ select 1 from public.component_sources where component_id = 'cccccccc-0000-4000-8000-0000000000f2' $$,
  'non-buyer cannot read premium source');
select throws_ok(
  $$ insert into public.reviews (user_id, resource_id, rating, status) values ('11111111-1111-4111-8111-111111111111', 'aaaaaaaa-0000-4000-8000-0000000000f2', 5, 'pending') $$,
  '42501', null, 'cannot review a premium resource without buying it');
select throws_ok(
  $$ insert into public.reviews (user_id, resource_id, rating, status) values ('11111111-1111-4111-8111-111111111111', 'aaaaaaaa-0000-4000-8000-0000000000f1', 5, 'published') $$,
  '42501', null, 'cannot self-publish a review');
select lives_ok(
  $$ insert into public.reviews (user_id, resource_id, rating, status) values ('11111111-1111-4111-8111-111111111111', 'aaaaaaaa-0000-4000-8000-0000000000f1', 4, 'pending') $$,
  'can submit a pending review for a free resource');
select throws_ok(
  $$ insert into public.resources (slug, title, resource_type, creator_id, status) values ('a-sneaky', 'Sneaky', 'component', '11111111-1111-4111-8111-111111111111', 'draft') $$,
  '42501', null, 'customers cannot create resources');
select throws_ok($$ select public.bootstrap_first_admin('a@test.local') $$, '42501', null,
  'authenticated users cannot execute bootstrap_first_admin');
select throws_ok($$ update public.notifications set title = 'pwned' $$, '42501', null,
  'notifications: only read_at is updatable');
select lives_ok($$ update public.notifications set read_at = now() where id = 'eeeeeeee-0000-4000-8000-000000000001' $$,
  'notifications: user can mark own notification read');
reset role;

-- -----------------------------------------------------------------------------
-- customer B (buyer)
-- -----------------------------------------------------------------------------
select set_config('request.jwt.claims', '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}', true);
set local role authenticated;
select isnt_empty($$ select 1 from public.component_sources where component_id = 'cccccccc-0000-4000-8000-0000000000f2' $$,
  'buyer can read premium source');
select isnt_empty($$ select 1 from public.orders where id = 'bbbbbbbb-0000-4000-8000-000000000001' $$,
  'buyer can read own order');
reset role;

-- -----------------------------------------------------------------------------
-- creator C
-- -----------------------------------------------------------------------------
select set_config('request.jwt.claims', '{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated"}', true);
set local role authenticated;
select lives_ok(
  $$ insert into public.resources (id, slug, title, resource_type, creator_id, status)
     values ('aaaaaaaa-0000-4000-8000-0000000000c1', 'cy-draft', 'Cy draft', 'component', '33333333-3333-4333-8333-333333333333', 'draft') $$,
  'creator can create own draft');
select throws_ok(
  $$ update public.resources set status = 'published' where id = 'aaaaaaaa-0000-4000-8000-0000000000c1' $$,
  '42501', null, 'creator cannot publish own resource');
select throws_ok(
  $$ update public.resources set is_featured = true where id = 'aaaaaaaa-0000-4000-8000-0000000000c1' $$,
  '42501', null, 'creator cannot feature own resource');
select throws_ok(
  $$ insert into public.resources (slug, title, resource_type, creator_id, status)
     values ('cy-live', 'Cy live', 'component', '33333333-3333-4333-8333-333333333333', 'published') $$,
  '42501', null, 'creator cannot insert a published resource');
reset role;

-- -----------------------------------------------------------------------------
-- subscriptions (DesignLike Pro)
-- -----------------------------------------------------------------------------
insert into public.subscriptions (user_id, provider_subscription_id, provider_plan_id, plan, status, current_period_end) values
  ('11111111-1111-4111-8111-111111111111', 'I-RLSTEST0001', 'P-TEST', 'monthly', 'active', now() + interval '30 days');

select set_config('request.jwt.claims', '{"role":"anon"}', true);
set local role anon;
select throws_ok($$ select id from public.subscriptions $$, '42501', null, 'anon cannot read subscriptions');
reset role;

select set_config('request.jwt.claims', '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}', true);
set local role authenticated;
select isnt_empty($$ select 1 from public.subscriptions where provider_subscription_id = 'I-RLSTEST0001' $$,
  'subscriber reads own subscription');
select throws_ok(
  $$ insert into public.subscriptions (user_id, provider_subscription_id, plan, status) values ('11111111-1111-4111-8111-111111111111', 'I-FORGED00001', 'yearly', 'active') $$,
  '42501', null, 'users cannot grant themselves a subscription');
select throws_ok(
  $$ update public.subscriptions set current_period_end = now() + interval '10 years' where provider_subscription_id = 'I-RLSTEST0001' $$,
  '42501', null, 'users cannot extend their own subscription');
select isnt_empty($$ select 1 from public.component_sources where component_id = 'cccccccc-0000-4000-8000-0000000000f2' $$,
  'active subscriber can read premium source');
select is(public.has_active_subscription('22222222-2222-4222-8222-222222222222'::uuid), false,
  'has_active_subscription only answers for the caller');
reset role;

select set_config('request.jwt.claims', '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}', true);
set local role authenticated;
select is_empty($$ select 1 from public.subscriptions where provider_subscription_id = 'I-RLSTEST0001' $$,
  'user B cannot see user A''s subscription');
reset role;

-- Cancelled and past the paid period: access ends.
update public.subscriptions set status = 'cancelled', cancelled_at = now() - interval '40 days', current_period_end = now() - interval '1 day'
  where provider_subscription_id = 'I-RLSTEST0001';
select set_config('request.jwt.claims', '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}', true);
set local role authenticated;
select is_empty($$ select 1 from public.component_sources where component_id = 'cccccccc-0000-4000-8000-0000000000f2' $$,
  'lapsed cancelled subscription no longer unlocks premium source');
reset role;

-- -----------------------------------------------------------------------------
-- admin D
-- -----------------------------------------------------------------------------
select set_config('request.jwt.claims', '{"sub":"44444444-4444-4444-8444-444444444444","role":"authenticated"}', true);
set local role authenticated;
select isnt_empty($$ select 1 from public.orders $$, 'admin can read orders');
reset role;

select * from finish();
rollback;
