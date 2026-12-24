# Security

## Reporting

Email security reports to the support address in `src/config/site.ts` with "Security" in the subject. Please don't open public issues for vulnerabilities.

## Assets and threats

| Asset | Main threats | Controls |
|---|---|---|
| Accounts | credential stuffing, enumeration, session theft | Supabase Auth (hashed passwords, never stored by us); rate-limited auth actions; identical responses for unknown emails; HttpOnly cookies refreshed in the proxy; `auth.getUser()` on the server |
| Roles | self-promotion to creator/admin | Roles live only in `profiles.role`. A DB trigger blocks role/status changes except by an active admin or the server roles. The sign-up trigger ignores role metadata. The first admin can only be created with `bootstrap_first_admin()` from the SQL editor. No email allow-list in code |
| Premium content | code, prompts or files fetched without paying | Generators and full prompts stay server-side. They're released by server actions/routes after `getAccess()`. Gated DB tables (`component_sources`, `prompt_contents`) are readable only when entitled. Files sit in a private bucket and are served as 60-second signed URLs after an entitlement check |
| Payments | forged success, amount tampering, replayed webhooks | Prices come from the DB. Orders are created server-side. Capture is verified against amount, currency and reference. The client redirect is never proof. PayPal webhooks are verified with PayPal's verify-webhook-signature API. Razorpay checkout responses are verified with HMAC-SHA256 of `payment_id|subscription_id` (key secret) and Razorpay webhooks with HMAC-SHA256 of the raw body (webhook secret), both compared in constant time, and the subscription is then re-read from Razorpay; the user id is bound server-side in the subscription's notes. Events are deduplicated by a unique `(provider, event id)` key. Fulfilment is idempotent (guarded status transition, upserts on unique keys) |
| Payment data | card / UPI data exposure | Card, UPI and bank details never touch DesignLike. PayPal and Razorpay Checkout host payment entry; webhook payloads are stored sanitised (ids, status, amount only) |
| Secrets | leaks to the browser or logs | Service-role, PayPal, Razorpay (key secret, webhook secret) and email keys are read only in `server-only` modules (`env.server.ts`, `supabase/admin.ts`, `paypal/client.ts`, `razorpay/client.ts`). Only the Razorpay key id reaches the browser, returned by the checkout server action. The admin Payment plans panel shows env vars as set / not set, never their values. Logs record ids and error codes, never tokens or payloads with personal data. `.env*` is gitignored except `.env.example` |
| Creator uploads | malware, SVG script injection, oversize files | Bucket MIME allow-lists and size limits. SVG isn't allowed in public buckets. Uploads are confined to the owner's folder by storage policy. Every submission is moderated before publication |
| Data integrity | cross-user reads and writes | RLS on every table (the migration fails if any public table lacks it). Revoked default privileges as a second layer. Append-only audit log |

## Free resources and accounts

Free pieces need a DesignLike account so the owner knows how many people use the library.

- **One switch**: `freeAccessRequiresSignIn()` in `src/lib/env.ts`. It is true exactly when `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are set. Without them there is no way to sign in, so free pieces stay open and sign-in pages show their "needs configuration" state. Nobody is locked out silently and no login is faked.
- **Rule** (`resolveAccess()`, unit-tested): with the gate on, a free piece is released only to a signed-in, email-verified (`email_confirmed_at`), active user. Otherwise the reason is `sign_in_required` or `verify_email`. Premium rules don't change.
- **What stays public**: titles, descriptions, live previews, screenshots, the props table and dependency list (SEO and browsing).
- **What is withheld server-side**: playground source (`initialCode` is null and `generateCodeAction` returns `locked`), the usage snippet, font `@font-face` CSS, prompt text (no teaser for free pieces), motion-lab code (`motionCodeAction`) and every file from `/api/resources/[slug]/download`. These are not hidden with CSS: they are never serialised for a visitor who isn't entitled.
- **Database**: `has_entitlement()` applies the same rule to DB-stored free sources (`is_verified_active_user()`), migration `20261224000013`.
- **Limits of the gate** (honest list): live previews ship their component code to the browser by necessity. Quire icon artwork ships to the browser to render, so `/icons` gates the copy and download controls, not the drawings. DesignLike font files sit in `public/` (the type tester needs them), so the ZIP link is gated but the static URL itself is not secret. Browser tools and the prompt builder work on the visitor's own input and stay open.
- **Redirects after sign-in**: `next` goes through `safeRedirectPath`, which accepts same-origin relative paths only and rejects `//`, backslashes and control characters.
- **Usage log**: copies and downloads by entitled users are inserted into `resource_access` with the service role. Users can read only their own rows; admins can read all. The admin overview reads aggregate counts via `admin_user_stats()` (service role only, after `requireRole("admin")`), never personal data.
- **Sign-in (no passwords in the UI)**: one page, `/sign-in`. Email codes use `signInWithOtp` (code plus link, `shouldCreateUser: true`) and `verifyOtp`; social accounts use Supabase OAuth with PKCE (`/auth/oauth` starts it for providers listed in `NEXT_PUBLIC_AUTH_PROVIDERS` and enabled in Supabase; `/auth/callback` exchanges the code). We never handle passwords or provider tokens. Supabase's email throttle is reported as such and our own per-IP limits apply to sending, verifying and starting OAuth. Old password accounts can still reset a password at `/forgot-password`, but an email code signs in every account.

## Web protections

- **Headers** (`next.config.ts`): CSP (self + PayPal + Razorpay Checkout origins + Supabase; `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, a restrictive `Permissions-Policy`, HSTS, `poweredByHeader: false`, and `X-Robots-Tag: noindex` on private areas.
- **CSRF**: server actions are protected by Next's origin checks. JSON routes that change state (`/api/checkout/*`) also check `isSameOrigin`. The webhook is authenticated by its signature, not cookies.
- **Open redirects**: `safeRedirectPath` accepts only same-site relative paths (rejects `//`, `/\`, any backslash and control characters).
- **XSS**: React escaping. The only `dangerouslySetInnerHTML` is server-generated Shiki output from our own code and JSON-LD built with `JSON.stringify`. Email templates escape all interpolated values. Notification links must be relative paths (DB check).
- **Rate limiting**: in-memory fixed window per instance (`lib/security/rate-limit.ts`) on auth, reviews, reports, tickets, downloads and checkout. For multi-instance production, back it with Redis or Postgres.
- **Validation**: zod on every server action and route input. Playground values are sanitised against each component's control definitions before code generation.

## Authorization layers

1. `src/proxy.ts`: optimistic redirect only.
2. `requireUser` / `requireRole` in every protected page; `authorize()` in every server action.
3. RLS in Postgres.
4. Service-role client only after (2), for fulfilment, webhooks, downloads and admin operations.

## Known limitations / before launch

- The rate limiter isn't shared across instances.
- Live-preview implementations ship to the browser by necessity (they render on the page). The code generators and downloadable sources don't.
- Legal documents are drafts.
- Temporary upload cleanup needs a scheduled job (documented in DATABASE_SCHEMA.md).
- Run `supabase/tests/rls_checks.sql` against the real project after applying the migrations. Locally the checks were run on PGlite with Supabase stubs, not a real Supabase stack.
