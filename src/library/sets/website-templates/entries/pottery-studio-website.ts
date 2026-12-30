import type { ControlDef, LibraryEntry } from "@/types/catalog";
import * as source from "../sources/pottery-studio-website";
import { markup, PHOTOS } from "../engines/pottery-studio-website";
import { makeEntry, TEMPLATE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "brand", label: "Studio name", type: "text", default: "Marl Studio", maxLength: 22 },
  { name: "headline", label: "Headline", type: "text", default: "Thrown on the wheel, dipped by hand, fired for fourteen hours.", maxLength: 80 },
  {
    name: "glaze",
    label: "First glaze",
    type: "select",
    default: "celadon",
    options: [
      { value: "celadon", label: "Celadon" },
      { value: "tenmoku", label: "Tenmoku" },
      { value: "shino", label: "Shino" },
      { value: "ash", label: "Wood ash" },
    ],
  },
  {
    name: "form",
    label: "Pot on the wheel",
    type: "select",
    default: "vase",
    options: [
      { value: "vase", label: "Tall vase" },
      { value: "bottle", label: "Bottle" },
      { value: "jar", label: "Moon jar" },
    ],
  },
  { name: "spin", label: "Wheel turning", type: "toggle", default: true },
];

const base = makeEntry({
  key: "pottery-studio-website",
  name: "Pottery studio website",
  component: "PotteryStudioWebsite",
  summary: "A stoneware studio whose hero is a thrown pot turning on the wheel: pick a test tile and it is dipped in a new glaze that pools, breaks and runs.",
  description:
    "A complete one-page site for a ceramics studio, a maker or a craft school, in kiln-smoke charcoal, slip grey and stone, set in Newsreader and Inter Tight. There are no photos: the hero is a thrown stoneware pot on a potter's wheel, built in code with three.js. The pot has spiral throwing rings, a slightly uneven wall and rim, a trimmed foot and a soft contact shadow on the cast wheel head, lit by a softbox studio so the glaze carries real reflections.\n\nThe glaze is worked out per pixel: it pools dark in the grooves, breaks pale or rusty over the rim and the ridges, gathers into runs and stops in a dripping line above the raw, flame-toasted clay. Four test tiles (celadon, tenmoku, shino and wood ash) dip the pot: the bath climbs the wall, drains, and the new glaze stays wet and glossy for a moment while the wheel slows and picks up again.\n\nBelow: the making process beside a sample firing curve that draws itself, a shop of six one-off pieces rendered by the same scene (with a working sample bag), three classes whose buttons preselect the booking form, and a visit section with hours and a hold-a-place form. The studio, pots, prices and address are sample content.",
  controls,
  source,
  markup,
  photos: PHOTOS,
  fonts: "family=Inter+Tight:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,300;0,6..72,400;1,6..72,300",
  label: "Pottery studio",
  pageBackground: "#E8E5DF",
  accessibility: `The 3D pot and the shop renders are decorative and hidden from screen readers; each shop piece is described in text. The glaze tiles are toggle buttons in a labelled group, and a live region announces the glaze you dip. Add to bag buttons are toggles that report the bag in a status line. prefers-reduced-motion stops the wheel and swaps glazes without the dip. Without WebGL, shaded silhouettes stand in for the pots. ${TEMPLATE_ACCESSIBILITY_BASE}`,
  tags: ["website", "template", "ceramics", "pottery", "craft", "three.js", "3d", "shop", "classes", "interactive"],
  price: { amountMinor: 6900, currency: "USD" },
  tone: "dark",
  featured: true,
  notes: "Needs WebGL for the 3D pot; without it the page shows shaded silhouettes. The HTML file loads three.js 0.188 from jsDelivr as an ES module; the React file imports it from the three package.",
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
  dependencies: [{ name: "three", version: "^0.188.0", why: "WebGL renderer, shadows and the lathe-built pots." }],
  install: ["npm install three", "npm install -D @types/three"],
};
