# Quire icons

Quire is DesignLike's own icon family. The app draws its interface with it, and it is published as a free resource at `/icons` (catalogue slug `quire-icons`). Every path was drawn for this set; nothing is traced or adapted from another icon library.

- 195 icons in two styles (outline, solid) across 13 categories.
- 27 animated icons with CSS micro-animations.
- Source: `src/components/icons/`.

## The grid

| Rule | Value |
| --- | --- |
| Canvas | 24 × 24, `viewBox="0 0 24 24"` |
| Padding | 2 px, so the live area is 2–22 (strokes included) |
| Stroke | 1.5, `stroke-linecap="round"`, `stroke-linejoin="round"` |
| Optical sizes | Circles r 9 (3–21). Squares 17 × 17 with r 3 (3.5–20.5). Landscape containers 18 × 14. Triangles overshoot by about 0.5 |
| Soft-corner rule | r 3 for primary containers, r 2 for secondary parts, r 1 for small details and sharp joins (`roundPoly` adds an arc tangent to both edges at every corner) |
| Clearance rule | Secondary elements (trash lid, tray under download, bell clapper, lightbulb base, copy's back sheet, grid tiles, laptop base, shadow) never touch the main shape. They float with a 1.5 clear gap between stroke edges, so 3 units centre to centre. This is the family's signature |
| Pips | Dots are zero-length round-capped strokes at 4/3 of the line weight (2 px at the default weight) |
| Arrowheads | Open 90° chevrons, 5.5 arms; chevrons alone use 6 |
| Colour | Always `currentColor`, so an icon takes the text colour around it |

## Two styles from one drawing

Each icon is a list of parts (`src/components/icons/defs.ts`). A part is one of:

- `line` (default): stroked in both styles.
- `body` (`B(...)`): a closed silhouette. Stroked in outline, filled in solid.
- `cut` (`X(...)`): a detail inside a body. Stroked in outline, knocked out in solid with an SVG luminance mask, so the solid icon stays one colour on any background.

Line-only glyphs (arrows, chevrons, close) render with a stroke 0.5 heavier in solid so they sit with filled neighbours. An icon can supply a hand-tuned `solid` list when the derived one is not right (see `mail-check`, `clipboard`).

`src/components/icons/core.ts` turns parts into one neutral SVG tree. The React components, the raw SVG files, the JSX snippet and the ZIP all render from that tree, so they cannot disagree.

## Usage

```tsx
import { IconSearch, IconTrash, AnimatedBell } from "@/components/icons";

<IconSearch className="size-4" />                       // decorative: aria-hidden
<IconTrash variant="solid" aria-label="Delete project" /> // meaningful: role="img"
<IconDownload size={20} strokeWidth={2} />
```

Props: `size` (default 24), `strokeWidth` (default 1.5), `variant` (`"outline"` | `"solid"`), `className`, `aria-label`, and any SVG attribute. Without `aria-label` the icon is `aria-hidden`; put the accessible name on the button around it instead. Size with Tailwind (`size-4`) or `size`; CSS wins over the attribute. At 16 px consider `strokeWidth={2}`.

Components are tree-shakeable named exports (`/*#__PURE__*/ createIcon(...)` per icon). Import the registry (`@/components/icons/registry`) only where you need every icon, such as the `/icons` browser.

`fill-*` utility classes still fill a closed silhouette (the review stars and the saved bookmark use this), exactly like before the migration.

## Animated icons

`AnimatedBell`, `AnimatedCheck`, `AnimatedCheckCircle`, `AnimatedTrash`, `AnimatedHeart`, `AnimatedRefresh`, `AnimatedReset`, `AnimatedDownload`, `AnimatedUpload`, `AnimatedMenu`, `AnimatedEye`, `AnimatedCopy`, `AnimatedSearch`, `AnimatedSettings`, `AnimatedStar`, `AnimatedBookmark`, `AnimatedSend`, `AnimatedLock`, `AnimatedSparkle`, `AnimatedArrowRight`, `AnimatedExternalLink`, `AnimatedZap`, `AnimatedSun`, `AnimatedMoon`, `AnimatedChevronDown`, `AnimatedPlus`, `AnimatedLoader`.

- **Hover icons** play once when the icon, or an ancestor `a`, `button`, `summary`, `label`, `[role="button"]` or `[data-icon-trigger]`, is hovered or keyboard-focused, or when an ancestor has `data-active="true"`. Nothing moves at rest.
- **State icons** (`menu`, `chevron-down`, `loader`) follow state: an ancestor with `aria-expanded="true"` or `data-active="true"` turns the menu into a close mark, flips the chevron, and spins the loader.
- Motion uses springs with overshoot and settle (`cubic-bezier(.34,1.56,.64,1)` and keyframes with follow-through), never linear tweens, except the loader's continuous spin.
- `prefers-reduced-motion: reduce` turns off every animation and transition; state icons still change, instantly.
- CSS is pure and scoped (`.dla-<name>`), hoisted once per icon with React 19 `<style href precedence>`. The exported animated SVG files embed the same stylesheet and animate on hover when inlined in HTML.

## Adding an icon

1. Draw it in `defs.ts` with the helpers (`circle`, `rect`, `roundPoly`, `spark`, `pip`) and the rules above. Mark bodies and cuts so solid works.
2. Run `npx tsx scripts/build-icons.ts` to regenerate `icons.ts` and `animated-icons.tsx`.
3. Check it on the contact sheet at 16, 24 and 48 px, in both styles, next to its neighbours.
4. `npx vitest run tests/unit/icons.test.ts` checks the viewBox, that outline never fills, unique names, coordinates on the canvas, the ZIP and the codemod mapping.

## Migration from lucide-react

`scripts/swap-icons.ts` rewrites lucide imports and usages in `src/` to Quire components (`--dry` reports without writing). It refuses to touch a file containing an icon it has no mapping for. It has been run: no file in `src/` imports `lucide-react` any more. The package can be removed from `package.json` once nothing else needs it.

Mapping for every icon the app used:

| lucide-react | Quire |
| --- | --- |
| `ArrowDown` | `IconArrowDown` |
| `ArrowLeft` | `IconArrowLeft` |
| `ArrowLeftRight` | `IconArrowsSwap` |
| `ArrowUp` | `IconArrowUp` |
| `Bookmark` | `IconBookmark` |
| `Check` | `IconCheck` |
| `ChevronDown` | `IconChevronDown` |
| `CircleAlert` | `IconAlertCircle` |
| `CircleCheck` | `IconCheckCircle` |
| `Clock` | `IconClock` |
| `Code2` | `IconCode` |
| `Copy` | `IconCopy` |
| `Download` | `IconDownload` |
| `ExternalLink` | `IconExternalLink` |
| `Eye` | `IconEye` |
| `Flag` | `IconFlag` |
| `FolderPlus` | `IconFolderPlus` |
| `ImageIcon` | `IconImage` |
| `Info` | `IconInfo` |
| `Lock` | `IconLock` |
| `LockOpen` | `IconLockOpen` |
| `MailCheck` | `IconMailCheck` |
| `Maximize2` | `IconExpand` |
| `Menu` | `IconMenu` |
| `Minimize2` | `IconCollapse` |
| `Play` | `IconPlay` |
| `Plus` | `IconPlus` |
| `RotateCcw` | `IconReset` |
| `RotateCw` | `IconRefresh` |
| `Search` | `IconSearch` |
| `ShieldCheck` | `IconShieldCheck` |
| `Shuffle` | `IconShuffle` |
| `Star` | `IconStar` |
| `Trash2` | `IconTrash` |
| `TriangleAlert` | `IconWarning` |
| `Upload` | `IconUpload` |
| `Wrench` | `IconTool` |
| `X` | `IconClose` |

The codemod's `LUCIDE_TO_QUIRE` table maps 116 lucide names in all, so future migrations are covered too.

## Licence

DesignLike free licence: use in unlimited personal and commercial end products; don't resell or redistribute the set itself as an icon pack, font or library. The ZIP ships `LICENSE.txt`.
