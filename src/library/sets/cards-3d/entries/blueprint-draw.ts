import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/blueprint-draw";
import { CARD_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "subject", label: "Drawing", type: "select", options: [{ value: "camera", label: "Rangefinder camera" }, { value: "lamp", label: "Desk lamp" }], default: "camera" },
  { name: "paper", label: "Blueprint paper", type: "color", default: "#1f4f8a" },
  { name: "ink", label: "Line colour", type: "color", default: "#e6f1ff" },
  { name: "accent", label: "Flood colour", type: "color", default: "#c8653c" },
  { name: "speed", label: "Drawing speed", type: "range", min: 0.4, max: 2, step: 0.1, default: 1 },
  { name: "title", label: "Title block", type: "text", default: "Model R-7 rangefinder", maxLength: 26 },
  { name: "grid", label: "Grid", type: "toggle", default: true },
];

export const entry = makeEntry({
  key: "blueprint-draw",
  name: "Blueprint draw",
  component: "BlueprintDraw",
  group: "card",
  summary: "A blueprint pinned to a drafting table that draws itself in pale line-work, dimensions and all, then floods with colour.",
  description:
    "Blueprint draw turns a product illustration into a drafting-table moment. A pen nib traces the drawing line by line on textured blueprint paper; dimension lines, callouts and the title block are added like a draughtsman would; then colour floods in from the centre with a wet, uneven watercolour edge.\n\nTwo original subjects are included, a rangefinder camera and an articulated desk lamp, drawn as SVG paths so they stay razor sharp. Paper, line and flood colours are yours, and the grid can be turned off.\n\nUse it to introduce a product, explain how something is made, or as the hero card of an engineering, architecture or craft brand. Click the sheet to redraw it.",
  controls,
  source,
  height: 480,
  pageBackground: "#d3c8b4",
  usage: "Render <BlueprintDraw /> in any sized container. Pick the drawing, colours, speed and title block text in OPTIONS.",
  accessibility: `The sheet is a button labelled with the drawing and title; pressing it redraws. ${CARD_ACCESSIBILITY_BASE}`,
  tags: ["card", "blueprint", "svg", "line-drawing", "illustration", "draw-on", "engineering"],
  tier: "free",
  tone: "light",
});
