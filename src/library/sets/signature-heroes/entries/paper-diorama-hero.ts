import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/paper-diorama-hero";
import { markup } from "../engines/paper-diorama-hero";
import { makeEntry, SIGNATURE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "headline", label: "Headline", type: "text", default: "Stories with a little more room in them.", maxLength: 64 },
  { name: "brand", label: "Brand name", type: "text", default: "Little Lantern Books", maxLength: 24 },
  { name: "cta", label: "Button label", type: "text", default: "Browse the spring list", maxLength: 26 },
  {
    name: "palette",
    label: "Paper set",
    type: "select",
    options: [
      { value: "spring", label: "Spring morning" },
      { value: "dusk", label: "Summer dusk" },
      { value: "snow", label: "Snow day" },
    ],
    default: "spring",
  },
  { name: "depth", label: "Layer depth", type: "range", min: 0, max: 1.6, step: 0.1, default: 1 },
  { name: "popup", label: "Pop-up opening", type: "toggle", default: true },
];

export const entry = makeEntry({
  key: "paper-diorama-hero",
  name: "Paper diorama hero",
  component: "PaperDioramaHero",
  group: "hero",
  summary: "A pop-up book hero for a children's publisher: seven layers of cut paper fold up from the gutter, cast soft shadows and part in depth under the pointer.",
  description:
    "Paper diorama is a picture-book spread you can look into. Sky, snow-capped mountains, clouds, hills dotted with little trees and a cottage, a hot-air balloon, a meadow and a foreground of leaves and paper flowers are each cut as a separate sheet. Every sheet throws a two-part shadow (a tight contact shadow and a soft long one) onto the sheet behind, and a paper-fibre texture sits over the whole scene.\n\nOn load the layers fold up from the gutter one after another, back to front, on springs that overshoot a touch, like a real pop-up book being opened. Then the scene parts in depth as the pointer moves, the foreground travelling furthest, while the balloon bobs on its own. On touch screens the scene sways gently by itself.\n\nThe page is quiet around it: a soft serif headline, one line of copy, a paper-tab button that lifts on hover and a control to open the book again. Three paper sets (spring morning, summer dusk, snow day) recolour every sheet.",
  controls,
  source,
  markup,
  fonts: "family=Fraunces:opsz,wght,SOFT,WONK@9..144,500,100,1&family=Outfit:wght@400;500;600",
  height: "100svh",
  minHeight: 620,
  label: "Introduction",
  pageBackground: "#f6e7d3",
  accessibility: `The headline is a real h1 over the sky, where contrast is highest; the paper scene is decorative SVG hidden from assistive tech. The pop-up opening can be replayed with a real button (announced politely) and switched off with a control. With reduced motion the book is shown already open, the replay button is removed and nothing drifts. ${SIGNATURE_ACCESSIBILITY_BASE}`,
  tags: ["hero", "paper", "parallax", "pop-up", "illustration", "children", "publishing", "svg"],
  tier: "premium",
  price: { amountMinor: 3900, currency: "USD" },
  tone: "light",
});
