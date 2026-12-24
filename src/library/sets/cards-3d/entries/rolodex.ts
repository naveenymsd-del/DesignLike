import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/rolodex";
import { CARD_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "set", label: "Cards", type: "select", options: [{ value: "contacts", label: "Contacts" }, { value: "recipes", label: "Recipes" }], default: "contacts" },
  { name: "paper", label: "Card stock", type: "color", default: "#fbf6e9" },
  { name: "tab", label: "Tab colour", type: "color", default: "#c4553a" },
  { name: "count", label: "Number of cards", type: "range", min: 12, max: 26, step: 1, default: 20 },
  { name: "open", label: "Gap openness", type: "range", min: 0, max: 1, step: 0.05, default: 0.5 },
  { name: "glide", label: "Glide", type: "range", min: 0, max: 1, step: 0.05, default: 0.6 },
];

export const entry = makeEntry({
  key: "rolodex",
  name: "Rolodex",
  component: "Rolodex",
  group: "card",
  summary: "A desk rolodex: scroll or drag and the cards flip over the drum, bunching and falling open like the real thing.",
  description:
    "Rolodex is a card list on a rotating drum, built with real CSS 3D perspective. The cards ride the rails and lean on each other: around the card you're reading the deck falls open, and further away the cards bunch up, exactly as gravity arranges a real rolodex.\n\nScroll or drag to spin the drum with inertia; it settles on the nearest card with a spring. Every card has a coloured index tab, ruled card stock, a handwritten note and die-cut rail notches. Comes with a contacts deck and a recipes deck, all clearly sample content.\n\nUse it for team directories, contact pages, recipe collections or any list that deserves to be browsed rather than scrolled.",
  controls,
  source,
  height: 480,
  pageBackground: "#b8c4b2",
  usage: "Render <Rolodex /> in any sized container. Replace the CONTACTS or RECIPES arrays in the component with your own data.",
  accessibility: `The rolodex is a focusable group: arrow keys flip cards and the current card is announced in a polite live region. ${CARD_ACCESSIBILITY_BASE}`,
  tags: ["card", "rolodex", "3d", "list", "drag", "inertia", "directory"],
  tier: "free",
  tone: "light",
});
