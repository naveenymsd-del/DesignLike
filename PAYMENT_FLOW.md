# Payment flow

DesignLike sells individual premium resources through **PayPal Checkout (Orders v2)** and the **DesignLike Pro** subscription (monthly or yearly) through **PayPal Subscriptions v1**, both charged in **USD**. Every step that matters happens on the server. A browser redirect or client callback is never treated as proof of payment.

## Components

| Piece | File |
|---|---|
| Provider-independent interface | `src/lib/payments/provider.ts` (`PaymentProvider`) |
| PayPal implementation (OAuth, orders, capture, refunds, webhook verification) | `src/lib/paypal/client.ts` |
| Money maths (minor units, allocation, commission, coupons) | `src/lib/payments/money.ts` |
| Checkout, capture, fulfilment, refunds | `src/features/checkout/service.ts` |
| Create order route | `POST /api/checkout/paypal/create-order` |
| Capture route | `POST /api/checkout/paypal/capture` |
| Webhook | `POST /api/paypal/webhook` |
| PayPal buttons (JS SDK) | `src/features/checkout/paypal-buttons.tsx` |
| Checkout and status pages | `/checkout/[slug]`, `/checkout/success` |

## Sequence

1. The user opens a premium resource and clicks **Buy with PayPal**, which goes to `/checkout/[slug]`.
2. The proxy redirects signed-out visitors to sign-in, and the page checks the session again on the server.
3. The server reads the **current price from the database** (`resources.price_minor`, `tier`, `status`), never from the client. A coupon, if given, is validated (active, date window, usage limit, minimum subtotal) and the discount is computed on the server. It never discounts to zero.
4. When the user clicks the PayPal button, the SDK calls `create-order`. The server checks the origin, verifies the user, rate-limits, rejects the request if the user already owns the resource, and inserts `orders` (status `created`) and `order_items`.
5. The server creates the PayPal order with `custom_id = invoice_id = our order id`, an item breakdown, `DIGITAL_GOODS`, `NO_SHIPPING`, and `PayPal-Request-Id: create-<orderId>` for idempotency. It stores `provider_order_id`.
6. The user approves the payment in the PayPal popup.
7. The SDK `onApprove` calls `capture` with the PayPal order id. The server loads **the user's own** order by `provider_order_id`.
   - If the order is already `paid`, it returns success (idempotent).
   - Otherwise it captures with `PayPal-Request-Id: capture-<orderId>`. `ORDER_ALREADY_CAPTURED` is resolved by fetching the order. `INSTRUMENT_DECLINED` is shown to the user so they can pick another funding source.
8. **Verification**: the capture status must be `COMPLETED`, `custom_id` must equal our order id, and currency and amount (in minor units, parsed without floats) must equal the order total. On any mismatch the order is marked `failed`, an audit log is written, and **no access is granted**.
9. **Fulfilment** (`fulfil()`, idempotent):
   - A guarded transition `created|approved → paid` (only one caller wins), storing `provider_capture_id` and `paid_at`.
   - Upsert `purchases` (unique `user_id, resource_id`), reactivating an entitlement revoked by an earlier refund.
   - Upsert `creator_earnings` (unique `order_item_id`), splitting the PayPal fee and the amount paid across items with exact integer allocation.
   - First time only: coupon redemption and count, an in-app notification, an audit log, and the confirmation email (sent only if email is configured).
10. The success page reads the order **from the database** through RLS. If PayPal returned `PENDING`, it says so; access arrives when the webhook confirms.

## Webhook

`/api/paypal/webhook` (excluded from the session proxy):

1. Reject bodies over 512 KB.
2. **Verify the signature** with `POST /v1/notifications/verify-webhook-signature` using `PAYPAL_WEBHOOK_ID`. Unverified requests get a 400.
3. Insert into `payment_events` with a unique `(provider, provider_event_id)`. A duplicate of an already processed event returns 200 and does nothing. A duplicate of a failed event is processed again.
4. Handle the event:
   - `PAYMENT.CAPTURE.COMPLETED`: verify as in step 8, then `fulfil()`. This covers pending captures and users who closed the tab.
   - `PAYMENT.CAPTURE.DENIED` / `DECLINED`: mark the order `failed` unless it is already `paid`.
   - `PAYMENT.CAPTURE.REFUNDED` / `REVERSED`: `applyRefund()`. It records `refunds` (unique `provider_refund_id`), sets the order to `refunded` or `partially_refunded`, revokes purchases on a full refund, reverses unpaid creator earnings, and notifies the user.
5. Only the minimal payload is stored (status, amount, custom_id). Payer details are never stored.

Subscribe the webhook in the PayPal dashboard to: `PAYMENT.CAPTURE.COMPLETED`, `PAYMENT.CAPTURE.DENIED`, `PAYMENT.CAPTURE.REFUNDED`, `PAYMENT.CAPTURE.REVERSED`.

## Refunds

Admins issue refunds from the admin orders area. This calls `refundCapture()` with `PayPal-Request-Id: refund-<orderId>`, then `applyRefund()`. The webhook arriving later is deduplicated by `provider_refund_id`. Customers request refunds from Billing (`refund_requests`), and an admin approves or rejects each one. The policy is in `/legal/refunds`.

## Commission

`commissionSplit(gross, paymentFee, creatorShareBps)`: the creator receives `floor(gross × share)`, and the platform keeps the rest minus the processor fee, so the platform absorbs payment fees. The share comes from `site_settings.commission.creator_share_bps`, defaulting to 8000 (80%). It is a configurable proposal, not a commitment. Earnings start as `pending`. Payouts are manual: a creator requests one, and an admin verifies the payout method, country and identity before paying and marking it `paid`.

## India and currency

- Indian PayPal accounts **cannot receive domestic payments**; they can receive international payments in supported currencies. One-time purchases therefore sell in **USD only** through PayPal (`site_settings.checkout.inr_enabled = false`).
- **DesignLike Pro** can also be paid in **INR through Razorpay** (UPI AutoPay including PhonePe, Google Pay and Paytm, cards, netbanking). The INR prices are set separately by the owner in `src/config/plans.ts` (`inrPriceMinor`); nothing is converted from USD. See "DesignLike Pro through Razorpay" below.
- Payment fees, currency conversion and any taxes PayPal applies are disclosed on the checkout page. No FX rate is hard-coded anywhere.
- To add an India-domestic gateway later, implement `PaymentProvider`, add its routes, and enable INR prices per resource. Fulfilment and entitlements don't change.
- Automated PayPal Payouts to creators are **not** used. Enable them only after confirming account eligibility for the Payouts API in each country.

## Testing in sandbox

1. Create a sandbox app at developer.paypal.com. Put its client id and secret in `.env.local`, with `PAYPAL_API_BASE_URL=https://api-m.sandbox.paypal.com`.
2. Expose your dev server (for example with `ngrok http 3000`), add a webhook to the sandbox app pointing at `https://<tunnel>/api/paypal/webhook`, and copy its id to `PAYPAL_WEBHOOK_ID`.
3. Buy a premium resource with a sandbox *personal* account. Check that `orders.status = paid`, a `purchases` row exists, and the download works.
4. Cancel inside the popup: the user sees "Payment cancelled" and no purchase is created.
5. Use a sandbox card that triggers `INSTRUMENT_DECLINED` (PayPal negative-testing) and confirm the error message.
6. Resend the same webhook from the dashboard. `payment_events` shows one row and nothing is duplicated.
7. Refund from the PayPal sandbox dashboard. The webhook revokes access.

Switch to live (`https://api-m.paypal.com` with live credentials and a live webhook) only after every step above passes.

## DesignLike Pro subscriptions

An active subscription unlocks every **published premium** resource (download, copy code, full prompt) while it lasts. One-time purchases are unchanged and stay valid whether or not the user subscribes.

### Components

| Piece | File |
|---|---|
| Plans and display prices (**placeholders: $12/month, $96/year, owner to confirm**) | `src/config/plans.ts` |
| Pure rules: entitlement, PayPal status mapping, event routing, row derivation | `src/features/subscriptions/logic.ts` |
| Sync orchestration (dependency-injected, unit-tested) | `src/features/subscriptions/sync.ts` |
| Start, cancel, sync, list (service role) | `src/features/subscriptions/service.ts` |
| Server actions (start checkout, cancel renewal) | `src/features/subscriptions/actions.ts` |
| PayPal Subscriptions API (create, get, cancel) | `src/lib/paypal/subscriptions.ts` |
| Return route after approval | `GET /api/subscriptions/paypal/return` |
| Webhook (shared with orders) | `POST /api/paypal/webhook` |
| Pricing card with monthly/yearly toggle | `src/features/subscriptions/pro-plan-card.tsx`, `/pricing` |
| Billing: plan, status, renewal date, cancel | `/dashboard/billing`, `src/features/subscriptions/cancel-form.tsx` |
| Table + `has_active_subscription()` + updated `has_entitlement()` | `supabase/migrations/20261224000012_subscriptions.sql` |
| Plan creation script (owner runs it) | `scripts/paypal-create-plans.ts` (`npm run paypal:create-plans`) |

### Sequence

1. On `/pricing` the user picks Monthly or Yearly and clicks **subscribe … with PayPal**. The button only exists when `isSubscriptionConfigured()` is true (PayPal credentials, `PAYPAL_WEBHOOK_ID`, service role and both plan ids). Otherwise the card says subscriptions aren't open yet.
2. The server action validates the plan (`monthly`/`yearly` only), requires a signed-in user (else redirects to sign-in), rate-limits, and refuses if the user already has an active subscription.
3. The server creates the subscription with `POST /v1/billing/subscriptions`: `plan_id` from env, **`custom_id` = our user id (set on the server)**, `NO_SHIPPING`, `SUBSCRIBE_NOW`, `return_url = /api/subscriptions/paypal/return`, `cancel_url = /dashboard/billing?subscription=checkout-cancelled`. It stores a `subscriptions` row as `approval_pending` and redirects the browser to PayPal's `approve` link (checked to be a paypal.com host). The JS SDK isn't used, so it never conflicts with the Orders SDK on checkout pages.
4. After approval PayPal redirects to the return route with `subscription_id`. **The redirect proves nothing.** The route re-authenticates the user and calls `GET /v1/billing/subscriptions/{id}`. It records the result only if `custom_id` equals this user, `plan_id` is one of our configured plans, and the status is known. It then redirects to Billing with `?subscription=active|pending|error`.
5. Access is decided on the server by `getAccess()` → `resolveAccess()` (purchase **or** entitling subscription), and in the database by `has_entitlement()` → `has_active_subscription()`.

### Entitlement rule (TS `isSubscriptionEntitling` = SQL `has_active_subscription`)

- `active`: until `current_period_end` + 7 days. The grace covers PayPal's renewal retries and late webhooks. It's also a safety net: if webhooks stop, access lapses instead of lasting forever.
- `cancelled`: until `current_period_end` (the period already paid for).
- `approval_pending`, `suspended`, `expired`: no access.

`current_period_end` is PayPal's `billing_info.next_billing_time`. PayPal drops that field once a subscription is cancelled, so the last recorded value is kept.

### Webhook events

Each event below is signature-verified, deduplicated through `payment_events`, and then handled by **re-reading the subscription from PayPal** before anything is written, so out-of-order or replayed events can't regress state:

`BILLING.SUBSCRIPTION.ACTIVATED`, `.UPDATED`, `.CANCELLED`, `.SUSPENDED`, `.EXPIRED`, `.PAYMENT.FAILED`, and `PAYMENT.SALE.COMPLETED` (renewal payment; the subscription id is in `billing_agreement_id`; this moves `current_period_end` forward).

A subscription whose plan or `custom_id` isn't ours is marked `ignored` and audited. If PayPal can't be reached, the event is marked `failed`, the webhook returns 500, and PayPal retries.

### Cancel

From Billing, **Cancel renewal** (two-step confirm) calls `POST /v1/billing/subscriptions/{id}/cancel` on the server, re-syncs, and keeps access until `current_period_end`. Cancelling inside PayPal has the same effect through the `CANCELLED` webhook. The first activation sends an in-app notification. Starting checkout, activation, cancellation and rejected syncs are written to `audit_logs`.

### Not implemented yet (owner decisions)

- **Creator revenue from subscriptions.** Subscription income isn't split with marketplace creators. Subscriber downloads are still logged in `downloads`, which gives you the data for a future pool split. Decide the model before creators' work is included in Pro.
- **Refunds of subscription payments** go through the PayPal dashboard by hand. Refunding doesn't cancel the subscription automatically. Cancel it too (from PayPal) if access should end. `PAYMENT.SALE.REFUNDED`/`REVERSED` are not subscribed.
- Subscription payments don't appear in the Billing "Payment history" table (that lists orders). Billing shows the last payment date, and PayPal keeps the full history.
- Price changes for existing subscribers need PayPal's update-pricing endpoint and notice to subscribers (see the draft terms).

### Owner setup (sandbox first)

1. Confirm prices in `src/config/plans.ts`. The current values are placeholders.
2. With the PayPal credentials set in Vercel, open **Admin → Settings → Payment plans** and click **Create PayPal plans** (idempotent: existing matching plans are listed, not duplicated). Or, with sandbox credentials in `.env.local`, run `npm run paypal:create-plans` (try `-- --dry-run` first). Copy the printed `PAYPAL_PLAN_ID_MONTHLY` and `PAYPAL_PLAN_ID_YEARLY` into `.env.local`.
3. Apply the migration `20261224000012_subscriptions.sql` (`npx supabase db push`, or paste it into the SQL editor).
4. In the PayPal app's webhook, also subscribe to: `BILLING.SUBSCRIPTION.ACTIVATED`, `BILLING.SUBSCRIPTION.UPDATED`, `BILLING.SUBSCRIPTION.CANCELLED`, `BILLING.SUBSCRIPTION.SUSPENDED`, `BILLING.SUBSCRIPTION.EXPIRED`, `BILLING.SUBSCRIPTION.PAYMENT.FAILED`, `PAYMENT.SALE.COMPLETED`.
5. Set `NEXT_PUBLIC_SITE_URL` to the public URL (PayPal's return URL is built from it), then restart the server, or rebuild because `/pricing` is prerendered.
6. Test in sandbox: subscribe with a sandbox personal account. Billing should show Active with a renewal date, and a premium download should work without a purchase. Cancel: status Cancelled, access until the period end, no further sandbox charges. Resend a webhook: one `payment_events` row and no duplicate notification. Test a subscription for another plan id: it's ignored.
7. Review the draft subscription terms in `src/content/legal.ts` (terms, licence, refunds). Then repeat steps 2 and 4 with **live** credentials (`npm run paypal:create-plans -- --live`).

## DesignLike Pro through Razorpay (India, INR)

PayPal stays the international option in USD. Razorpay is the Indian option in INR: UPI AutoPay (PhonePe, Google Pay, Paytm or any UPI app), cards and netbanking. Money settles from Razorpay straight to the owner's bank account; DesignLike never holds funds. Both providers write to the same `subscriptions` table with the same statuses, so entitlement (`isSubscriptionEntitling()` / `has_active_subscription()`) treats them identically.

### Components

| Piece | File |
|---|---|
| INR prices (**placeholders: ₹499/month, ₹3,999/year, owner-editable, never converted**), provider helpers, default-provider rule | `src/config/plans.ts` |
| Pure rules: Razorpay status mapping, row derivation, webhook routing | `src/features/subscriptions/razorpay-logic.ts` |
| HMAC-SHA256 checks (checkout + webhook), constant-time | `src/lib/razorpay/signature.ts` |
| REST client (create, fetch, cancel at cycle end), basic auth, no SDK | `src/lib/razorpay/api.ts`, server-only wrapper `src/lib/razorpay/client.ts` |
| Start (server action), sync, cancel | `src/features/subscriptions/actions.ts`, `service.ts` (`startRazorpaySubscription`, `syncFromRazorpay`) |
| Checkout success verification | `POST /api/subscriptions/razorpay/verify` |
| Webhook | `POST /api/razorpay/webhook` |
| Pricing card: currency/provider choice, Checkout.js | `src/features/subscriptions/pro-plan-card.tsx` |
| Plan creation (idempotent) | `src/lib/payments/plan-setup.ts`, used by `scripts/razorpay-create-plans.ts` and Admin → Settings → Payment plans |
| Migration allowing `provider = 'razorpay'` | `supabase/migrations/20261224000014_razorpay.sql` |

### Configuration ("off" unless complete)

`isRazorpaySubscriptionConfigured()` is true only when `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RAZORPAY_PLAN_ID_MONTHLY`, `RAZORPAY_PLAN_ID_YEARLY` and `NEXT_PUBLIC_RAZORPAY_KEY_ID` (equal to `RAZORPAY_KEY_ID`) are set, plus the Supabase service role. Otherwise the INR option says "UPI payments aren't open yet" and has no button. PayPal is independent (`isPayPalSubscriptionConfigured()`); `isSubscriptionConfigured()` means "either".

### Sequence

1. `/pricing` shows the Pro card with two labelled choices: **USD, PayPal** and **INR, UPI and cards**. It starts on INR when Vercel's `x-vercel-ip-country` header is `IN`, otherwise on USD (falling back to whichever provider is configured). The header is read inside `<Suspense>`. The visitor can switch; prices and the currency label change with the choice, so nothing changes silently.
2. Choosing INR preloads Checkout.js from `https://checkout.razorpay.com/v1/checkout.js` (only this card loads it).
3. **Subscribe** calls `startRazorpaySubscriptionAction(plan)`: validates the plan, requires sign-in, rate-limits, refuses if already subscribed, then `POST /v1/subscriptions` with the plan id from env, `total_count` (120 monthly / 10 yearly, i.e. renews until cancelled), `customer_notify: 1` and **`notes.user_id` set on the server**. The row is stored as `approval_pending`.
4. The browser opens Checkout with `key` + `subscription_id`. The buyer approves a UPI AutoPay mandate (or a card / netbanking mandate) and pays the first charge.
5. Checkout's handler posts `razorpay_payment_id`, `razorpay_subscription_id`, `razorpay_signature` to `/api/subscriptions/razorpay/verify`. The route re-authenticates the user, checks the **HMAC-SHA256 of `payment_id|subscription_id` with the key secret (constant-time)**, then **fetches the subscription from Razorpay** and records it only if `notes.user_id` is this user and `plan_id` is one of ours. It answers `active` or `pending` and the card sends the user to Billing.
6. The webhook does the same independently, so access arrives even if the tab closes.

### Status mapping (Razorpay → ours)

| Razorpay | Ours | Access |
|---|---|---|
| `created`, `authenticated` | `approval_pending` | none |
| `active` | `active` | until `current_end` + 7 days |
| `pending` (renewal failed, Razorpay retrying) | `active` | same grace as PayPal retries |
| `halted` (retries exhausted), `paused` | `suspended` | none |
| `cancelled`, `completed` | `cancelled` | until `current_end` |
| `expired` | `expired` | none |

`current_period_end` = `current_end`; `last_payment_at` = `current_start` once `paid_count > 0` (Razorpay charges at the start of each cycle).

### Webhook

`POST /api/razorpay/webhook` verifies `X-Razorpay-Signature` (HMAC-SHA256 of the **raw body** with `RAZORPAY_WEBHOOK_SECRET`, constant-time), deduplicates on `payment_events (provider='razorpay', provider_event_id = X-Razorpay-Event-Id)` (falls back to a SHA-256 of the body), then re-reads the subscription and upserts. Handled events: `subscription.authenticated`, `subscription.activated`, `subscription.charged`, `subscription.pending`, `subscription.halted`, `subscription.cancelled`, `subscription.completed`, `subscription.paused`, `subscription.resumed`, `subscription.updated`. Anything else is stored as `ignored`. Razorpay failures return 500 so Razorpay retries.

### Cancel

Billing → **Cancel renewal** calls `POST /v1/subscriptions/{id}/cancel` with `cancel_at_cycle_end: 1` on the server. Razorpay keeps the subscription active until the cycle ends and charges nothing more. We set `cancel_at_period_end = true`, and the sync stores the row as `cancelled` with access to `current_period_end`. Revoking the mandate in the UPI app ends in the same place through the `subscription.cancelled` / `halted` webhook.

### CSP

`next.config.ts` adds only Razorpay's checkout origins: `script-src https://checkout.razorpay.com https://cdn.razorpay.com`, `frame-src https://api.razorpay.com https://checkout.razorpay.com`, `connect-src https://api.razorpay.com https://lumberjack.razorpay.com https://checkout.razorpay.com`, `img-src https://cdn.razorpay.com`, and `payment=` for `https://api.razorpay.com`. Razorpay publishes no official CSP list; if the browser console shows a blocked Razorpay origin in Test Mode, add that exact origin.

### Not implemented yet

- Refunds of Razorpay subscription payments are done by hand in the Razorpay dashboard. Refunding doesn't cancel the subscription; cancel it too if access should end.
- Subscription payments don't appear in the Billing "Payment history" table (that lists one-time orders).
- One-time purchases in INR (Razorpay Orders) are not built.

### Owner setup (Test Mode first)

1. Sign up at [razorpay.com](https://razorpay.com) and complete KYC (PAN, bank account, business details). Settlements go to that bank account.
2. In the dashboard, make sure **Subscriptions** is enabled and ask Razorpay support to enable **UPI AutoPay** (recurring UPI) on the account if it isn't already.
3. Switch the dashboard to **Test Mode**. Account & Settings → API Keys → generate a key. Note the key id (`rzp_test_…`) and secret.
4. Settings → Webhooks → **Add new webhook**: URL `https://designlike.vercel.app/api/razorpay/webhook`, a long random secret you make up, and these active events: `subscription.authenticated`, `subscription.activated`, `subscription.charged`, `subscription.pending`, `subscription.halted`, `subscription.cancelled`, `subscription.completed`, `subscription.paused`, `subscription.resumed`, `subscription.updated`.
5. In Vercel → Project → Settings → Environment Variables add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` (the webhook secret from step 4) and `NEXT_PUBLIC_RAZORPAY_KEY_ID` (same value as `RAZORPAY_KEY_ID`). Redeploy.
6. Apply the migration `20261224000014_razorpay.sql` (`npx supabase db push`, or paste it into the Supabase SQL editor).
7. Confirm the INR prices in `src/config/plans.ts` (`inrPriceMinor`, in paise). Then open **Admin → Settings → Payment plans** and click **Create Razorpay plans** (or run `npm run razorpay:create-plans -- --dry-run`, then without `--dry-run`). Copy the two shown values into `RAZORPAY_PLAN_ID_MONTHLY` and `RAZORPAY_PLAN_ID_YEARLY` in Vercel and redeploy. Running it again lists the same plans instead of duplicating them.
8. Test on `/pricing` → INR: subscribe, pay with the test UPI id `success@razorpay` (or `failure@razorpay` to see a failure). Billing should show Active, INR through Razorpay, with a renewal date, and premium downloads should work. Cancel renewal: status Cancelled with access until the period end. In the webhook's dashboard page, resend an event: `payment_events` keeps one row.
9. Review the draft terms in `src/content/legal.ts`. Then switch the dashboard to **Live Mode**, generate live keys (`rzp_live_…`), create a live webhook with the same URL and events, replace the four key/secret env vars in Vercel, redeploy, and click **Create Razorpay plans** again (live plans are separate). Put the new live plan ids in Vercel and redeploy.
