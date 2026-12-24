import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/paper-crane";
import { makeEntry } from "./_make";
import { THREE_ACCESSIBILITY } from "./_three-notes";

export const controls: ControlDef[] = [
  { name: "paper", label: "Paper colour", type: "color", default: "#c8432f" },
  { name: "reverse", label: "Reverse side", type: "color", default: "#f4efe4" },
  { name: "speed", label: "Fold speed", type: "range", min: 0.4, max: 2, step: 0.1, default: 1 },
  { name: "flap", label: "Wing flap", type: "range", min: 0, max: 1, step: 0.05, default: 0.6 },
  { name: "cycle", label: "Fold and unfold by itself", type: "toggle", default: true },
  { name: "table", label: "Table", type: "select", options: [{ value: "linen", label: "Linen" }, { value: "mist", label: "Mist" }, { value: "clay", label: "Clay" }], default: "linen" },
];

export const entry = makeEntry({
  key: "paper-crane",
  name: "Paper crane",
  component: "PaperCrane",
  group: "three-d",
  summary: "An origami crane that folds itself out of a flat square of washi, flaps its wings, then lies flat again.",
  description:
    "Paper crane is an origami model made of twenty flat paper facets. It starts as a single square lying on the table; facet by facet it lifts on an arc and folds into a crane, which settles, gently bobs and flaps its wings, then unfolds back into the sheet.\n\nThe paper is two-sided, coloured on the front and pale on the reverse, with a fibrous washi texture, flat-shaded so every crease catches the key light differently, and it casts a soft shadow on a linen, mist or clay table.\n\nDrag to turn it; double-click or use the button to fold or unfold. Use it for craft, stationery, education or 'how it's made' stories.",
  controls,
  source,
  height: 500,
  pageBackground: "#e4dccd",
  usage: "Render <PaperCrane /> in a sized container. Paper colours, speed, flap and the table are in OPTIONS.",
  accessibility: `${THREE_ACCESSIBILITY} A real 'Fold / unfold' button toggles the model.`,
  tags: ["3d", "three.js", "origami", "paper", "fold", "morph", "craft"],
  tier: "premium",
  price: { amountMinor: 2400, currency: "USD" },
  tone: "light",
});
