# Testing plan

## Layers

| Layer | Tool | Where | Runs without credentials |
|---|---|---|---|
| Types | `tsc` (strict) after `next typegen` | whole repo | yes |
| Lint | ESLint (next core-web-vitals + TS) | whole repo | yes |
| Unit | Vitest + jsdom + Testing Library | `tests/unit` | yes |
| Database | SQL assertions (pgTAP style) | `supabase/tests/rls_checks.sql` | needs Postgres + Supabase stack |
| End-to-end | Playwright (desktop Chrome + Pixel 7) | `tests/e2e` | yes (setup states asserted) |
| Payments | Manual sandbox checklist | PAYMENT_FLOW.md | needs PayPal sandbox |

## Unit coverage

- **money**: minor-unit formatting and parsing, allocation of fees and discounts across items, commission split (including when the fee exceeds the platform share), coupons never discounting to zero.
- **catalog filters**: query parsing round trip, tier/type filters, search ranking across fields, pagination, premium ⇔ price invariant, safe redirect paths, playground value sanitising.
- **library**: every entry has a preview, defaults inside control ranges, generators produce code containing the current values, and premium entries have prices.
- **tools**: pure tool logic (contrast ratios, colour conversions, type scales, gradients, shadows, etc.).
- **prompts / prompt builder**: structure, required sections, deterministic composition.
- **content**: unique slugs, categories resolve, posters exist for every resource that needs one, external inspiration is marked external with a URL.
- **seed**: the generated SQL escapes correctly, is idempotent (`on conflict`), and covers every catalogue record.

## Database checks (`supabase/tests/rls_checks.sql`)

40 assertions covering: RLS on every table, anonymous visitors only see published resources and public file rows, gated prompt/code tables need entitlement, users can't read others' orders/purchases, users can't change their own role/status, sign-up ignores role metadata, creators can't publish or feature, reviews start pending and need a purchase for premium, payout requests only through `request_payout()`, audit logs are append-only, and storage folder ownership.

They passed on PGlite (Postgres 19 WASM) with Supabase stubs. **Run them again on a real Supabase stack** (`supabase start`, then `supabase test db`) before launch.

## End-to-end

`tests/e2e/public.spec.ts`: home hero and CTAs, URL-synced search, resource detail, tools, 404, sitemap/robots, protected routes (redirect to sign-in when Supabase is configured, setup notice otherwise), security headers.
`tests/e2e/mobile.spec.ts`: mobile menu dialog (open, Escape, link closes it) and no horizontal overflow on key pages.

Run with `npm run build && npm run test:e2e`.

## Manual checks before launch

1. **Accounts**: sign up, confirm email, onboarding, sign in/out, reset password, suspended-account path.
2. **Roles**: bootstrap the first admin; confirm a customer can't reach /admin or /creator; approve a creator application; promote/demote from the admin dashboard; confirm an admin can't change their own role.
3. **Payments (sandbox)**: the full checklist in PAYMENT_FLOW.md, including a duplicate webhook delivery, a declined card, a refund from the admin dashboard, and a re-purchase after refund.
4. **Creator flow**: apply → approve → submit with uploads → moderation (request changes → resubmit → approve) → sale → earnings → payout request → admin marks it paid.
5. **Accessibility**: keyboard-only pass on home, explore, a resource page with playground, checkout, the dashboards; screen reader spot check (NVDA/VoiceOver); 200% zoom; `prefers-reduced-motion` stops every animation; axe DevTools on the key pages.
6. **Responsive**: 320, 375, 768, 1024, 1440 and 1920 widths.
7. **Performance**: Lighthouse on home, explore and a resource page (mobile profile); check that previews only animate on screen.
