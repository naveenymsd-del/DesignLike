import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/boarding-pass";
import { CARD_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "airline", label: "Airline name", type: "text", default: "Northwind Air", maxLength: 24 },
  { name: "from", label: "From (airport code)", type: "text", default: "LIS", maxLength: 3 },
  { name: "to", label: "To (airport code)", type: "text", default: "KEF", maxLength: 3 },
  { name: "passenger", label: "Passenger", type: "text", default: "Alex Sample", maxLength: 22 },
  { name: "accent", label: "Livery colour", type: "color", default: "#c2412d" },
  { name: "paper", label: "Card stock", type: "color", default: "#fbf8f1" },
  { name: "code", label: "Stub code", type: "select", options: [{ value: "qr", label: "QR matrix" }, { value: "barcode", label: "Stacked barcode" }], default: "qr" },
];

export const entry = makeEntry({
  key: "boarding-pass",
  name: "Boarding pass",
  component: "BoardingPass",
  group: "card",
  summary: "A paper boarding pass whose perforated stub tears off on click and flutters away with paper physics.",
  description:
    "Boarding pass is a ticket card with a perforated stub you can actually tear. Click the stub and the tear runs down the perforation, the stub pivots on its last fibres, then falls free with heavy air drag, fluttering about its long axis as paper does. Both halves keep a matching jagged edge, and a 'Reprint stub' button brings it back.\n\nThe pass is printed on textured card stock with die-cut notches, a livery band, the route in large display type and a procedurally drawn QR-style matrix or stacked barcode on the stub. Every flight detail is plainly sample content.\n\nUse it for event tickets, travel bookings, conference badges, or as a playful confirmation step ('your seat is booked').",
  controls,
  source,
  height: 440,
  pageBackground: "#dcd8cf",
  usage: "Render <BoardingPass /> in any sized container. Route, passenger, livery colour and stub code live in OPTIONS. The QR matrix is decorative, not scannable.",
  accessibility: `The stub is a button labelled with the route; 'Reprint stub' is a button too. ${CARD_ACCESSIBILITY_BASE}`,
  tags: ["card", "ticket", "boarding-pass", "travel", "physics", "tear", "paper"],
  tier: "premium",
  price: { amountMinor: 1200, currency: "USD" },
  tone: "light",
});
