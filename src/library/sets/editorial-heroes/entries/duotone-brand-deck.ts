import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/duotone-brand-deck";
import { markup } from "../engines/duotone-brand-deck";
import { HERO_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "brand", label: "Brand name", type: "text", default: "Halvard Studio", maxLength: 22 },
  { name: "title", label: "First slide title", type: "text", default: "Concept", maxLength: 10 },
  { name: "body", label: "First slide text", type: "text", default: "We make identities the way a sculptor makes a head: one material, one light, and everything unnecessary cut away until only the character is left.", maxLength: 200 },
  { name: "toneA", label: "Duotone light", type: "color", default: "#b9c2cf" },
  { name: "toneB", label: "Duotone deep", type: "color", default: "#4d6488" },
  { name: "imageUrl", label: "Subject photo (URL)", type: "text", default: "", maxLength: 300 },
  { name: "imageAlt", label: "Subject alt text", type: "text", default: "Portrait of the studio founder in profile", maxLength: 90 },
  { name: "motion", label: "Transition intensity", type: "range", min: 0, max: 1.5, step: 0.05, default: 1 },
];

export const entry = makeEntry({
  key: "duotone-brand-deck",
  name: "Duotone brand deck",
  component: "DuotoneBrandDeck",
  group: "section",
  summary: "A brand-introduction section built like a premium slide: duotone light, a soft-focus sculptural bust, condensed titles and a scramble-and-blur slide switcher.",
  description:
    "Duotone brand deck turns an about section into a presentation slide worth pausing on. A cool duotone gradient fills the frame; a large classical bust in profile stands at the right, lit from the front and melting into soft focus towards its base. On the left a very condensed display title carries the slide, with a slash divider, structured micro-labels, a short paragraph and a three-column fact list between hairline rules.\n\nThree slides (concept, about, profile) switch from tabs with progress bars, round arrow buttons or the keyboard. The title scrambles through letters and settles on the new word while the paragraph and facts blur out and back in, and the bust reframes itself for each slide.\n\nSwap the bust for a photo of a founder, a product or an object with the image URL control. Both tones are controls; text flips between ink and white to keep contrast. Facts and contact details are sample content for a fictional studio.",
  controls,
  source,
  markup,
  three: false,
  fonts: "family=Big+Shoulders+Display:wght@800&family=Inter+Tight:wght@200;400;500;700&family=Geist+Mono:wght@500",
  height: "max(640px, 56.25vw)",
  minHeight: 600,
  label: "About the studio",
  pageBackground: "#b9c2cf",
  accessibility: `Slides use a tablist with aria-selected tabs and a polite live tabpanel; arrow buttons are labelled and the arrow keys work while focus is inside. The bust is a described image; a photo uses your alt text. ${HERO_ACCESSIBILITY_BASE}`,
  tags: ["section", "about", "presentation", "duotone", "condensed", "slider", "scramble", "editorial"],
  tier: "premium",
  price: { amountMinor: 1900, currency: "USD" },
  tone: "light",
});
