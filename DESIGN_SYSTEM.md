# DesignLike design system: "Open Gallery"

Binding art direction lives in `docs/ART_DIRECTION.md`; this file documents how the shell implements it.

## Direction

DesignLike is a gallery of live work. The interface is a white room: ink type, hairlines instead of boxes, and no decorative colour. The previews are the only colour on the page.

- **Gallery first.** The home page opens with one large headline beside a wall of flagship pieces running live; listings go straight to a full-bleed grid.
- **No boxes.** Cards are the preview itself (16:10, 8px radius) with one caption row underneath.
- **Lowercase interface voice.** Nav links, buttons, filters, sort and section headings are lowercase on purpose. Page H1s stay in sentence case. The two home CTAs keep their exact wording ("Explore the Library", "Explore Interactive Components").
- **Pills for every control.** Buttons, search, filters, sort and chips are fully rounded.
- **Motion answers people.** One orchestrated entrance on the home page only (headline lines rise out of masks, then the wall settles). Everything else reacts to hover, focus or clicks.

## Tokens

All tokens live in `src/app/globals.css` (`:root`) and are exposed as Tailwind theme utilities via `@theme inline`. Utility names are unchanged from earlier directions, so dashboards, admin and creator pages follow automatically.

### Colour

| Token | Value | Use | Contrast |
|---|---|---|---|
| `--mat` | #ffffff | Page | — |
| `--mat-deep` | #f7f7f8 | Recessed bands | — |
| `--sheet` / `--sheet-2` | #ffffff / #f4f4f6 | Panels, inputs / pill fills, quiet panels, hover | — |
| `--ink` | #16161a | Primary text and the primary action pill (white text) | 17.9:1 on white |
| `--ink-2` | #3b3b43 | Body copy | 10.9:1 |
| `--graphite` | #6e6e78 | Secondary text | 5.0:1 on white, 4.6:1 on sheet-2 |
| `--rule` / `--rule-soft` | #ececef / #f2f2f4 | Hairlines | — |
| `--cobalt` (accent) | #3d4bff | Focus rings, links in body copy, selected filter chips only. Never a fill for actions. | 5.6:1 both ways |
| `--metal-1` → `--metal-2` | #c9a86a → #f1ddb0 | Warm metallic text of the PRO chip (on `--chip-pro` #16161a) | 8:1+ |
| `--magenta` (legacy name) | #7a5a1f | Warm-metal text on light for older premium markup | 6.4:1 |
| `--stage` / `--stage-2` | #0d0e14 / #17181f | Dark surfaces where code runs | — |
| status | success #0b7a52, warning #9a5b00, danger #b3261e (+ `-wash`) | Always paired with text or an icon | ≥ 4.5:1 |

### Typography

- **One family: Geist** (`next/font/google`, variable `--font-geist`) for all display and interface text. **Geist Mono** (`--font-geist-mono`) for code and prompt text only, never labels.
- **Display:** weight 600, tracking −0.035em to −0.05em at large sizes, line height 0.93–1.05. Home H1 clamps 52–108px; page H1s 44–84px; section heads 30–44px.
- **Body:** 15–16px, weight 400, line height 1.55. Captions 13px weight 500 (card titles 15px weight 500).
- **Figures:** prices, counts and chips use tabular numerals (`.tabular`, `.chip-tier`, `output`, `time`).

### Layout

- The header, listings, home gallery and resource pages run **full width**. Text sits on `--gutter` (`clamp(16px, 2.4vw, 32px)`); gallery grids sit on a 12px edge with 12px column gaps and 32px row gaps.
- Grid: 4 columns from 1280px, 3 from 1024px, 2 from 640px, 1 below.
- Section rhythm on the home page: 96px (mobile) / 144px (desktop) between sections.
- `.container-dl` (max 1440px) remains for long-form and dashboard pages.

### Shape and depth

| Token | Value | Use |
|---|---|---|
| `rounded-card` | 8px | Gallery previews |
| `rounded-slide` | 6px | Specimen mounts |
| `rounded-control` | 10px | Text inputs and textareas |
| `rounded-full` | pill | Buttons, search, filters, sort, chips |
| `rounded-panel` | 16px | Panels, menus, dialogs (feature panels use 20px) |
| `shadow-lift-1/2` | soft, neutral | Menus and dialogs. Cards have no drop shadow; hero wall tiles and the stage carry a long soft contact shadow. |

## Components

- **Header** (`site-header.tsx`): full-width, 64px, white, sticky; the hairline appears only after scrolling. Left: ink mark + lowercase "designlike" wordmark, then library, components ▾, resources ▾ (backgrounds, animations, fonts, icons, prompts), templates ▾ and tools. Right: pricing, sign in (text) and "create account" (ink pill) for guests, or the account pill. Mobile: "Open menu" opens the "Site menu" dialog with the same destinations.
- **Tier chips** (`TierChip` in `badge.tsx`, `.chip-tier`): PRO is a dark chip with warm metallic text ("PRO $12"); FREE is a light grey chip with ink text. Status is carried by the text, not colour.
- **Resource card** (`resource-card.tsx`): `.tile-frame` + `.tile-media`; on hover only the picture scales (1.03, expo ease) and a soft light passes across it. Caption row: title (15px/500, truncates), kind in graphite 13px, tier chip right, on one line.
- **Live previews** (`src/library/live-preview.tsx`): a designed poster frame (`poster-frame.tsx`, spec from `poster-palette.ts`: the entry's own colour controls, tone and group → scene, hues and object form) shows until the live piece has mounted and painted, then fades out. Cards mount only near the viewport and unmount when they leave, which also stops their animation off-screen. Never an empty black slab.
- **Home hero** (`features/home/hero.tsx`): headline, sub, two CTAs, real counts, and a staggered two-column wall of four flagship live pieces (a swipe strip on small screens), each captioned with name and tier chip.
- **Resource page**: breadcrumb, large title with actions (copy prompt or get code when entitled, save, buy/download ink pill), the stage set on a `.studio-sweep` backdrop with a one-line interaction hint bottom-left, settings panel, then content and a sticky licence panel. The params-dependent view streams inside `<Suspense>`. Entitlement and locking logic is unchanged.
- **Full screen** uses the Fullscreen API on the stage frame, with a fixed overlay fallback that closes on Esc.

## States

- **Focus:** 2px white gap plus a 2px cobalt ring (`--focus`); on stage surfaces the ring is #9aa3ff.
- **Hover:** picture-only lift on tiles; grey pills darken from `sheet-2` to `rule`; outlined pills darken their border to ink; the ink pill lifts its shadow.
- **Disabled:** 50% opacity, pointer events off.
- **Loading:** poster frames for previews, `.skeleton` blocks shaped like the content elsewhere; `aria-busy` on the region.
- **Empty / error / setup:** `EmptyState`, `Notice`, `SetupRequired`, `useToast()`. Never `alert()`, never faked features.

## Motion and accessibility

- Every CSS animation is shortened under `prefers-reduced-motion` (the home entrance then shows its final frame); canvas previews handle reduced motion and off-screen pausing themselves.
- Everything clickable is a `<button>` or `<a>` with a visible focus ring.

## Logo

An ink frame lifted off an outlined one, with two lines of "content". The wordmark is set lowercase, "designlike", in Geist 600 at −0.045em. In running text the name is always spelled **DesignLike**.
