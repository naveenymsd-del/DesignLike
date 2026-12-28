import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/play-school-website";
import { markup, PHOTOS } from "../engines/play-school-website";
import { cursorControl, makeEntry, TEMPLATE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "name", label: "School name", type: "text", default: "Tinytoes", maxLength: 22 },
  { name: "headline", label: "Headline (wrap sunny words in *stars*)", type: "text", default: "Where tiny toes take *big steps*", maxLength: 46 },
  { name: "intro", label: "Intro", type: "text", default: "A warm, play-based preschool and daycare with home-cooked meals, a big garden and teachers who know every child by name.", maxLength: 170 },
  { name: "cta", label: "Main button", type: "text", default: "Book a visit", maxLength: 22 },
  { name: "accent", label: "Sunny accent", type: "color", default: "#f2b632" },
  cursorControl,
];

export const entry = makeEntry({
  key: "play-school-website",
  name: "Play school website",
  component: "PlaySchoolWebsite",
  summary: "A warm, bouncy preschool landing page: sun rays spin open behind the hero, words bounce in, balloons float up and the cursor is a crayon that scribbles and throws stars.",
  description:
    "A complete one-page site for a play school, preschool, daycare or kids' activity centre, in deep green on cream with mint, peach and lilac tiles and one sunny accent, set in Outfit. On load the sun's rays spin open behind the hero photo, the photo pops into its soft blob, the headline words bounce in one by one, then badges pop and three balloons float up and keep bobbing. Below: three reasons, counters, a day timeline, three programmes, a photo wall, monthly fees, an events calendar, FAQs and a visit form.\n\nThe signature is the cursor: a crayon that leaves a short waxy scribble behind it, throws a burst of little stars when you click and says hello over the hero and the programme cards. Programme cards wobble and scribble an underline under their name, photos tilt and round off, and buttons squish like jelly while sunshine pours up from below and the label rolls.\n\nThe school, teachers, fees and events are sample content. Photos are from Pexels and listed in the CREDITS note.",
  controls,
  source,
  markup,
  photos: PHOTOS,
  fonts: "family=Outfit:wght@400;500;600;700",
  label: "Play school landing page",
  pageBackground: "#f6f2ea",
  accessibility: `FAQs are native details/summary elements. Balloons, rays and the crayon trail are decorative and hidden from assistive technology. ${TEMPLATE_ACCESSIBILITY_BASE}`,
  tags: ["website", "template", "landing page", "preschool", "kids", "daycare", "playful", "custom cursor"],
  price: { amountMinor: 4900, currency: "USD" },
  tone: "light",
});
