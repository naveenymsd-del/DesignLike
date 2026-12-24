# DesignLike database schema

Supabase Postgres (Auth, Storage, PostgREST). Source of truth: `supabase/migrations/`.
Row types for app code: `src/types/database.ts`. Security checks: `supabase/tests/rls_checks.sql`.

## Conventions

- UUID primary keys (`gen_random_uuid()`), `created_at` / `updated_at timestamptz default now()`; `updated_at` is maintained by the `set_updated_at()` trigger.
- Enumerations are `text` + `CHECK` (no Postgres enum types).
- Money is integer **minor units** + `char(3)` currency. No FX conversion anywhere.
- Every function sets `search_path = ''` and schema-qualifies everything.
- RLS is enabled on every `public` table; the RLS migration fails if any table is missing it.
- Commerce writes (orders, purchases, payment events, refunds, earnings) happen **only** on the server with the service role after the server has verified the payment.

## Migrations

| File | Contents |
| --- | --- |
| `20261223000001_foundation.sql` | `extensions` schema + `pg_trgm`; `set_updated_at()`, `set_published_at()`, `is_trusted_backend()` |
| `20261223000002_profiles_identity.sql` | `profiles`, sign-up and email-sync triggers on `auth.users`, `is_admin()` / `is_creator()`, profile role/status guard, append-only `audit_logs`, `bootstrap_first_admin()` |
| `20261223000003_catalog.sql` | `categories`, `tags`, `resources` (+ write guard, search vector, trigram index), `resource_tags`, `resource_files`, `prompts` + `prompt_contents`, `prompt_templates`, `components` + `component_sources`, `inspiration_items`, `increment_download_count()` / `increment_view_count()` |
| `20261223000004_user_library.sql` | `saved_resources`, `collections`, `collection_items`, `recently_viewed`, `downloads` |
| `20261223000005_commerce.sql` | `coupons`, `orders`, `order_items`, `purchases`, `payment_events`, `refund_requests`, `refunds`, `coupon_redemptions`, `increment_coupon_use()` |
| `20261223000006_engagement.sql` | `reviews` (+ moderation guard), `reports`, `support_tickets`, `support_messages` (+ ticket bump trigger), `notifications` |
| `20261223000007_creators.sql` | `creator_applications`, `payout_settings` (+ verification guard), `payout_requests`, `creator_earnings`, `creator_available_balance()`, `request_payout()`, `review_creator_application()` |
| `20261223000008_content_admin.sql` | `announcements`, `blog_posts`, `site_settings` (seeded), `newsletter_subscribers` |
| `20261223000009_rls_policies.sql` | Entitlement helpers, `public_profiles` view, RLS enable + all policies, privilege revokes, RLS safety net |
| `20261223000010_storage.sql` | Storage buckets + `storage.objects` policies |
| `20261223000011_font_icon_animation_types.sql` | Adds the font, icon-set and animation resource types |
| `20261224000012_subscriptions.sql` | `subscriptions` (DesignLike Pro), `has_active_subscription()`, `has_entitlement()` extended to active subscribers |
| `20261224000013_free_access_and_user_stats.sql` | `is_verified_active_user()`, `has_entitlement()` requires a verified active account for free resources, `resource_access` usage log, `admin_user_stats()` |
| `20261224000014_razorpay.sql` | `subscriptions.provider` and `payment_events.provider` allow `'razorpay'` (DesignLike Pro in INR); index on `(provider, provider_subscription_id)`. RLS and entitlement unchanged |

## ERD overview

```mermaid
erDiagram
  auth_users ||--|| profiles : "id"
  profiles ||--o{ resources : "creator_id"
  categories ||--o{ resources : "category_id"
  categories ||--o{ categories : "parent_id"
  resources ||--o{ resource_tags : ""
  tags ||--o{ resource_tags : ""
  resources ||--o{ resource_files : ""
  resources ||--o| components : "resource_id"
  components ||--|| component_sources : "component_id"
  resources ||--o| prompts : "resource_id"
  prompts ||--|| prompt_contents : "prompt_id"
  profiles ||--o{ saved_resources : ""
  profiles ||--o{ collections : ""
  collections ||--o{ collection_items : ""
  profiles ||--o{ recently_viewed : ""
  profiles ||--o{ downloads : ""
  profiles ||--o{ orders : "user_id"
  coupons ||--o{ orders : "coupon_id"
  orders ||--o{ order_items : ""
  resources ||--o{ order_items : ""
  order_items ||--o| purchases : ""
  profiles ||--o{ purchases : ""
  orders ||--o{ refunds : ""
  orders ||--o{ refund_requests : ""
  coupons ||--o{ coupon_redemptions : ""
  order_items ||--o| creator_earnings : "order_item_id"
  profiles ||--o{ subscriptions : "user_id"
  profiles ||--o{ creator_earnings : "creator_id"
  profiles ||--o| payout_settings : "creator_id"
  profiles ||--o{ payout_requests : "creator_id"
  payout_requests ||--o{ creator_earnings : "payout_request_id"
  profiles ||--o{ creator_applications : ""
  profiles ||--o{ reviews : ""
  resources ||--o{ reviews : ""
  resources ||--o{ reports : ""
  profiles ||--o{ support_tickets : ""
  support_tickets ||--o{ support_messages : ""
  profiles ||--o{ notifications : ""
  profiles ||--o{ audit_logs : "actor_id"
  profiles ||--o{ blog_posts : "author_id"
```

`payment_events`, `site_settings`, `announcements`, `inspiration_items`, `prompt_templates` and `newsletter_subscribers` are standalone.

## Tables

### Identity

| Table | Purpose | Key columns |
| --- | --- | --- |
| `profiles` | One row per `auth.users` row, created by the `on_auth_user_created` trigger. The **only** source of role truth. | `id` (= auth uid), `email` (synced from auth), `display_name`, `username` (unique case-insensitive, `^[A-Za-z0-9_-]{3,32}$`), `avatar_url`, `bio`, `website`, `role` (`customer`/`creator`/`admin`), `status` (`active`/`suspended`), `onboarded_at` |
| `public_profiles` (view) | Safe public subset: `id, display_name, username, avatar_url, bio, website, role, created_at` of **active creators** and **active users with a published review**. Admin accounts are not listed. | |
| `audit_logs` | Append-only log of sensitive actions. A trigger blocks UPDATE/DELETE for every role (except the FK's `ON DELETE SET NULL` of `actor_id`). | `actor_id`, `action`, `entity_type`, `entity_id` (text: may be a PayPal id), `metadata`, `ip` (text) |

### Catalogue

| Table | Purpose | Key columns |
| --- | --- | --- |
| `categories` | Browse categories (seeded from `src/content/categories.ts`). | `slug` (unique), `name`, `description`, `icon`, `parent_id`, `resource_types text[]`, `href`, `sort_order` |
| `tags` / `resource_tags` | Tag vocabulary and resource↔tag join (PK `(resource_id, tag_id)`). | `tags.slug` unique |
| `resources` | Every sellable/free item. | `slug` unique, `title`, `summary`, `description`, `resource_type` (RESOURCE_TYPES), `category_id`, `creator_id` (NULL for studio items) + `creator_slug`/`creator_name`, `preview_kind` (`live`/`poster`/`image`), `preview_key`, `preview_image`, `gallery_images`, `demo_url`, `library_key`, `prompt_slug`, `tech`/`styles`/`industries`/`animation` (text[] with GIN indexes), `tone`, `tier`, `price_minor`, `currency`, `license_type`, `is_featured`, `status` (`draft`/`pending_review`/`changes_requested`/`rejected`/`published`/`archived`), `review_notes`, `compatibility`, `is_sample`, `published_at` (auto-set on publish), `download_count`, `view_count`, `search` (generated weighted tsvector over title/summary/description, GIN) + trigram index on `title` |
| `resource_files` | File metadata (bytes live in Storage or are generated from code). Unique `(resource_id, file_name)`. | `source` (`storage`/`library`/`prompt`), `file_path`, `bucket`, `file_type`, `file_size`, `visibility` (`public`/`entitled`), `checksum` |
| `prompts` | Public prompt metadata. | `slug` unique, `resource_id` (unique), `target_tools`, `stack`, `industry`, `style`, `difficulty`, `tier`, `price_minor`, `version`, `poster_key`, `status` |
| `prompt_contents` | **Gated** full prompt text. | `prompt_id` (PK), `instructions`, `expected_output`, `sections jsonb` (array of `{heading, body}`) |
| `prompt_templates` | Prompt-builder building blocks (seeded from `src/content/prompt-builder`). | `key` unique, `kind`, `label`, `body`, `metadata`, `sort_order`, `active` |
| `components` | Public component metadata. | `resource_id` unique, `library_key` unique, `component_type`, `preview_config` (controls + defaults), `dependencies jsonb`, `installation_steps`, `usage_examples`, `accessibility_notes`, `browser_notes` |
| `component_sources` | **Gated** source code. | `component_id` (PK), `react_source`, `css_source`, `html_source`, `generated_with` (control values used) |
| `inspiration_items` | Studio studies and attributed references. `origin = 'external'` requires `external_url` + `external_credit`. | `slug`, `discipline`, `poster_key`, `image_path`, `tags`, `origin`, `related_resource_slugs`, `status` |

Constraints worth knowing: `free ⇒ price_minor = 0`, `premium ⇒ price_minor > 0`; `status = 'published' ⇒ published_at is not null`; a resource needs `creator_id` or `creator_slug`. Resources with sales cannot be deleted (`order_items`/`purchases` FK `ON DELETE RESTRICT`): archive them instead.

### Personal library

| Table | Purpose | Key columns |
| --- | --- | --- |
| `saved_resources` | Bookmarks. Unique `(user_id, resource_id)`. | |
| `collections` | User collections. Unique `(user_id, slug)`. | `name`, `slug`, `description`, `visibility` (`private`/`public`) |
| `collection_items` | Unique `(collection_id, resource_id)`. | `sort_order` |
| `recently_viewed` | Upsert target `onConflict: "user_id,resource_id"`. | `viewed_at` |
| `downloads` | Download log written by the download route (service role). | `user_id`, `resource_id`, `file_id` (nullable), `file_name` |
| `resource_access` | Usage log for the admin "active users" count: copies of code/prompts and downloads. Service-role inserts only, after the server's entitlement check. Keyed by slug because most pieces live in the in-repo catalogue. | `user_id`, `resource_slug`, `kind` (`download`/`copy_code`/`copy_prompt`), `created_at` |

### Commerce

| Table | Purpose | Key columns |
| --- | --- | --- |
| `coupons` | Discount codes (uppercase). | `code` unique, `discount_type` (`percent` 1–100 / `fixed` minor units + currency), `start_at`, `end_at`, `usage_limit`, `used_count`, `active`, `min_subtotal_minor` |
| `orders` | One checkout. `total = subtotal - discount` is enforced. `user_id` becomes NULL if the account is deleted (history kept). | `status` (`created`/`approved`/`paid`/`failed`/`cancelled`/`refunded`/`partially_refunded`), `payment_provider`, `provider_order_id` (unique), `provider_capture_id` (unique), `coupon_id`, `idempotency_key` (unique), `paid_at`, `failure_reason`, `metadata` |
| `order_items` | Lines; unique `(order_id, resource_id)`. | `resource_id`, `creator_id`, `title_snapshot`, `unit_price_minor`, `currency` |
| `purchases` | **Entitlements**; unique `(user_id, resource_id)` (upsert target). A refund sets `status = 'revoked'`; re-purchase must set it back to `active`. | `order_id`, `order_item_id`, `status`, `purchased_at`, `revoked_at`, `revoke_reason` |
| `payment_events` | Webhook log; unique `(provider, provider_event_id)` is the idempotency key. Store a sanitised payload only. | `event_type`, `resource_type`, `provider` (`paypal`/`razorpay`), `resource_id` (provider id, text), `payload`, `status` (`received`/`processed`/`ignored`/`failed`), `processed_at`, `error` |
| `refund_requests` | Customer requests; at most one `pending` per order. | `reason` (10–2000 chars), `status` (`pending`/`approved`/`rejected`/`refunded`), `admin_notes`, `reviewed_by` |
| `refunds` | Provider refunds. | `provider_refund_id` (unique), `amount_minor`, `status` (`pending`/`completed`/`failed`/`cancelled`), `reason`, `requested_by`, `processed_by`, `refund_request_id` |
| `coupon_redemptions` | One per order (`order_id` unique). | `coupon_id`, `user_id`, `discount_minor` |
| `subscriptions` | DesignLike Pro: PayPal Subscriptions v1 (USD) or Razorpay Subscriptions (INR). Written only by the service role after a server-side GET from the provider. History is kept (one row per provider subscription). Entitlement ignores the provider. | `provider` (`paypal`/`razorpay`), `provider_subscription_id` (unique, upsert target), `provider_plan_id`, `plan` (`monthly`/`yearly`), `status` (`approval_pending`/`active`/`suspended`/`cancelled`/`expired`), `current_period_end`, `cancel_at_period_end` (Razorpay: renewal cancelled, active until the cycle ends), `cancelled_at`, `last_payment_at`, `last_synced_at` |

### Creators

| Table | Purpose | Key columns |
| --- | --- | --- |
| `creator_applications` | Apply to sell. One `pending` per user (partial unique index). `ownership_declaration` must be `true`. | `portfolio_url`, `experience`, `message`, `specialties`, `status`, `reviewed_by`, `reviewed_at`, `review_notes` |
| `payout_settings` | One row per creator. Creators can edit; `verified*` columns are admin-only and changing the destination resets verification (trigger). | `payout_method` (`paypal`/`bank_manual`), `paypal_email`, `country_code`, `verified`, `verified_at`, `verified_by` |
| `payout_requests` | Created only through `request_payout()`. | `amount_minor`, `currency`, `payout_method`, `status` (`requested`/`approved`/`rejected`/`paid`), `reference`, `admin_notes`, `processed_*` |
| `creator_earnings` | One per order item (`order_item_id` unique, upsert target). `net = gross - payment_fee - platform_fee` enforced. | `status` (`pending`/`available`/`paid`/`reversed`), `available_at`, `payout_request_id` |

Available balance = Σ net of `available` + `paid` earnings − Σ payout requests that are `requested`/`approved`/`paid`.

### Engagement and support

| Table | Purpose | Key columns |
| --- | --- | --- |
| `reviews` | Moderated reviews; unique `(user_id, resource_id)`. User inserts must be `pending`; editing a published review sends it back to `pending`. | `rating` 1–5, `review_text`, `status` (`pending`/`published`/`hidden`) |
| `reports` | Abuse/copyright reports. | `reason` (`copyright`/`malware`/`inappropriate`/`broken`/`misleading`/`other`), `details`, `status`, `reviewed_by`, `resolution_notes` |
| `support_tickets` / `support_messages` | Customer support. New messages bump `last_message_at` and flip status (trigger). | ticket: `subject`, `category`, `status`, `priority`, `order_id`, `assigned_to`; message: `body`, `is_staff` |
| `notifications` | In-app notifications. `link` must be a relative path (no open redirects). | `title`, `message`, `type`, `link`, `read_at` |

### Content and settings

| Table | Purpose | Key columns |
| --- | --- | --- |
| `announcements` | Site banner; public when `active` and inside `starts_at`/`ends_at`. | `message` (≤280), `link`, `tone` |
| `blog_posts` | Markdown articles. | `slug`, `title`, `summary`, `body`, `cover_image`, `tags`, `status`, `published_at`, `author_id` |
| `site_settings` | Key/value JSON config. Seeded: `commission` `{"creator_share_bps":8000,"platform_share_bps":2000}`, `checkout` `{"enabled_currencies":["USD"],"inr_enabled":false}`, `homepage` `{}`, `seo` `{}`. **Never store secrets here.** | `key` PK, `value`, `description`, `updated_by` |
| `newsletter_subscribers` | Unique on `lower(email)`; duplicates raise `23505`. | `email`, `source`, `confirmed_at`, `unsubscribed_at` |

## Functions (RPC)

| Function | Who can execute | What it does |
| --- | --- | --- |
| `is_admin()`, `is_creator()` | everyone | Caller's active role (admins pass `is_creator`). SECURITY DEFINER. |
| `has_entitlement(resource_id)` | everyone | Free + published **for a verified, active account** (`is_verified_active_user()`), owner, admin, active purchase, or (published premium) active subscription. |
| `is_verified_active_user()` | everyone | Caller is signed in, `auth.users.email_confirmed_at` is set and `profiles.status = 'active'`. |
| `admin_user_stats()` | service_role only | Counts: total and verified users, new in 7/30 days, distinct active users (from `resource_access` + `downloads`) in 30 days. Called by the admin overview after `requireRole("admin")`. |
| `has_active_subscription(p_user_id)` | authenticated (self only; admins any), service_role | `active` until `current_period_end` + 7 days, `cancelled` until `current_period_end`. Mirrors `isSubscriptionEntitling()` in `src/features/subscriptions/logic.ts`. |
| `can_view_resource(id)`, `can_edit_resource(id)` | everyone | Used by policies. |
| `increment_download_count(p_resource_id)` | service_role | `download_count + 1` |
| `increment_view_count(p_resource_id)` | service_role | `view_count + 1` |
| `increment_coupon_use(p_coupon_id)` | service_role | `used_count + 1` (fails past `usage_limit`) |
| `request_payout(p_amount_minor, p_currency = 'USD')` | authenticated (creators) | Verified payout settings + balance check under a per-creator advisory lock; inserts request + audit log. |
| `creator_available_balance(p_creator_id, p_currency = 'USD')` | self, admin, service_role | Balance in minor units. |
| `review_creator_application(id, 'approved'/'rejected', notes)` | admins | Atomically updates the application, promotes customer → creator, notifies, audits. |
| `bootstrap_first_admin(target_email)` | service_role / SQL editor | See below. |

## Security design decisions

**Role guard on profiles.** Users can update their own profile row (RLS), but the `profiles_guard_update` BEFORE UPDATE trigger rejects changes to `role`, `status` and `email` (and `id`) unless the caller is an active admin or a trusted backend role. "Trusted backend" is `is_trusted_backend()` = `current_user in ('service_role','postgres','supabase_admin')`. PostgREST switches role with `SET ROLE` according to the **signed** JWT, so `current_user` can't be spoofed by request headers or user-editable claims. The guard is SECURITY INVOKER on purpose (inside a SECURITY DEFINER function `current_user` would be the owner). Admins also cannot change their own role or status, which stops accidental lock-out. The sign-up trigger copies only `display_name` from `raw_user_meta_data`. It never reads a role from there.

**Public profile exposure.** `profiles` holds email and status, so it isn't publicly readable. `public.public_profiles` is a view that runs with owner rights (`security_invoker = false`, `security_barrier = true`) and exposes only safe columns, and only for active creators and users who have a published review. Admin accounts are deliberately hidden. All write privileges on the view are revoked because simple views are auto-updatable, and only `SELECT` is granted. PostgREST embeds it through the underlying FKs, e.g. `reviews?select=rating,review_text,public_profiles(display_name)`. Supabase's linter rule 0010 (security definer view) flags this view, and that's expected.

**Premium protection.** Anything a buyer pays for lives in a separate table gated by `has_entitlement()`: `component_sources` (code) and `prompt_contents` (full prompt). The public tables (`resources`, `components`, `prompts`) only carry catalogue metadata. `resource_files` rows with `visibility = 'entitled'` are hidden from non-entitled users, and anon only sees `public` rows of published resources. The bytes themselves sit in the private bucket and are delivered through server-generated signed URLs.

**Creator moderation.** Creators can insert resources only for themselves as `draft`/`pending_review`. They can update them only while the resource is `draft`/`changes_requested`/`pending_review`, and can delete only drafts. `guard_resource_write` (trigger) stops them from publishing, featuring, marking samples, editing review notes, counters or `published_at`, or changing ownership. Children (`resource_files`, `resource_tags`, `components`, `component_sources`, `prompts`, `prompt_contents`) follow `can_edit_resource()`. To edit a published resource you need an admin, or you can create a new draft version.

**Payouts.** There's no INSERT policy on `payout_requests`. Creators call `request_payout()`, which serialises per creator with `pg_advisory_xact_lock`, so two concurrent requests can't spend the same balance.

## RLS policy matrix

`own` = rows where the user id column is `auth.uid()`. Service role bypasses RLS everywhere (BYPASSRLS) and is used only by server code after authorization. Admin = `is_admin()` (active admin).

| Table | anon | customer | creator (adds to customer) | admin |
| --- | --- | --- | --- | --- |
| profiles | – | select/update own (role/status/email blocked) | – | select, update (not own role/status) |
| public_profiles (view) | select | select | select | select |
| audit_logs | – | – | – | select, insert (as self); no update/delete for anyone |
| categories, tags | select | select | select | all |
| resources | select published | select published | select own; insert own draft/pending; update own while editable; delete own drafts | all |
| resource_tags, components | select if resource visible | same | write if `can_edit_resource` | all |
| resource_files | select `public` rows of published | + `entitled` rows when entitled | + own resources; write when editable | all |
| prompts | select published (resource published) | same | select/write own when editable | all |
| prompt_contents, component_sources | select when entitled (free & published) | select when entitled (free, purchased, active subscription) | + own; write when editable | all |
| prompt_templates | select active | select active | – | all |
| inspiration_items, blog_posts | select published | select published | – | all |
| announcements | select active in window | same | – | all |
| saved_resources, recently_viewed | – | all own | – | – |
| collections | select public | select public + own; insert/update/delete own | – | – |
| collection_items | select of public collections | + own collections; write only into own collections | – | – |
| downloads, resource_access | – | select own | – | select |
| orders, purchases, refunds, coupon_redemptions, subscriptions | – (no privilege) | select own | – | select |
| order_items | – | select own (via order) | select own sales lines (`creator_id`) | select |
| payment_events | – | – | – | select |
| coupons | – | – | – | all |
| refund_requests | – | select own; insert own `pending` for own paid order | – | select, update |
| creator_applications | – | select own; insert own `pending` | – | select, update (or `review_creator_application()`) |
| creator_earnings | – | – | select own | select |
| payout_settings | – | – | select/insert/update own (verification admin-only) | all |
| payout_requests | – | – | select own; create via `request_payout()` | select, update |
| reviews | select published | + select own; insert own `pending` (free, or purchased premium, not own resource); update/delete own | – | all |
| reports | – | insert own `open`; select own | – | all |
| support_tickets | – | select own; insert own `open` | – | all |
| support_messages | – | select on own tickets; insert own non-staff on own open ticket | – | all |
| notifications | – | select own; update `read_at` only (column grant); delete own | – | select |
| site_settings | select allow-listed keys (`commission`, `checkout`, `homepage`, `seo`) | same | – | all |
| newsletter_subscribers | insert only | insert only | – | all |

Defence in depth: anon has no table privileges at all on commerce/personal tables, `authenticated` has no INSERT/UPDATE/DELETE on commerce tables, nobody (including service role) can UPDATE/DELETE `audit_logs`, and nobody can TRUNCATE public tables.

## Storage

| Bucket | Public | Size limit | MIME types | Policies |
| --- | --- | --- | --- | --- |
| `public-previews` | yes | 10 MiB | png, jpeg, webp, avif, gif, mp4, webm (no SVG) | read: everyone; write: admins |
| `public-avatars` | yes | 2 MiB | png, jpeg, webp, avif | read: everyone; insert/update/delete only under `<uid>/…` |
| `private-resource-files` | no | 250 MiB | zip, json, text, css/html/js, pdf, images incl. svg, fonts, octet-stream | admins only. Customers download via **signed URLs created by the server with the service role** after an entitlement check. |
| `creator-submissions` | no | 250 MiB | as above + video | active creators read/write/delete only under `<uid>/…`; admins read/delete all |
| `temporary-uploads` | no | 50 MiB | images, zip, pdf, text | owner-only under `<uid>/…` |

Path convention: the first folder segment is the owner's `auth.uid()` (`storage.foldername(name)[1]`). The project-wide upload limit (Dashboard → Storage → Settings) caps the per-bucket limits.

**Temporary upload cleanup.** Deleting rows from `storage.objects` with SQL doesn't remove the stored bytes, so clean up through the Storage API. A scheduled job (Vercel Cron or a Supabase Edge Function on a schedule, run hourly) should, with the service role, list `temporary-uploads` and `remove()` objects older than 24 hours.

## Admin bootstrap (run once)

1. Sign up through the app with the owner's email and confirm it.
2. Open Supabase Dashboard → SQL Editor (runs as `postgres`) and run:

   ```sql
   select public.bootstrap_first_admin('owner@example.com');
   ```

   Use the real owner's address there. **Don't** commit it to any migration or seed.
3. The function promotes that account to `admin` only if **no admin exists yet**, then writes an `admin.bootstrap` audit log entry. Running it again fails. Add further admins from the admin dashboard (as an admin) or with a service-role server action.

Only `service_role` (and the `postgres` owner) can execute it. EXECUTE is revoked from `public`, `anon` and `authenticated`.

## Applying migrations

Hosted project:

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push              # applies supabase/migrations in order
```

Then load the catalogue seed, either by pasting `supabase/seed.sql` into the SQL Editor or with
`psql "$DATABASE_URL" -f supabase/seed.sql`. The seed is idempotent, and its upserts only touch rows with `is_sample = true`.

Local stack (Docker):

```bash
npx supabase start                # applies migrations + seed.sql (config.toml [db.seed])
npx supabase db reset             # rebuild from scratch
npx supabase test db              # runs supabase/tests/*.sql (pgTAP) — includes rls_checks.sql
```

## Regenerating the seed and types

```bash
npm run seed:generate             # tsx scripts/generate-seed.ts → supabase/seed.sql
npx supabase gen types typescript --linked --schema public > src/types/supabase.ts
```

`scripts/generate-seed.ts` reads `@/content/catalog`, `categories`, `prompts`, `@/library` (generates component source from each entry's default control values), `inspiration`, and the prompt-builder `promptTemplateSeed` export (it skips that part if the module or export is missing). SQL escaping lives in `scripts/sql.ts` (`sqlLiteral`, tested in `tests/unit/seed.test.ts`). `src/types/database.ts` is hand-written, so update it alongside any column change, or switch to the generated types.
