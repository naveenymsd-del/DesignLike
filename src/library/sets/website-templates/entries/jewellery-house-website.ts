import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/jewellery-house-website";
import { markup, PHOTOS } from "../engines/jewellery-house-website";
import { cursorControl, makeEntry, TEMPLATE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "name", label: "Business name", type: "text", default: "Kanak Jewels", maxLength: 28 },
  { name: "headline", label: "Headline (wrap gold words in *stars*)", type: "text", default: "Jewellery that speaks in *quiet gold.*", maxLength: 64 },
  {
    name: "intro",
    label: "Intro",
    type: "text",
    default: "Handcrafted 22K gold, kundan and diamond jewellery from Johari Bazaar, hallmarked and made to be passed on.",
    maxLength: 180,
  },
  { name: "cta", label: "Main button", type: "text", default: "Book a viewing", maxLength: 24 },
  { name: "accent", label: "Gold accent", type: "color", default: "#b8935a" },
  cursorControl,
];

export const entry = makeEntry({
  key: "jewellery-house-website",
  name: "Jewellery house website",
  component: "JewelleryHouseWebsite",
  summary: "A quiet-luxury landing page for a jeweller: a curtain that parts on load, tilting collection cards and a gold loupe cursor that magnifies every piece.",
  description:
    "A complete one-page site for a fine jeweller, in ivory, espresso and soft gold with Cormorant Garamond headlines. Two ivory panels part on load to reveal a full-bleed bridal photo while the headline rises word by word. Below it: a slow promise strip, a story block with counters and an arched portrait that unmasks from the bottom, five collection cards that tilt towards the pointer with a gold sheen, a six-piece product grid, a dark services list, a review and a private-viewing form.\n\nThe signature is the cursor: a thin gold ring with a lagging centre that turns into a jeweller's loupe over any product photo, showing the piece at 2.4x right under the pointer. Over buttons the ring swells into a soft gold disc. Buttons sweep gold from the left and lean towards the pointer.\n\nThe business, prices and review are sample content. Photos are from Pexels and listed in the CREDITS note.",
  controls,
  source,
  markup,
  photos: PHOTOS,
  fonts: "family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Jost:wght@300;400;500",
  label: "Jewellery house landing page",
  pageBackground: "#fbf8f3",
  accessibility: `Collection cards and products are single links with readable names and prices. The loupe is decoration on top of normal photos; touch and keyboard users see the same pieces at full size. ${TEMPLATE_ACCESSIBILITY_BASE}`,
  tags: ["website", "template", "landing page", "jewellery", "luxury", "ecommerce", "custom cursor", "gold"],
  price: { amountMinor: 7900, currency: "USD" },
  tone: "light",
  featured: true,
});
