# Payment flow

DesignLike sells individual premium resources through **PayPal Checkout (Orders v2)**, charged in **USD**. Every step that matters happens on the server. A browser redirect or client callback is never treated as proof of payment.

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

- Indian PayPal accounts **cannot receive domestic payments**; they can receive international payments in supported currencies. DesignLike therefore sells in **USD only**, `site_settings.checkout.inr_enabled = false`, and no INR price is shown or converted.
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
