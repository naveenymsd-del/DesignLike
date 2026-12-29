import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/photographer-portfolio-website";
import { markup, PHOTOS } from "../engines/photographer-portfolio-website";
import { cursorControl, makeEntry, TEMPLATE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "name", label: "Your name (the big hero title)", type: "text", default: "Aarav Mehta", maxLength: 24 },
  { name: "headline", label: "Statement (wrap red italic words in *stars*)", type: "text", default: "I photograph people as they *really* are.", maxLength: 70 },
  { name: "intro", label: "Intro", type: "text", default: "Portrait, fashion and brand photographer in Mumbai. Available for campaigns, editorials and weddings across India.", maxLength: 160 },
  { name: "cta", label: "Main button", type: "text", default: "Check availability", maxLength: 24 },
  { name: "accent", label: "Safelight accent", type: "color", default: "#ff3d24" },
  cursorControl,
];

export const entry = makeEntry({
  key: "photographer-portfolio-website",
  name: "Photographer portfolio website",
  component: "PhotographerPortfolioWebsite",
  summary: "A darkroom portfolio: a frame counter and shutter blades open the hero, and a viewfinder cursor frames every photo it touches.",
  description:
    "A complete one-page portfolio for a photographer or filmmaker, in near-black, warm paper text and one safelight red, set in Anton, Newsreader italic and Inter Tight. A frame counter runs to 36 while five shutter blades close up one after another, the photo comes up from darkness and the name rises out of its own baseline. The hero then cycles through four frames with a quick shutter blink between them, and the EXIF readout (frame number, lens and caption) changes with each one; a Pause frames button stops it. Emphasised words are framed by red viewfinder focus brackets instead of a colour change. Below: a statement that unmasks word by word, a sideways film strip with sprocket holes, a project index, a mixed-size archive, an about block with counters, rates, a review and a booking form.\n\nThe signature is the cursor: a four-corner viewfinder with a red focus dot. Over any photo the brackets glide out and frame the picture with its lens and shutter readout; over the project index they hand over to a floating preview of the project that tilts with your speed. Index rows flood red from below, archive tiles zoom and slide up a caption, buttons fill red from the left.\n\nThe photographer, clients and quote are sample content. Photos are from Pexels and listed in the CREDITS note.",
  controls,
  source,
  markup,
  photos: PHOTOS,
  fonts: "family=Anton&family=Inter+Tight:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,300;0,6..72,400;1,6..72,300",
  label: "Photographer portfolio",
  pageBackground: "#0b0b0a",
  accessibility: `Without a mouse the project index shows inline thumbnails instead of the floating preview, and archive captions are always visible on narrow screens. The film strip is a scrollable list. ${TEMPLATE_ACCESSIBILITY_BASE}`,
  tags: ["website", "template", "portfolio", "photographer", "dark", "custom cursor", "editorial", "gallery"],
  price: { amountMinor: 6900, currency: "USD" },
  tone: "dark",
  featured: true,
});
