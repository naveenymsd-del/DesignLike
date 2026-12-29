import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/selvedge-atelier-website";
import { markup, PHOTOS } from "../engines/selvedge-atelier-website";
import { cursorControl, makeEntry, TEMPLATE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "brand", label: "Atelier name", type: "text", default: "Selvedge", maxLength: 18 },
  { name: "headline", label: "Headline", type: "text", default: "Jeans cut to your measurements, from denim woven slow.", maxLength: 80 },
  { name: "intro", label: "Intro", type: "text", default: "A two-cutter atelier in Ahmedabad making jeans and jackets to order from shuttle-loomed selvedge denim. Every pair is fitted, cut and chain-stitched by one person.", maxLength: 200 },
  { name: "cta", label: "Main button", type: "text", default: "Start your pair", maxLength: 24 },
  cursorControl,
];

export const entry = makeEntry({
  key: "selvedge-atelier-website",
  name: "Selvedge denim atelier website",
  component: "SelvedgeAtelierWebsite",
  summary: "A made-to-order denim atelier whose hero is a live bolt of raw selvedge: rub it and the indigo fades where you touched.",
  description:
    "A complete one-page site for a denim maker, tailor or craft label, in indigo, raw denim, unbleached cotton and one red selvedge line, set in Cormorant Garamond and Jost. There are no stock photos: the hero is a bolt of raw selvedge denim drawn live on canvas, with indigo warp yarns, ecru weft peeking through a left-hand twill, slubs along the rows and the red-lined self-edge down the side.\n\nRub the cloth and the indigo washes out of the warp where your pointer passed, the way jeans fade with wear, and it stays worn: the cloth remembers. A Wear it in button plays the same gesture for keyboard and touch users, and Fresh bolt starts again. Copper-thread stitch lines draw across each section as it arrives.\n\nBelow: three cloths rendered at their real weights and weaves (13 oz right-hand, 14.5 oz left-hand and 21 oz broken twill) with spec strips; a fit guide that compares two cuts side by side, morphing the leg from thigh to hem with the measurements alongside; a four-step made-to-order form (measurements, cloth, hardware, review) where choosing a cloth card carries into the form; the workshop process; care notes and a free-repairs panel.\n\nThe atelier, mills and figures are sample content. Every image on the page is generated, so there is nothing to license.",
  controls,
  source,
  markup,
  photos: PHOTOS,
  fonts: "family=Cormorant+Garamond:wght@500;600&family=Jost:wght@400;500;600",
  label: "Denim atelier",
  pageBackground: "#efe9dc",
  accessibility: `The hero cloth is decorative; "Wear it in" and "Fresh bolt" are buttons that announce what changed. The fit guide uses pressed toggle buttons and announces the new measurements; the made-to-order steps are buttons that move focus to each step's heading, and the review lists every choice in text. ${TEMPLATE_ACCESSIBILITY_BASE}`,
  tags: ["website", "template", "fashion", "denim", "made to order", "canvas", "interactive", "craft", "ecommerce"],
  price: { amountMinor: 6900, currency: "USD" },
  tone: "light",
  featured: true,
});
