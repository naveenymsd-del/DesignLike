import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/glass-trail-dashboard";
import { markup } from "../engines/glass-trail-dashboard";
import { HERO_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "trail", label: "Trail name", type: "text", default: "Kestrel Coast Loop", maxLength: 32 },
  { name: "region", label: "Region line", type: "text", default: "North shore · moderate · loop", maxLength: 40 },
  { name: "accent", label: "Accent", type: "color", default: "#ffb37a" },
  {
    name: "sky",
    label: "Time of day",
    type: "select",
    options: [
      { value: "dusk", label: "Dusk" },
      { value: "blue", label: "Blue hour" },
      { value: "golden", label: "Golden hour" },
    ],
    default: "dusk",
  },
  { name: "glass", label: "Glass frost", type: "range", min: 0, max: 1, step: 0.05, default: 0.45 },
  {
    name: "units",
    label: "Units",
    type: "select",
    options: [
      { value: "km", label: "Metric" },
      { value: "mi", label: "Imperial" },
    ],
    default: "km",
  },
  { name: "motion", label: "Animation intensity", type: "range", min: 0, max: 1.5, step: 0.05, default: 1 },
];

export const entry = makeEntry({
  key: "glass-trail-dashboard",
  name: "Glass trail dashboard",
  component: "GlassTrailDashboard",
  group: "dashboard",
  summary: "A frosted-glass trail detail dashboard over a painted dusk coast: photo carousel, count-up stats, a drawn elevation chart and a profile card.",
  description:
    "Glass trail dashboard is the detail screen of an outdoors app, laid out as frosted glass panels floating over a painted coastline at dusk. The landscape behind is drawn live: a sky with a low sun, a glinting sea and five ridges in atmospheric perspective that drift slowly and shift in parallax with the pointer, so the glass always has something to blur.\n\nA large media card holds a three-stop carousel of painted views with sliding dots and arrows. The detail panel has the trail name, a stat trio with line icons that count up, a short description, two actions and a favourite toggle that fills with your accent. The elevation chart draws its line in and fills underneath; hover anywhere or use the arrow keys to read distance and height at each point. A profile card shows a sample walker's totals and a week of activity bars.\n\nTime of day, frost, accent and metric or imperial units are controls. Every name, figure and route is sample data and labelled as such.",
  controls,
  source,
  markup,
  three: false,
  fonts: "family=Inter+Tight:wght@400;500;600&family=Geist+Mono:wght@500",
  height: "max(720px, 100svh)",
  minHeight: 720,
  label: "Trail details",
  pageBackground: "#1d2b4a",
  accessibility: `Panels are labelled regions; the carousel dots, arrows and favourite toggle are buttons with names and states. The chart is focusable: arrow keys move the readout, which is announced in a polite live region. Glass panels keep text above 4.5:1 on the darkest and lightest parts of the sky. ${HERO_ACCESSIBILITY_BASE}`,
  tags: ["dashboard", "glassmorphism", "outdoors", "chart", "carousel", "landscape", "count-up"],
  tier: "premium",
  price: { amountMinor: 3900, currency: "USD" },
  tone: "dark",
  featured: true,
});
