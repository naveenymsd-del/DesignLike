import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/fashion-label-website";
import { markup, PHOTOS } from "../engines/fashion-label-website";
import { cursorControl, makeEntry, TEMPLATE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "name", label: "Label name", type: "text", default: "Vastra Studio", maxLength: 24 },
  { name: "headline", label: "Headline (wrap accent words in *stars*)", type: "text", default: "Wear it *like you mean it.*", maxLength: 40 },
  { name: "intro", label: "Intro", type: "text", default: "Contemporary Indian wear, cut in small batches. Statement co-ords, easy silks and tailoring that moves with you.", maxLength: 160 },
  { name: "cta", label: "Main button", type: "text", default: "Shop new arrivals", maxLength: 22 },
  { name: "accent", label: "Accent", type: "color", default: "#a3123a" },
  cursorControl,
];

export const entry = makeEntry({
  key: "fashion-label-website",
  name: "Fashion label website",
  component: "FashionLabelWebsite",
  summary: "A sherbet-coloured fashion store: pick a colour mood in the hero, watch category words stretch wide on hover and trail a tailor's chalk line with the cursor.",
  description:
    "A complete one-page store for a fashion label or boutique, in cream, ink and a sherbet palette named after Indian flavours (kesar, gulab, pista, aam), with stretched Archivo display type. On load four colour bands lift away one after another, the arched look photo rises into place and the headline rolls up. In the hero, four mood buttons repaint the background and wipe in a new styled look with its caption.\n\nThe signature is the cursor: a tailor's chalk tip that leaves a short dashed line which fades behind it, with a small ink tag that names what you are pointing at (a mood, a price, a category). Category blocks stretch their words from condensed to extra-wide on hover using the font's width axis. New-in cards swap from the product to the styled look in a circle that opens from where the pointer entered. Promises run as woven labels and the review is printed as a till receipt.\n\nThe label, products and review are sample content. Photos are from Pexels and listed in the CREDITS note.",
  controls,
  source,
  markup,
  photos: PHOTOS,
  fonts: "family=Archivo:wdth,wght@62..125,600..800&family=Figtree:wght@400;500;600;700",
  label: "Fashion label landing page",
  pageBackground: "#f7f3ec",
  accessibility: `The mood switch is a labelled group of toggle buttons with aria-pressed; the caption under the look is announced politely when it changes. Product cards are links named with the item and price. ${TEMPLATE_ACCESSIBILITY_BASE}`,
  tags: ["website", "template", "landing page", "fashion", "ecommerce", "colourful", "custom cursor", "store"],
  price: { amountMinor: 5900, currency: "USD" },
  tone: "light",
});
