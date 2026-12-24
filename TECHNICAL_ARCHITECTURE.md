# Technical architecture

## Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js 16.5 (App Router, Turbopack), React 19.3, TypeScript strict | `cacheComponents` + `partialPrefetching` on. Version-matched docs in `node_modules/next/dist/docs` |
| Styling | Tailwind CSS 4.3 + CSS-variable tokens | `src/app/globals.css`; see DESIGN_SYSTEM.md |
| Fonts | `next/font/google`: Bricolage Grotesque, IBM Plex Sans, JetBrains Mono | Self-hosted at build |
| Icons | lucide-react | |
| Animation | CSS + Canvas2D/SVG in components; `motion` 15 available but optional | No WebGL by default |
| Code highlighting | Shiki (server-side only) | No highlighter JS shipped |
| Validation | zod 4 | Every server action / route input |
| Auth / DB / Storage | Supabase (`@supabase/ssr` 0.12, `@supabase/supabase-js` 2.121) | RLS everywhere |
| Payments | PayPal Orders v2 + Webhooks via `fetch` | No SDK dependency server-side |
| Email | Resend-compatible HTTP API (optional) | Disabled unless configured |
| Tests | Vitest 5 + Testing Library, Playwright 1.66 | |
| Hosting | Vercel (Node runtime) | |

## Source layout

```
src/
  app/
    (public)/        marketing, library, resource detail, tools, prompts, inspiration, legal, checkout
    (auth)/          sign-in, sign-up, forgot/reset password, verify email
    dashboard/       customer area          creator/  creator studio          admin/  administration
    api/             checkout + paypal webhook, downloads, me/saved
    auth/confirm     email-link handler     sitemap.ts, robots.ts, not-found, error
  components/        ui/ (primitives), layout/, resource/, dashboard/
  content/           in-repo catalogue: categories, creators, resources-*, prompts/, prompt-builder/, inspiration, editorial, legal, licenses
  library/           live component library: entries/ (server-safe metadata + code generators), previews/ (client), registry
  posters/           original CSS/SVG preview compositions (server-safe)
  tools/             15 browser tools (client), _kit/ shared tool UI
  features/          catalog, checkout, playground, prompts, prompt-builder, collections, reviews, reports, support, auth, entitlements, home, newsletter, inspiration
  lib/               supabase/ (server, client, admin), auth/session, paypal/, payments/, email/, security/, env
  proxy.ts           session refresh + optimistic redirects (not an auth boundary)
supabase/            migrations, seed.sql, tests
scripts/             generate-seed.ts
tests/               unit/, e2e/
```

## Data model in one paragraph

DesignLike's own catalogue lives **in the repository** (`src/content`, `src/library`) because previews, code generators and prompts are code. `npm run seed:generate` writes it to `supabase/seed.sql`, so the database holds the same records. At runtime `getCatalog()` reads published resources from Supabase when configured. That way admin edits to price, publication and featuring take effect, and creator submissions appear. When Supabase isn't configured it falls back to the repository catalogue, so the public site always works. The read uses a cookie-less anon client inside `"use cache"` (`cacheLife("minutes")`, tag `catalog`), so it is safe to share across users; admin mutations call `revalidateTag("catalog", "max")`.

## Rendering

- Public pages are prerendered (static shell plus cached catalogue). Request-time parts (search params, the signed-in user, entitlements, reviews) stream inside `<Suspense>`.
- Resource pages use `generateStaticParams` for every catalogue slug. Unknown slugs (creator resources) render on demand.
- Live previews are client components loaded lazily per key (`React.lazy` at module scope). Cards mount them only near the viewport and unmount far away. Each animation loop pauses off-screen and when the tab is hidden.
- Tools are lazy-loaded per page.

## Security boundaries

1. **Proxy** (`src/proxy.ts`): refreshes the session cookie, and gives signed-out users an optimistic redirect away from private areas.
2. **Server verification**: every protected page, action and route calls `getSessionUser()` / `requireUser()` / `requireRole()` / `authorize()`. These verify the JWT with Supabase (`auth.getUser()`) and read the role from `profiles`, never from client input.
3. **RLS**: the database enforces ownership and visibility even if application code is wrong.
4. **Service role**: only in `lib/supabase/admin.ts`, used after (2) for payment fulfilment, webhooks, signed downloads and admin operations.
5. **Premium content**: generator functions and full prompt text are only sent to entitled users, through server actions and routes. Storage files use 60-second signed URLs from a private bucket.
6. **Free content and accounts**: while Supabase is configured, free code, prompts and files go the same way, to a signed-in, email-verified, active user only. The switch is `freeAccessRequiresSignIn()` in `src/lib/env.ts`; the decision is `resolveAccess()` in `src/features/subscriptions/logic.ts` (reasons `sign_in_required` / `verify_email`), read through `getAccess()`. Without Supabase the gate is off and free pieces stay open. Locked free pieces render `SignInGate` (`src/features/entitlements/sign-in-gate.tsx`). Copies and downloads are logged to `resource_access` (`src/features/entitlements/access-log.ts`) for the admin user counts.

See SECURITY.md and PAYMENT_FLOW.md.

## Extension points

- `PaymentProvider` interface: add an India-domestic gateway without touching fulfilment.
- `ResourceFile.source = "storage"`: creator uploads served from private storage. Swap the storage module for Cloudflare R2 by implementing signed-URL creation in one place (`api/resources/[slug]/download`).
- Rate limiter: `lib/security/rate-limit.ts` is in-memory. Replace its store with Redis or Postgres for multi-instance deployments.
- Email: `lib/email/send.ts`. Point `EMAIL_PROVIDER_API_URL` at another compatible API, or swap the fetch call.
