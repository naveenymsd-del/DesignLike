# DesignLike

**Design beyond the expected.** DesignLike is a library of original design resources: live animated components with playgrounds, website concepts, sections, backgrounds, AI prompts and a prompt builder, an inspiration library, 15 browser design tools, and a moderated creator marketplace with PayPal checkout.

Built with Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4, Supabase (Auth, Postgres with RLS, Storage) and PayPal Orders v2.

## Quick start

```bash
npm install
cp .env.example .env.local     # values can stay empty for a first look
npm run dev                    # http://localhost:3000
```

With no environment values the public site works fully from the in-repo catalogue: browsing, search, previews, playgrounds for free components, free prompts, the prompt builder, tools and inspiration. Account, checkout and dashboard features show a clear "needs configuration" state until you connect the services below.

**Free pieces and accounts.** As soon as Supabase is connected, free code, prompts and files need a signed-in account with a confirmed email (previews, titles and descriptions stay public). Without Supabase they stay open, because nobody could sign in. The switch is `freeAccessRequiresSignIn()` in `src/lib/env.ts`; see SECURITY.md, "Free resources and accounts".

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server (Turbopack) |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | Generates route types (`next typegen`) and runs `tsc` |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright) against a production build. Run `npm run build` first and `npx playwright install chromium` once |
| `npm run check` | typecheck + lint + unit tests |
| `npm run seed:generate` | Writes `supabase/seed.sql` from the in-repo catalogue |

> Windows note: if Vitest fails with `Cannot read properties of undefined (reading 'config')`, run it from a path whose drive letter matches the real casing (e.g. `D:\DesignLike`, not `d:\…`).

## Connecting Supabase

1. Create a project at supabase.com. In **Project settings → API**, copy the Project URL, the publishable (anon) key and the service-role key into `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`: server only. Never prefix it with `NEXT_PUBLIC_`, and never paste it anywhere public.
2. Apply the schema. Either use the CLI (`supabase link --project-ref <ref>`, then `supabase db push`), or run each file in `supabase/migrations/` in order in the SQL editor.
3. Load the catalogue: run `supabase/seed.sql` (it's idempotent; regenerate it with `npm run seed:generate` after changing content).
4. In **Authentication → URL configuration**, set the Site URL to your `NEXT_PUBLIC_SITE_URL` and add `<site>/**` (and `http://localhost:3000/**`) as redirect URLs. Set the email templates as in the owner checklist below.
5. **First administrator.** Sign up normally with the admin's email address and confirm it. Then, in the SQL editor (which runs as a privileged role and can't be reached from the app), run:
   ```sql
   select public.bootstrap_first_admin('<admin email>');
   ```
   This only works while no admin exists. Admins can't be created from the app, and users can't promote themselves: the database rejects role changes from anyone but an active admin or the server.
6. Optional: run `supabase/tests/rls_checks.sql` (`supabase test db`) to check the policies.

## Owner checklist: turn on email sign-in for free pieces

Do these once. The gate switches itself on when step 5 is deployed.

1. **Create the Supabase project** at supabase.com (pick the region closest to your users).
2. **Run the migrations**, all files in `supabase/migrations/` in order, including `20261224000013_free_access_and_user_stats.sql` (CLI: `supabase link --project-ref <ref>` then `supabase db push`, or paste each file into the SQL editor). Then run `supabase/seed.sql`.
3. **Authentication → URL configuration**:
   - Site URL: `https://designlike.vercel.app`
   - Redirect URLs: `https://designlike.vercel.app/**` and `http://localhost:3000/**`
4. **Authentication → Sign In / Providers → Email**: keep Email enabled and **Confirm email** on (free pieces need a confirmed address). Sign-in and sign-up are one page (`/sign-in`): people type their email, get a code, type it, and the first code creates the account. No passwords.
   **The code in the email.** Supabase's built-in mailer sends its default templates, which contain only a sign-in *link* (the link works too: it signs people in on the device where they open it, and `/sign-in` says so). To put the 6-digit code in the email:
   - set up custom SMTP first (**Authentication → Emails → SMTP settings**, e.g. Resend). The built-in mailer only sends a few emails per hour and doesn't let you edit templates for production, so this is needed before launch anyway;
   - then in **Authentication → Emails → Templates**, edit **Magic Link** and **Confirm signup** (a first-time email gets "Confirm signup"). Add the code, e.g. `<p>Your DesignLike code: <strong>{{ .Token }}</strong></p>`, and point the link at our confirm route so it brings people back to the page they came from: `<a href="{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=magiclink">Sign in</a>` (use `type=signup` in Confirm signup). `{{ .RedirectTo }}` is the app's `/auth/confirm?next=...` URL, so append with `&`;
   - Reset password (for old password accounts only): `{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=recovery`.
   **Google, Apple, Facebook (optional).** Each button appears on `/sign-in` only when the provider is listed in `NEXT_PUBLIC_AUTH_PROVIDERS` (step 5) *and* switched on in Supabase. In Supabase, open **Authentication → Sign In / Providers**, pick the provider, paste its keys and save. Every provider's redirect (callback) URL is `https://hktqmtcbeehfoemskemm.supabase.co/auth/v1/callback`.
   - **Google** (free): Google Cloud Console → APIs & Services → OAuth consent screen (app name DesignLike, support email, authorised domain `vercel.app` or your own domain; publish the app). Then Credentials → Create credentials → OAuth client ID → Web application. Authorised JavaScript origin `https://designlike.vercel.app`; authorised redirect URI `https://hktqmtcbeehfoemskemm.supabase.co/auth/v1/callback`. Paste the Client ID and Client secret into Supabase → Google.
   - **Apple** (needs a paid Apple Developer account, 99 USD a year): developer.apple.com → Certificates, Identifiers & Profiles. Create an App ID with "Sign in with Apple", then a Services ID (this is the client ID) with Sign in with Apple configured: domain `hktqmtcbeehfoemskemm.supabase.co`, return URL `https://hktqmtcbeehfoemskemm.supabase.co/auth/v1/callback`. Create a Key with Sign in with Apple and download the .p8 file. In Supabase → Apple, enter the Services ID and generate the secret from the Team ID, Key ID and .p8 (Supabase's Apple page links its generator). Apple's secret expires every 6 months: put a reminder in your calendar.
   - **Facebook** (free, needs a Meta developer account): developers.facebook.com → My Apps → Create app → "Authenticate and request data from users with Facebook Login". In Facebook Login → Settings add the valid OAuth redirect URI `https://hktqmtcbeehfoemskemm.supabase.co/auth/v1/callback`; make sure the `email` permission is on. Copy the App ID and App secret (App settings → Basic) into Supabase → Facebook. Add a privacy policy URL (`https://designlike.vercel.app/legal/privacy`) and switch the app to Live, or only you can sign in.
   - **GitHub** (free, optional): github.com → Settings → Developer settings → OAuth Apps → New. Homepage `https://designlike.vercel.app`, callback `https://hktqmtcbeehfoemskemm.supabase.co/auth/v1/callback`. Paste the Client ID and a new Client secret into Supabase → GitHub.
   People who sign in with these accounts are verified automatically and land back where they started. If they also used an email code with the same address, Supabase links both to one account.
5. **Vercel → Project → Settings → Environment Variables** (Production and Preview), then redeploy:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (these two turn the gate on)
   - `NEXT_PUBLIC_AUTH_PROVIDERS`, e.g. `google,apple,facebook`: which social buttons `/sign-in` may show (empty = email code only). Redeploy after changing it.
   - `SUPABASE_SERVICE_ROLE_KEY` (server only; needed for the usage log and the admin user counts)
   - `NEXT_PUBLIC_SITE_URL=https://designlike.vercel.app`
6. **Make yourself admin**: sign in at `/sign-in` with your email code (that creates and confirms the account), then in the SQL editor run `select public.bootstrap_first_admin('<your email>');`.
7. **Check it**: open a free resource in a private window. You should see "Sign in to get the code. It's free." instead of the code. Choose "Sign in or create an account", enter your email and the code (or use Google), and the page brings you back with the code. Your user counts are at `/admin`.

## Connecting PayPal (sandbox first)

1. At developer.paypal.com, create a **Sandbox** REST app and copy its client ID and secret into `PAYPAL_CLIENT_ID` / `PAYPAL_CLIENT_SECRET`. Keep `PAYPAL_API_BASE_URL=https://api-m.sandbox.paypal.com`.
2. Add a webhook pointing to `https://<your-site>/api/paypal/webhook`, with the events `PAYMENT.CAPTURE.COMPLETED`, `PAYMENT.CAPTURE.DENIED`, `PAYMENT.CAPTURE.DECLINED`, `PAYMENT.CAPTURE.REFUNDED` and `PAYMENT.CAPTURE.REVERSED`. Copy its ID into `PAYPAL_WEBHOOK_ID`. Webhooks need a public URL: use a deployed preview or a tunnel.
3. Test with sandbox buyer accounts. See PAYMENT_FLOW.md for the full test checklist.
4. Go live only after the sandbox checklist passes **and** the legal pages are reviewed. Then swap in Live credentials, set `PAYPAL_API_BASE_URL=https://api-m.paypal.com` and create a live webhook.

Checkout is USD through PayPal's international flow. Indian buyers can pay with internationally enabled cards or PayPal balances. Domestic INR checkout isn't offered (see PAYMENT_FLOW.md).

## Email (optional)

Set `EMAIL_PROVIDER_API_KEY` and `EMAIL_FROM_ADDRESS` (Resend-compatible API, or override `EMAIL_PROVIDER_API_URL`). Without them no transactional email is sent and the app never claims otherwise. Supabase still sends its own auth emails.

## Deploying to Vercel

1. Import the repository, framework preset Next.js.
2. Add the same environment variables for Production and Preview (sandbox credentials for Preview).
3. Set `NEXT_PUBLIC_SITE_URL` to the production URL, and update the Supabase redirect URLs and the PayPal webhook URL to match.

## Documentation

- PRODUCT_REQUIREMENTS.md: what we're building and why
- PROJECT_PLAN.md: phases and scope
- TECHNICAL_ARCHITECTURE.md: structure, rendering, boundaries
- DATABASE_SCHEMA.md: tables, RLS, storage, functions
- SECURITY.md: threat model and controls
- PAYMENT_FLOW.md: checkout, webhooks, refunds, commission
- DESIGN_SYSTEM.md: the "Light Table" visual system
- TESTING_PLAN.md: what's tested and how
- IMPLEMENTATION_STATUS.md: what's done, what's pending, what needs your input
- docs/ENGINEERING_RULES.md: rules for anyone changing the code

## Content and licensing

Every resource, preview, prompt and inspiration study in this repository is original DesignLike work. External inspiration entries are labelled as external and link out without copying. Legal pages under `/legal` are drafts and need review by a lawyer before launch.
