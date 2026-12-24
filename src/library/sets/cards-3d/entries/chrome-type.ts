import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/chrome-type";
import { makeEntry } from "./_make";
import { THREE_ACCESSIBILITY } from "./_three-notes";

export const controls: ControlDef[] = [
  { name: "text", label: "Word", type: "text", default: "Mercury", maxLength: 12 },
  { name: "tint", label: "Chrome tint", type: "color", default: "#f2f4f7" },
  { name: "inflate", label: "Inflation", type: "range", min: 0, max: 1, step: 0.05, default: 0.55 },
  { name: "roughness", label: "Polish", type: "range", min: 0.02, max: 0.4, step: 0.02, default: 0.06 },
  { name: "sweep", label: "Studio", type: "select", options: [{ value: "graphite", label: "Graphite" }, { value: "ice", label: "Ice" }, { value: "peach", label: "Peach" }], default: "graphite" },
  { name: "float", label: "Float", type: "range", min: 0, max: 1, step: 0.05, default: 0.5 },
  { name: "mirror", label: "Mirror floor", type: "toggle", default: true },
];

export const entry = makeEntry({
  key: "chrome-type",
  name: "Chrome type",
  component: "ChromeType",
  group: "three-d",
  summary: "Your word as inflated, mirror-polished chrome lettering, floating above a reflective studio floor.",
  description:
    "Chrome type turns any short word into a piece of polished metal. The letters are rendered from your font into a mask, softened into a pillow-shaped height field and built as real geometry, so every curve is rounded like a balloon and reflects the studio around it: softboxes, rim strips and the floor.\n\nThe word floats with a slow bob and sway above a glossy floor that mirrors it and fades into a seamless graphite, ice or peach sweep. Inflation, polish and tint are yours to set.\n\nUse it for a launch word, a product name or a section title that needs to feel expensive. Drag to turn it a little.",
  controls,
  source,
  height: 520,
  pageBackground: "#a9adb3",
  usage: "Render <ChromeType /> in a sized container. Set the word (up to 12 characters), tint and studio in OPTIONS. It uses the page's --font-display variable when present.",
  accessibility: THREE_ACCESSIBILITY,
  tags: ["3d", "three.js", "chrome", "typography", "metal", "reflection", "pbr"],
  tier: "premium",
  price: { amountMinor: 2900, currency: "USD" },
  tone: "light",
});
