import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/afterhours-city-website";
import { markup, PHOTOS } from "../engines/afterhours-city-website";
import { makeEntry, TEMPLATE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "title", label: "Title", type: "text", default: "AFTERHOURS", maxLength: 14 },
  { name: "hint", label: "Hint", type: "text", default: "Drag to turn the city.\nOne turn is one day.", maxLength: 80 },
  { name: "accent", label: "Accent", type: "color", default: "#F7B21A" },
];

export const entry = makeEntry({
  key: "afterhours-city-website",
  name: "Afterhours city guide",
  component: "AfterhoursCityWebsite",
  summary: "A city guide whose map is a toy: one block of a city that builds itself, and turning it is the clock.",
  description:
    "A one-screen city guide for a hotel, a festival, a venue group or a neighbourhood. Instead of a flat map with pins, one cut block of a city floats on a flat page colour like a slice of cake, with layered earth down its sides and a river cut along one edge. Everything is generated in code from a fixed seed: about three hundred buildings with setbacks, roof slabs and water tanks, a park with a pond and a hundred trees, a suspension bridge, street trees, lamps and cabs.\n\nOn load the city builds itself. The block slides up, the buildings rise out of their lots from the edges inward and the tallest towers shoot up last, straight through the giant title. Drag the city to turn it, and the turn is the clock: one full turn is one day. The sunlight, the page colour and the windows all follow the hour, and the windows come on one by one at dusk until the city sits lit in a blue night.\n\nHover a district and its lights come on while the rest dims. Click it and the camera turns the city to that place's hour, then dives down to a low drone view over its street and opens a card with the place, the hour and three tips. Next flies on to the following place; Back to the city flies out again.\n\nRename the five places, their hours and tips to your own venues. The places and copy are sample content.",
  controls,
  source,
  markup,
  photos: PHOTOS,
  fonts: "family=Archivo:wdth,wght@62..125,600..800&family=Figtree:wght@400;500;600",
  label: "City guide",
  pageBackground: "#5F7F9C",
  accessibility: `The city is a slider: focus it and the left and right arrow keys step the hour, and its value reads out as the time. Each place label is a real button that flies to the place; the place card takes focus when it opens, and Escape or Back to the city returns. With reduced motion the city appears already built at 8 PM, never drifts, and the flights are short. ${TEMPLATE_ACCESSIBILITY_BASE}`,
  tags: ["website", "template", "city", "map", "three.js", "3d", "interactive", "hotel", "festival", "travel"],
  price: { amountMinor: 6900, currency: "USD" },
  tone: "dark",
  featured: true,
  notes: "Needs WebGL. three.js 0.188 loads at runtime as an ES module from cdn.jsdelivr.net; self-host it if your CSP blocks that host. Without WebGL the page shows the title and a short note.",
});
