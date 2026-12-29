import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/living-bust-hero";
import { markup } from "../engines/living-bust-hero";
import { makeEntry, SIGNATURE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "headline", label: "Headline", type: "text", default: "A likeness that looks back", maxLength: 60 },
  { name: "brand", label: "Brand name", type: "text", default: "Halden Casts", maxLength: 18 },
  { name: "cta", label: "Button label", type: "text", default: "Book a sitting", maxLength: 24 },
  {
    name: "finish",
    label: "Material",
    type: "select",
    options: [
      { value: "porcelain", label: "Porcelain" },
      { value: "bronze", label: "Bronze" },
      { value: "chrome", label: "Chrome" },
      { value: "terracotta", label: "Terracotta" },
    ],
    default: "porcelain",
  },
  {
    name: "mood",
    label: "Starting mood",
    type: "select",
    options: [
      { value: "calm", label: "Calm" },
      { value: "smile", label: "Smile" },
      { value: "grin", label: "Laugh" },
      { value: "surprise", label: "Surprised" },
      { value: "sad", label: "Sad" },
      { value: "cross", label: "Cross" },
    ],
    default: "calm",
  },
  { name: "follow", label: "How far it turns to follow", type: "range", min: 0, max: 1, step: 0.05, default: 0.8 },
];

export const entry = makeEntry({
  key: "living-bust-hero",
  name: "Living bust hero",
  component: "LivingBustHero",
  group: "hero",
  summary: "A sculpted 3D head on a plinth that comes alive: it turns to watch your pointer, blinks, breathes and changes mood, cast in porcelain, bronze, chrome or terracotta.",
  description:
    "Living bust stages a portrait sculpture in a lit niche, the way a gallery would. The head is real 3D geometry with a full face: an original face generated with Google's open GNM Head model, not a scan of a real person. It carries expression shape keys, so its cheeks lift when it smiles and its brows rise when it is surprised.\n\nMove your pointer and the eyes find it first, then the head turns to follow with a slight tilt, as a person would. Leave it alone and it glances around the room by itself, breathes and blinks at natural, uneven intervals. The mood chips ease it into a smile, a laugh, surprise, sadness or a cross look, and the material chips recast it live in glazed porcelain with carved eyes, polished bronze, mirror chrome or matte terracotta, each with its own wall colour.\n\nIt renders with three.js: studio reflections, a soft key light with a cast shadow onto the plinth and a cool rim light. The head model ships as one 2 MB file (living-bust.glb) that you serve with the page.",
  controls,
  source,
  markup,
  height: "100svh",
  minHeight: 640,
  label: "Introduction",
  pageBackground: "#cfc8be",
  accessibility: `The headline is a real h1; the 3D bust is decorative and hidden from assistive tech. The mood and material chips are real buttons with pressed states, and each change is announced in a polite live region. Without a pointer the bust glances around on its own. With reduced motion there is no idle movement, breathing or blinking, and mood changes snap instead of easing. ${SIGNATURE_ACCESSIBILITY_BASE}`,
  tags: ["hero", "3d", "three.js", "webgl", "face", "sculpture", "portrait", "interactive", "expressions", "cursor follow"],
  tier: "premium",
  price: { amountMinor: 5500, currency: "USD" },
  featured: true,
  tone: "light",
});
