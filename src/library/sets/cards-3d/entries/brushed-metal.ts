import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/brushed-metal";
import { CARD_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "metal", label: "Metal", type: "select", options: [{ value: "steel", label: "Stainless steel" }, { value: "titanium", label: "Titanium" }, { value: "gold", label: "Champagne gold" }, { value: "rose", label: "Rose gold" }], default: "steel" },
  { name: "finish", label: "Finish", type: "select", options: [{ value: "linear", label: "Linear brushed" }, { value: "spun", label: "Spun (circular)" }], default: "linear" },
  { name: "brand", label: "Club name", type: "text", default: "Atelier Club", maxLength: 22 },
  { name: "holder", label: "Member name", type: "text", default: "A. SAMPLE", maxLength: 22 },
  { name: "tier", label: "Tier", type: "text", default: "Founding member", maxLength: 22 },
  { name: "tilt", label: "Tilt", type: "range", min: 0, max: 22, step: 1, default: 12, unit: "°" },
  { name: "light", label: "Light intensity", type: "range", min: 0.2, max: 1.5, step: 0.05, default: 0.9 },
];

export const entry = makeEntry({
  key: "brushed-metal",
  name: "Brushed metal card",
  component: "BrushedMetalCard",
  group: "card",
  summary: "A metal membership card with anisotropic brushed-steel reflections that follow the light, engraved and embossed.",
  description:
    "Brushed metal card renders a real metal card per pixel. The brushing is anisotropic: on linear-brushed steel the highlight stretches into a band across the grain, and on spun metal it forms the classic rotating bow-tie, both following the pointer as if you were turning the card under a lamp.\n\nThe type is cut into the metal or raised from it. Engraved lettering catches a highlight on the edge facing away from the light; embossed numbers cast a shadow away from it, and both update as the light moves. A guilloche rosette is engraved into the face, like the security pattern on an old certificate.\n\nChoose stainless, titanium, champagne gold or rose gold. Use it for membership tiers, premium plans, loyalty programmes or a VIP pass.",
  controls,
  source,
  height: 460,
  pageBackground: "#b4b4b0",
  usage: "Render <BrushedMetalCard /> in any sized container. Metal, finish, club name, member name and tier are in OPTIONS. The member number is sample text.",
  accessibility: `The card is focusable and described as an image with its tier and holder. ${CARD_ACCESSIBILITY_BASE}`,
  tags: ["card", "metal", "membership", "brushed", "anisotropic", "engraved", "premium"],
  tier: "premium",
  price: { amountMinor: 1600, currency: "USD" },
  tone: "light",
});
