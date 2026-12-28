import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/pell-character-sheet";
import { markup, ANIMS } from "../engines/pell-character-sheet";
import { assetBaseControl, CHARACTER_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "name", label: "Character name", type: "text", default: "Pell", maxLength: 12 },
  { name: "game", label: "Game title", type: "text", default: "Lowland Post", maxLength: 24 },
  { name: "accent", label: "Accent", type: "color", default: "#e6a92e" },
  { name: "start", label: "First animation", type: "select", default: "idle", options: ANIMS.map((a) => ({ value: a.id, label: a.label })) },
  { name: "bio", label: "Bio", type: "text", default: "Carries the mail where the maps give up: across salt flats, through fog and over one bridge everybody says is fine.", maxLength: 160 },
  { name: "showStats", label: "Show stat bars", type: "toggle", default: true },
  assetBaseControl,
];

export const entry = makeEntry({
  key: "pell-character-sheet",
  name: "Pell voxel character sheet",
  component: "PellCharacterSheet",
  group: "section",
  summary: "A character-sheet section for an indie game: a Blender-made voxel courier with five selectable animation loops and a turntable you can drag to spin.",
  description:
    "Pell is an original voxel courier-ranger, built block by block in Blender for this piece: a rust beanie with teal fog goggles, a mustard scarf with a trailing tail, a deep-teal coat, satchel, bedroll pack and a short cutlass. Every voxel is bevelled and lit in a soft studio, so it reads like a collectible figure rather than a game export.\n\nThe viewport plays five seamless loops, chosen from a keyboard-friendly tab bar: combat idle, walk, sprint, stretch and a turntable. On the turntable, drag the viewport (or use the arrow keys) to spin Pell by hand. A play and pause button and a progress line sit in the viewport.\n\nBeside it, the character sheet: a pixel name plate with a hard drop shadow, role, bio, stat bars built from voxel segments, a loadout row with pixel icons and tooltips, the character palette, a wishlist toggle and a route log that opens in place. On narrow screens it stacks, with the tabs scrolling sideways.",
  controls,
  source,
  markup,
  media: ["pell-idle.mp4/.webm/.jpg", "pell-walk.mp4/.webm/.jpg", "pell-sprint.mp4/.webm/.jpg", "pell-stretch.mp4/.webm/.jpg", "pell-turntable.mp4/.webm/.jpg"],
  fonts: "family=Silkscreen&family=Space+Grotesk:wght@400;500;600",
  height: "auto",
  minHeight: 720,
  label: "Character sheet",
  pageBackground: "#11161b",
  accessibility: `The animation picker is a WAI-ARIA tablist (arrow keys, Home and End) controlling the viewport panel; the video has a label naming the current animation. Stat bars expose their value as text ("8 out of 10"), loadout items are focusable with visible tooltips, and the wishlist and route-log buttons report state with aria-pressed and aria-expanded. Reduced motion starts paused on each animation's poster frame. ${CHARACTER_ACCESSIBILITY_BASE}`,
  tags: ["section", "3d", "character", "voxel", "game", "blender", "video", "turntable", "showcase"],
  tier: "premium",
  price: { amountMinor: 3900, currency: "USD" },
  tone: "dark",
});
