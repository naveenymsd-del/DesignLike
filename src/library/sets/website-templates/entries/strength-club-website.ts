import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/strength-club-website";
import { markup, PHOTOS } from "../engines/strength-club-website";
import { cursorControl, makeEntry, TEMPLATE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "name", label: "Club name", type: "text", default: "Forge", maxLength: 18 },
  { name: "headline", label: "Headline (wrap ember words in *stars*)", type: "text", default: "Stop guessing. *Start forging.*", maxLength: 48 },
  { name: "intro", label: "Intro", type: "text", default: "Coached strength training in Gurugram. Real programmes, real coaches and a crew that shows up with you.", maxLength: 160 },
  { name: "cta", label: "Main button", type: "text", default: "Claim free class", maxLength: 22 },
  { name: "accent", label: "Ember accent", type: "color", default: "#ff4a1c" },
  cursorControl,
];

export const entry = makeEntry({
  key: "strength-club-website",
  name: "Strength club website",
  component: "StrengthClubWebsite",
  summary: "A black-and-ember gym landing page: a counting loader, giant condensed lines that slam into place and a crosshair cursor that stretches with speed.",
  description:
    "A complete one-page site for a coached gym or strength studio, in near-black and one hot ember colour with Anton headlines. An ember loader counts from 000 to 100, wipes up and reveals a darkened training photo while the headline words slam up with a slight skew and settle. Below: a tilted ember strip, a story block with counters, a sideways programme rail, coaches, three ticket-style passes with cut-out notches, a review, accessible FAQs and a closing free-class form.\n\nThe signature is the cursor: a crosshair that snaps to the pointer and stretches along its direction of travel, then grows corner brackets that lock onto a programme card or coach and show a small label. Programme cards go from greyscale to colour while an ember panel sweeps diagonally up behind the copy. Buttons roll their labels and push a white slab up from below.\n\nThe club, prices and review are sample content. Photos are from Pexels and listed in the CREDITS note.",
  controls,
  source,
  markup,
  photos: PHOTOS,
  fonts: "family=Anton&family=Manrope:wght@400;600;700;800",
  label: "Strength club landing page",
  pageBackground: "#0a0a0a",
  accessibility: `The programme rail is a scrollable list of links, reachable with Tab and scrollable with a trackpad, touch or Shift+wheel. FAQs are native details/summary elements. ${TEMPLATE_ACCESSIBILITY_BASE}`,
  tags: ["website", "template", "landing page", "gym", "fitness", "dark", "custom cursor", "bold type"],
  price: { amountMinor: 5900, currency: "USD" },
  tone: "dark",
  featured: true,
});
