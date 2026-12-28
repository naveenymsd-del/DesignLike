import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/neighbourhood-cafe-website";
import { markup, PHOTOS } from "../engines/neighbourhood-cafe-website";
import { cursorControl, makeEntry, TEMPLATE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "name", label: "Café name", type: "text", default: "Koki Coffee & Co.", maxLength: 26 },
  { name: "headline", label: "Headline (wrap tomato words in *stars*)", type: "text", default: "Good coffee. *Slow* mornings.", maxLength: 44 },
  { name: "intro", label: "Intro", type: "text", default: "Specialty coffee from Chikmagalur estates, fresh bakes every morning and a sunny corner to sit as long as you like.", maxLength: 160 },
  { name: "cta", label: "Main button", type: "text", default: "See the menu", maxLength: 22 },
  { name: "accent", label: "Tomato accent", type: "color", default: "#d9472b" },
  cursorControl,
];

export const entry = makeEntry({
  key: "neighbourhood-cafe-website",
  name: "Neighbourhood café website",
  component: "NeighbourhoodCafeWebsite",
  summary: "A playful café landing page in cocoa and butter: the hero cup drops in like a sticker, menu cards straighten when you reach for them and the cursor trails steam.",
  description:
    "A complete one-page site for a café, bakery or coffee roaster, in cocoa, butter, sage and one tomato accent, with chunky Modak headlines and a hand-drawn label face. On load the coffee photo drops into its blob frame with a springy overshoot, the headline words pop up one by one and three sticker labels slap on around the cup. Below: a cocoa marquee, a six-item menu of tilted sticker cards, a dark roastery block with counters, the space with a circular photo reveal, a regular's quote and a visit block with a newsletter form.\n\nThe signature is the cursor: a small coffee bean that tilts as it moves and leaves curling wisps of steam that rise and fade, cream over dark sections and cocoa over light ones. Over a menu card a tomato sticker swings in beside it with the price. Menu cards straighten from their tilt, lift and stamp their price tag; buttons press down like stickers.\n\nThe café, prices and quote are sample content. Photos are from Pexels and listed in the CREDITS note.",
  controls,
  source,
  markup,
  photos: PHOTOS,
  fonts: "family=Darumadrop+One&family=Familjen+Grotesk:wght@400;600;700&family=Modak",
  label: "Café landing page",
  pageBackground: "#fdf8e6",
  accessibility: `Menu cards are links with the item and price in their accessible name; the sticker labels around the hero cup are decorative. The steam trail is drawn on one canvas that only runs while the mouse is over the page. ${TEMPLATE_ACCESSIBILITY_BASE}`,
  tags: ["website", "template", "landing page", "cafe", "coffee", "playful", "custom cursor", "restaurant"],
  price: { amountMinor: 5900, currency: "USD" },
  tone: "light",
  featured: true,
});
