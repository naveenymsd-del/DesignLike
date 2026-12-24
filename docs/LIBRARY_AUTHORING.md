# Authoring a DesignLike library piece

> **Binding art bar:** read `docs/ART_DIRECTION.md` first. It overrides any looser guidance below. Pieces that break its banned list are not done.


This guide covers building a DesignLike library piece. Each one must be **ours**: an idea built around a real-world object, material or craft (letterpress, darkroom, departure board, tape measure). People should not be able to get the same thing free elsewhere. If the piece could be described as "a gradient button with a glow" or "a card that tilts", it isn't distinctive enough. Push it until it has a signature moment people remember and want to show someone.

## Where things live

- Each set has its own folder: `src/library/sets/<set>/`, with `entries/<key>.ts` (server-safe metadata + code generator) and `previews/<key>.tsx` (`"use client"`, default export `function Preview({ values, mode }: PreviewProps)`).
- Register both in `src/library/sets/<set>/index.ts`:
  - append `import { entry as x } from "./entries/<key>"` to `entries`;
  - add `"<key>": () => import("./previews/<key>")` to `loaders`.
- Read `src/types/catalog.ts` (`LibraryEntry`, `ControlDef`, `LibraryGroup`), `src/library/previews/_runtime.ts` (values, reduced motion, loop, canvas fit, pointer), `src/library/previews/_gl.ts` (WebGL runtime), `src/library/entries/_shared.ts` (escaping helpers), and one existing pair, e.g. `src/library/entries/glass-orb.ts` + `src/library/previews/glass-orb.tsx`.
- Keys must be unique across the whole library. Prefix none; just pick distinctive names.

## The bar

1. **Card mode** is a ~400×250 thumbnail in a gallery grid with no pointer. The piece must fill the frame, read instantly, and demo itself: auto-play the hover/press/interaction in a calm loop. No tiny element floating in an empty box.
2. **Stage mode** is the full playground: real interaction with pointer, keyboard and touch, plus every control live.
3. **Realism and craft:**
   - light, depth, material, shadow, texture and physically plausible motion (springs, inertia, easing curves that feel like objects);
   - curated palettes per piece (not the same violet-on-navy everywhere);
   - real typography choices (`var(--font-display)` Bricolage Grotesque, `var(--font-sans)` IBM Plex Sans, `var(--font-mono)` JetBrains Mono, or system serif stacks).
4. **Controls:** 5–8 meaningful ones (colours, intensity, speed, sizes, toggles, label text). Defaults must look stunning at first sight.
5. **The generated code is the product.** `generate(values)` returns:
   - `react`: a self-contained `"use client"` TSX component;
   - `html`: a standalone HTML/CSS/JS snippet;
   - optional `css`.

   Both must look and behave like the preview, embed the current control values, escape all text via `_shared.ts`, and use only declared dependencies. `generate` must be deterministic.
6. **Robustness:**
   - `prefers-reduced-motion` gives a beautiful still state;
   - pause off-screen and when the tab is hidden;
   - cap DPR (1.25 in cards, 2 on stage);
   - clean up listeners, RAF, observers and GL contexts;
   - no errors in the console;
   - degrade gracefully without WebGL;
   - keyboard focus visible on interactive parts;
   - interactive parts have accessible names.
7. **Honesty:** any sample data (dashboards, stats) is plainly sample content inside the design, never presented as DesignLike's own numbers.
8. **Tier and price:** premium pieces need a `price` (`{ amountMinor, currency: "USD" }`); free pieces have none. Signature pieces are mostly premium ($6–$39 depending on size; dashboards and full heroes cost more). Mark the 1–2 best per set `featured: true`.

## Self-review (mandatory)

The dev server runs at http://localhost:3000 (don't start or stop it). Playwright with Chromium is installed.

1. Write throwaway scripts in `C:\Users\NFC User\AppData\Local\Temp\claude\s\246244515519\scratchpad\` (never in the repo). They should screenshot `http://localhost:3000/resources/<key>` (stage) and the relevant listing page (cards), and collect console errors.
2. View the PNGs with the Read tool.
3. Iterate until every piece looks like something a designer would pay for.

The first compile of a new route can take ~20s, so wait for it.

## Checks

Run in Git Bash from `cd /D/DesignLike`; the uppercase `D` matters for vitest:

- `npx tsc --noEmit`
- `npx eslint src/library tests/unit`
- `npx vitest run tests/unit/library.test.ts`. It checks that every control changes both the react and html output, that the TSX is valid, that output is deterministic, and that text is escaped.

Do not run `next build`.
