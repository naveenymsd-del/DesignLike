import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/heft-type-hero";
import { markup } from "../engines/heft-type-hero";
import { makeEntry, SIGNATURE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "word", label: "Physical word (up to 8 letters)", type: "text", default: "HEFT", maxLength: 8 },
  { name: "headline", label: "Headline", type: "text", default: "Display type with real weight.", maxLength: 60 },
  { name: "brand", label: "Brand name", type: "text", default: "Caseroom", maxLength: 18 },
  { name: "cta", label: "Button label", type: "text", default: "Try the typefaces", maxLength: 24 },
  {
    name: "palette",
    label: "Ink set",
    type: "select",
    options: [
      { value: "foundry", label: "Foundry paper" },
      { value: "blueprint", label: "Blueprint" },
      { value: "night", label: "Night shift" },
    ],
    default: "foundry",
  },
  { name: "gravity", label: "Gravity", type: "range", min: 0.4, max: 2, step: 0.1, default: 1 },
];

export const entry = makeEntry({
  key: "heft-type-hero",
  name: "Heft type hero",
  component: "HeftTypeHero",
  group: "hero",
  summary: "A type-foundry hero whose display word is made of heavy physical letters: they drop, stack and lean, and you can grab one and throw it.",
  description:
    "Heft type turns the headline word into objects. The letters fall onto a composing table one after another, knock shoulders, rock and settle into a slightly crooked stack that still reads. Pick any letter up and it dangles from the exact point you grabbed; fling it and it tumbles across the table and into its neighbours.\n\nUnder the hood is a small verlet rigid-body solver written for this piece: four points per letter, SAT contacts resolved vertex-against-edge, friction against the table and between letters, and a soft pin for the grab so throws carry real momentum. The letter shapes are measured from the font, so any word up to eight letters works, and each letter takes its ink from the chosen set with a key-light highlight and a world-space shadow that stays put as it spins.\n\nAround it sits a disciplined foundry page: a brand mark, three links, a confident headline, one pressable pill button and two table tools (drop the type again, knock the table) that work from the keyboard too.",
  controls,
  source,
  markup,
  fonts: "family=Unbounded:wght@800&family=Instrument+Sans:wght@400;500;600",
  height: "100svh",
  minHeight: 620,
  label: "Introduction",
  pageBackground: "#ece5d6",
  accessibility: `The headline is a real h1 that includes the physical word as text; the canvas of letters is decorative and hidden from assistive tech. Everything you can do with the pointer has a button: drop the type again and knock the table, with the result announced politely. On touch screens a drag that starts on a letter picks it up, anywhere else the page scrolls. With reduced motion the letters are shown already settled, and the two buttons rearrange them instantly instead of animating. ${SIGNATURE_ACCESSIBILITY_BASE}`,
  tags: ["hero", "physics", "kinetic typography", "drag", "type foundry", "landing", "canvas"],
  tier: "premium",
  price: { amountMinor: 4900, currency: "USD" },
  featured: true,
  tone: "light",
});
