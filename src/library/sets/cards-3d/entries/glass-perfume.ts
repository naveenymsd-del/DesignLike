import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/glass-perfume";
import { makeEntry } from "./_make";
import { THREE_ACCESSIBILITY } from "./_three-notes";

export const controls: ControlDef[] = [
  { name: "liquid", label: "Perfume colour", type: "color", default: "#e39a3b" },
  { name: "glass", label: "Glass tint", type: "color", default: "#f3f6f2" },
  { name: "cap", label: "Cap", type: "select", options: [{ value: "gold", label: "Brushed gold" }, { value: "chrome", label: "Polished chrome" }, { value: "onyx", label: "Black onyx" }], default: "gold" },
  { name: "facets", label: "Facets", type: "range", min: 6, max: 16, step: 2, default: 8 },
  { name: "level", label: "Fill level", type: "range", min: 0.2, max: 1, step: 0.05, default: 0.7 },
  { name: "spin", label: "Turntable speed", type: "range", min: 0, max: 1, step: 0.05, default: 0.35 },
  { name: "sweep", label: "Studio sweep", type: "select", options: [{ value: "sand", label: "Sand" }, { value: "blush", label: "Blush" }, { value: "sage", label: "Sage" }], default: "sand" },
];

export const entry = makeEntry({
  key: "glass-perfume",
  name: "Glass perfume",
  component: "GlassPerfume",
  group: "three-d",
  summary: "A faceted glass perfume bottle with real refraction, a gold cap and amber liquid, turning on a travertine plinth.",
  description:
    "Glass perfume is a product shot you can rotate. The bottle is modelled procedurally as a faceted lathe with a heavy base, and rendered with physically based transmission: the glass refracts and tints what's behind it, the facets split the studio softboxes into sharp highlights, and a rim light makes the edges glow.\n\nInside, the perfume sits up to the fill level you choose, with a dip tube, under a faceted metal cap and polished collar. The bottle turns slowly on a travertine plinth with soft shadows on a seamless studio sweep in sand, blush or sage. Every texture is generated in code.\n\nDrag to turn it yourself. Use it as the hero of a beauty, fragrance or luxury product page.",
  controls,
  source,
  height: 560,
  pageBackground: "#dccab0",
  usage: "Render <GlassPerfume /> in a sized container. Colours, cap, facets, fill level and sweep are in OPTIONS.",
  accessibility: THREE_ACCESSIBILITY,
  tags: ["3d", "three.js", "glass", "perfume", "product", "pbr", "transmission"],
  tier: "premium",
  price: { amountMinor: 3900, currency: "USD" },
  tone: "light",
  featured: true,
});
