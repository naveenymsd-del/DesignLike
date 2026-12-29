import type { ControlDef, LibraryEntry } from "@/types/catalog";
import * as source from "../sources/span-house-website";
import { markup, PHOTOS } from "../engines/span-house-website";
import { makeEntry, TEMPLATE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "brand", label: "House name", type: "text", default: "Span House", maxLength: 18 },
  { name: "headline", label: "Headline", type: "text", default: "A house of five gardens, under a single concrete span", maxLength: 80 },
  { name: "water", label: "Pool colour", type: "color", default: "#4E9E96" },
  { name: "sway", label: "Idle sway", type: "toggle", default: true },
];

const base = makeEntry({
  key: "span-house-website",
  name: "Span House architecture website",
  component: "SpanHouseWebsite",
  summary: "An architect's model on paper: drag to turn it, then scroll to fall through the round opening in its concrete span and land by the pool.",
  description:
    "A one-screen site for an architecture studio, a residence or a property launch, shown as a pale architect's model floating on paper. Everything is built in code with three.js: a rough-edged island with banded rock sides, a round pool, five curved garden terraces with dark glass and mullions, about 900 shrubs, and one parabolic concrete span with a 20 m round opening at its crown.\n\nAt the first stop you drag to turn the model, with three margin notes tethered to it by ink leader lines. Scroll and the camera rises over the span, looks straight down through the opening, falls through it and tilts up, landing low in front of the pool with the terraces ahead and the span framing the view. The wheel scrubs smoothly both ways; arrow keys, Page Up and Page Down, Home and End, the menu and the #model, #oculus and #span links move between the three stops.\n\nSoft shadows and a screen-space ambient occlusion pass give it the look of a photographed model, and the paper is exactly the page colour because the 3D draws on a transparent canvas. The house and its figures are sample content; there are no photos to license.",
  controls,
  source,
  markup,
  photos: PHOTOS,
  fonts: "family=Jost:wght@400;500",
  label: "Span House",
  pageBackground: "#ECE6DA",
  accessibility: `The 3D model is decorative and hidden from screen readers; each stop has its own heading and text, and a live region names the stop you arrive at. The scroll box is focusable: arrow keys, Page Up and Page Down, Home and End move between stops, and Left and Right turn the model. prefers-reduced-motion removes the idle sway and the scroll smoothing and cuts between stops with a short text cross-fade. Under 900 px wide it shows the headline on paper instead of the 3D. ${TEMPLATE_ACCESSIBILITY_BASE}`,
  tags: ["website", "template", "architecture", "real estate", "three.js", "3d", "scroll", "interactive", "model"],
  price: { amountMinor: 7900, currency: "USD" },
  tone: "light",
  featured: true,
  notes: "Needs WebGL 2. The HTML file loads three.js 0.188 from jsDelivr as an ES module; the React file imports it from the three package. Desktop first: under 900 px wide the page shows a still text version.",
});

/** The React file imports three from npm and passes it to mount(); the HTML file loads it from jsDelivr. */
export const entry: LibraryEntry = {
  ...base,
  generate: (values) => {
    const out = base.generate(values);
    return {
      ...out,
      react: out.react
        .replace('import { useEffect, useRef, type CSSProperties } from "react";', 'import { useEffect, useRef, type CSSProperties } from "react";\nimport type * as T from "three";')
        .replace("return mount(root, OPTIONS);", 'return mount(root, OPTIONS, () => import("three"));'),
    };
  },
  dependencies: [{ name: "three", version: "^0.188.0", why: "WebGL renderer, shadows and geometry for the model." }],
  install: ["npm install three", "npm install -D @types/three"],
};
