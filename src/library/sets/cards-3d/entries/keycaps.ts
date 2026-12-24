import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/keycaps";
import { makeEntry } from "./_make";
import { THREE_ACCESSIBILITY } from "./_three-notes";

export const controls: ControlDef[] = [
  { name: "word", label: "Legends", type: "text", default: "CRAFT", maxLength: 8 },
  { name: "palette", label: "Colourway", type: "select", options: [{ value: "retro", label: "Retro beige" }, { value: "matcha", label: "Matcha" }, { value: "sky", label: "Sky" }], default: "retro" },
  { name: "accent", label: "Accent key", type: "color", default: "#d0482f" },
  { name: "travel", label: "Key travel", type: "range", min: 0, max: 1, step: 0.05, default: 0.6 },
  { name: "snap", label: "Spring snap", type: "range", min: 0, max: 1, step: 0.05, default: 0.6 },
  { name: "profile", label: "Profile", type: "select", options: [{ value: "sa", label: "SA (tall, sculpted)" }, { value: "cherry", label: "Cherry (low)" }], default: "sa" },
  { name: "autotype", label: "Type by itself", type: "toggle", default: false },
];

export const entry = makeEntry({
  key: "keycaps",
  name: "Keycaps",
  component: "Keycaps",
  group: "three-d",
  summary: "A row of sculpted PBT keycaps on an aluminium case that you can actually press, with springy travel.",
  description:
    "Keycaps is a tiny mechanical keyboard rendered in three.js. Each cap is modelled with rounded edges, a taper and a cylindrical dish, in SA or Cherry profile, with dye-sublimated legends that follow the dish. They sit on switch housings over a brushed plate inside an anodised aluminium case.\n\nClick a key, or type its letter on your keyboard, and it travels down and springs back with a small overshoot, the way a good switch feels. In thumbnails the row types its word by itself.\n\nPick a colourway (retro beige, matcha or sky), an accent for the return key and your own legends. Great for developer tools, writing apps and anything about typing.",
  controls,
  source,
  height: 460,
  pageBackground: "#e2d8c4",
  usage: "Render <Keycaps /> in a sized container. Legends (up to 8 letters), colourway, accent and profile are in OPTIONS. Typing the letters presses the keys while the component is on screen.",
  accessibility: `${THREE_ACCESSIBILITY} Each key also has a visually hidden, focusable button that presses it with Enter or Space.`,
  tags: ["3d", "three.js", "keyboard", "keycaps", "interactive", "spring", "pbr"],
  tier: "premium",
  price: { amountMinor: 2400, currency: "USD" },
  tone: "light",
});
