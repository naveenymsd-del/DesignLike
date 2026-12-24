# Project plan

| Phase | Scope | Status |
|---|---|---|
| 0 | Repository, branch `feature/designlike-foundation`, Next.js 16 scaffold, tooling | Done |
| 1 | Product and architecture docs | Done |
| 2 | Design system "Light Table": tokens, type, components, logo | Done |
| 3 | Supabase schema, RLS, storage, seed generator, DB checks | Done (needs a real project to apply) |
| 4 | Public site: home, library listings, search and filters, resource pages, pricing, legal, help, blog, FAQ, about, contact | Done |
| 5 | Live component library with playgrounds and code generation | See IMPLEMENTATION_STATUS.md |
| 6 | Concepts, sections, prompts, prompt builder, inspiration, posters | Done |
| 7 | 15 browser tools | Done |
| 8 | Auth, entitlements, saving, collections, reviews, reports, support, downloads | Done |
| 9 | PayPal checkout, webhooks, refunds, commission, email | Done (needs sandbox credentials to exercise) |
| 10 | Customer dashboard, creator studio and application, admin dashboard | See IMPLEMENTATION_STATUS.md |
| 11 | SEO, accessibility, performance, security headers | Done; manual audits listed in TESTING_PLAN.md |
| 12 | Tests, documentation, final verification | See IMPLEMENTATION_STATUS.md |

## Working principles

- The in-repo catalogue is the source of truth for studio content. The database mirrors it through `seed.sql` and adds creator content and admin overrides.
- Every integration degrades to an explicit setup state. Nothing pretends to work.
- Money and access decisions happen only on the server, verified with the provider.
- Ship in reviewable phases; keep IMPLEMENTATION_STATUS.md current.

## Decisions waiting on the owner

- Final commission and payout terms, plus the minimum payout threshold.
- Legal review of terms, privacy, licences, refunds, creator guidelines and copyright policy.
- Production domain and support email address.
- Email provider (optional).
- Whether to add an India-domestic payment provider later.
