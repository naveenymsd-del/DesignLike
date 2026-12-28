import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/furniture-workshop-website";
import { markup, PHOTOS } from "../engines/furniture-workshop-website";
import { cursorControl, makeEntry, TEMPLATE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "name", label: "Workshop name", type: "text", default: "Oak & Ember", maxLength: 24 },
  { name: "headline", label: "Headline (wrap accent words in *stars*)", type: "text", default: "Furniture made to be *lived with.*", maxLength: 48 },
  { name: "intro", label: "Intro", type: "text", default: "Solid wood sofas, chairs and tables, finished by hand in our Bengaluru workshop and delivered free across the city.", maxLength: 160 },
  { name: "cta", label: "Main button", type: "text", default: "Shop the collection", maxLength: 24 },
  { name: "accent", label: "Ember accent", type: "color", default: "#a8552d" },
  cursorControl,
];

export const entry = makeEntry({
  key: "furniture-workshop-website",
  name: "Furniture workshop website",
  component: "FurnitureWorkshopWebsite",
  summary: "A warm furniture-maker landing page: the hero photo settles into its frame, giant category words open a photo inside the line and a price tag swings from the cursor.",
  description:
    "A complete one-page site for a furniture maker, homeware shop or small manufacturer, in espresso, taupe and sand on warm white with Inter Tight throughout. On load the headline rises line by line while the hero photo settles from bleeding past the edges into a rounded frame. Below: a slow strip of promises, four giant category words, a bestseller grid whose photos unmask upward, a dark workshop story with three steps and counters, services as an accordion with a review, and a studio-visit form.\n\nThe signature is the cursor: a tiny end-grain ring with a paper price tag hanging from it on a string. Over a bestseller the tag drops in with the price and swings like a real pendulum against your movement, then settles. Category words open a pill-shaped photo inside the line as you hover them; bestseller photos zoom while a delivery bar slides up; the button's round arrow grows into a full ember fill.\n\nThe workshop, products and review are sample content. Photos are from Pexels and listed in the CREDITS note.",
  controls,
  source,
  markup,
  photos: PHOTOS,
  fonts: "family=Inter+Tight:wght@300;400;500;600",
  label: "Furniture workshop landing page",
  pageBackground: "#f6f5f2",
  accessibility: `Category words and bestsellers are links; the photo that opens inside a category word is decorative. Services are native details/summary elements. ${TEMPLATE_ACCESSIBILITY_BASE}`,
  tags: ["website", "template", "landing page", "furniture", "ecommerce", "warm", "custom cursor", "craft"],
  price: { amountMinor: 5900, currency: "USD" },
  tone: "light",
});
