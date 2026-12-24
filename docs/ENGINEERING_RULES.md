# DesignLike engineering rules

Read this before changing code. It's short on purpose.

## Framework (Next.js 16.5, React 19.3, Tailwind 4.3)

- **This is not the Next.js in most training data.** Version-matched docs are in `node_modules/next/dist/docs/`. Check them before using an API you're unsure about.
- `cacheComponents: true` and `partialPrefetching: true` are on.
  - Any component that reads `cookies()`, `headers()`, `searchParams`, awaits `params` without `generateStaticParams`, or makes an uncached network/DB call **must render inside `<Suspense>`** (or the route must use `"use cache"` for cacheable data). Otherwise the build fails with a blocking-route error.
  - Route segment configs `export const dynamic`, `revalidate`, `runtime` are **not allowed**.
  - `Date.now()`, `Math.random()`, `new Date()` in server components must come after an awaited request API or `await connection()` (from `next/server`), or live in client components.
- `middleware.ts` is now `src/proxy.ts` (Node runtime). It's an optimistic redirect only, never the auth boundary.
- `params`, `searchParams`, `cookies()`, `headers()` are async. Use the global `PageProps<'/route/[slug]'>` / `LayoutProps` / `RouteContext` helpers (run `npx next typegen` after adding routes).
- `revalidateTag(tag, 'max')` takes two arguments.

## Design system

- Tokens are in `src/app/globals.css`. Use Tailwind theme utilities that map to them: `bg-mat`, `bg-sheet`, `bg-sheet-2`, `text-ink`, `text-ink-2`, `text-graphite`, `border-rule`, `border-rule-soft`, `bg-cobalt`, `text-cobalt`, `bg-cobalt-wash`, `text-magenta`, `bg-magenta-wash` (legacy names, now warm metal), `TierChip` / `.chip-tier` for PRO/FREE tags, `bg-stage`, `bg-stage-2`, `border-stage-rule`, `text-stage-text`, `text-stage-muted`, `text-success|warning|danger` (+ `-wash`), `rounded-card` (8px gallery tiles), `rounded-slide` (6px specimen mounts), `rounded-control` (10px inputs), `rounded-panel` (16px panels/dialogs), `shadow-lift-0|1|2`, `font-display` and `font-sans` (both Geist), `font-mono` (Geist Mono — **code only**, never for labels/metadata).
- Type sizes: `text-[length:var(--text-h1)]` etc., or Tailwind sizes for UI text.
- Utility classes: `.mat-grid` (measurement-grid surface), `.specimen` (crop marks at corners — use on resource preview mounts), `.stage` (dark preview surface), `.container-dl`, `.prose-dl`, `.skeleton`.
- **Avoid**: hardcoded hex colours outside tokens (exception: inside component previews/tools, which render user-configurable artwork), ALL-CAPS tracked eyebrow labels, `→` appended to button text, middle-dot meta strings, mono labels, identical cards everywhere, fade-up on every section.
- Copy: sentence case, active verbs, say what the button does ("Copy prompt", "Download source"). Errors say what happened and how to fix it. No `alert()`.
- Shared UI: `@/components/ui/button` (`Button`, `LinkButton`, `buttonClass`), `badge` (`Badge`, `TierBadge`), `toast` (`useToast()`), `copy-button` (`CopyButton`, `copyText`), `field` (`Field`, `Input`, `Textarea`, `Select`), `notice` (`Notice`, `SetupRequired`, `EmptyState`), `code-block` (server-only `CodeBlock` with Shiki).

## Motion & accessibility

- Every animation respects `prefers-reduced-motion` (global CSS shortens CSS animations; JS/canvas animations must check `window.matchMedia('(prefers-reduced-motion: reduce)')` and render a still frame or a gentle version).
- Pause rAF loops when off-screen (IntersectionObserver) and on `document.hidden`.
- Keyboard: everything clickable is a `<button>` or `<a>`, visible focus (global `:focus-visible`), labels on all inputs, `aria-live` for async results.
- Never convey status by colour alone.

## Security

- Never trust client roles. Use `getSessionUser()` / `requireRole()` / `authorize()` from `@/lib/auth/session`.
- `@/lib/supabase/admin` (service role) only after explicit server-side authorization.
- Secrets via `@/lib/env.server` (guarded by `server-only`). Never prefix secrets with `NEXT_PUBLIC_`.
- Validate every server action / route input with `zod`.

## Honesty rules

- No fake data shown as real: if Supabase/PayPal/email isn't configured, render `SetupRequired` or a clear disabled state.
- No dead buttons. If a control exists, it works.
- Don't claim a Figma file exists unless one is actually stored.

## Checks

- `npx tsc --noEmit`, `npx eslint <paths>`, `npx vitest run`.
- Only one process should run `next build` / `next dev` at a time in this folder.
