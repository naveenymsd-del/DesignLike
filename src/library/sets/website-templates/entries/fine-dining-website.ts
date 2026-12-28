import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/fine-dining-website";
import { markup, PHOTOS } from "../engines/fine-dining-website";
import { cursorControl, makeEntry, TEMPLATE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "name", label: "Restaurant name", type: "text", default: "Saffron Table", maxLength: 24 },
  { name: "headline", label: "Headline (wrap saffron words in *stars*)", type: "text", default: "Slow food, *bold* flavours.", maxLength: 44 },
  { name: "intro", label: "Intro", type: "text", default: "Modern Indian plates built on old family recipes. Dinner, weekend brunch and a chef's table for eight.", maxLength: 160 },
  { name: "cta", label: "Main button", type: "text", default: "Reserve a table", maxLength: 22 },
  { name: "accent", label: "Saffron accent", type: "color", default: "#d98a2b" },
  cursorControl,
];

export const entry = makeEntry({
  key: "fine-dining-website",
  name: "Fine dining website",
  component: "FineDiningWebsite",
  summary: "A calm editorial restaurant page: the hero opens like a door, Aboreto caps track in from a blur and a candle-flame cursor turns into a plate that shows each dish.",
  description:
    "A complete one-page site for a restaurant, supper club or tasting room, in bone paper, near-black, sage and a saffron accent, with Aboreto capitals over warm candle-lit photography. On load the hero photo opens from a narrow vertical slit like a door being pushed, while the headline words tighten in from wide letter-spacing and a soft blur. Below: a sage statement, three ways to dine with photos that open from the centre, an outlined menu marquee, a two-column menu, a full-bleed review, the story with counters and a dark reservation form.\n\nThe signature is the cursor: a small candle flame that flickers and leans against your motion inside a slow warm glow, multiplied over paper and screened over dark sections. Over a dish the flame hands over to a round plate that follows beside the pointer and shows that dish. Without a mouse, each dish shows a small round thumbnail instead. Buttons grow their saffron dot into a full fill and roll their labels.\n\nThe restaurant, dishes and review are sample content. Photos are from Pexels and listed in the CREDITS note.",
  controls,
  source,
  markup,
  photos: PHOTOS,
  fonts: "family=Aboreto&family=Manrope:wght@400;500;600",
  label: "Restaurant landing page",
  pageBackground: "#efece2",
  accessibility: `The menu is a plain list (name, price, description) that reads well without the plate preview. The date and guest fields are labelled native inputs. ${TEMPLATE_ACCESSIBILITY_BASE}`,
  tags: ["website", "template", "landing page", "restaurant", "fine dining", "editorial", "custom cursor", "menu"],
  price: { amountMinor: 6900, currency: "USD" },
  tone: "light",
});
