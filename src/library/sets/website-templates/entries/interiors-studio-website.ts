import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/interiors-studio-website";
import { markup, PHOTOS } from "../engines/interiors-studio-website";
import { cursorControl, makeEntry, TEMPLATE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "name", label: "Studio name", type: "text", default: "Nestwell Interiors", maxLength: 26 },
  { name: "headline", label: "Headline (wrap muted words in *stars*)", type: "text", default: "Homes that feel like a *deep breath.*", maxLength: 52 },
  { name: "intro", label: "Intro", type: "text", default: "Calm, light-filled interiors for apartments and villas. From the first sketch to the last cushion, we design and build it for you.", maxLength: 170 },
  { name: "cta", label: "Main button", type: "text", default: "Book a free home visit", maxLength: 26 },
  { name: "accent", label: "Dot accent", type: "color", default: "#e0483e" },
  cursorControl,
];

export const entry = makeEntry({
  key: "interiors-studio-website",
  name: "Interiors studio website",
  component: "InteriorsStudioWebsite",
  summary: "A calm interior-design landing page: the hero photo opens like a window, project cards wipe between rooms as you move and the cursor turns into a material swatch.",
  description:
    "A complete one-page site for an interior designer, architect or design-and-build studio, in near-black on white with warm grey panels, bracketed labels and a single coral dot, set in Inter. On load the headline rises word by word, then the hero photo opens out of a small rounded window into the full frame while the room inside settles. Below: counters that roll up, four service cards, a dark four-step process whose coral rules draw in one after another, two projects, a review, FAQs and a home-visit form.\n\nThe signature is the cursor: a coral dot with a thin ring that grows into a material swatch (oiled oak, quartz, washed linen or terracotta) with its name when you point at a service. On project cards, moving across the photo wipes from one room of the project to another, with a white line marking the split. Buttons slide their coral dot across the pill while the label rolls.\n\nThe studio, projects and review are sample content. Photos are from Pexels and listed in the CREDITS note.",
  controls,
  source,
  markup,
  photos: PHOTOS,
  fonts: "family=Inter:wght@400;500;600",
  label: "Interior design studio landing page",
  pageBackground: "#ffffff",
  accessibility: `Both rooms of each project carry alt text, so nothing is hidden behind the wipe. FAQs are native details/summary elements. ${TEMPLATE_ACCESSIBILITY_BASE}`,
  tags: ["website", "template", "landing page", "interior design", "architecture", "minimal", "custom cursor", "studio"],
  price: { amountMinor: 4900, currency: "USD" },
  tone: "light",
});
