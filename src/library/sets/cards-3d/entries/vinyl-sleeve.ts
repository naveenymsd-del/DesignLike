import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/vinyl-sleeve";
import { CARD_ACCESSIBILITY_BASE, makeEntry } from "./_make";

export const controls: ControlDef[] = [
  { name: "title", label: "Album title", type: "text", default: "Low Tide Hours", maxLength: 28 },
  { name: "artist", label: "Artist", type: "text", default: "The Sample Quartet", maxLength: 32 },
  { name: "palette", label: "Sleeve palette", type: "select", options: [{ value: "bauhaus", label: "Bauhaus cream" }, { value: "tidal", label: "Tidal green" }, { value: "ember", label: "Ember" }], default: "bauhaus" },
  { name: "label", label: "Record label colour", type: "color", default: "#d9a441" },
  { name: "rpm", label: "Speed", type: "select", options: [{ value: "33", label: "33⅓ rpm" }, { value: "45", label: "45 rpm" }], default: "33" },
  { name: "sheen", label: "Groove sheen", type: "range", min: 0, max: 1, step: 0.05, default: 0.8 },
  { name: "seed", label: "Cover art seed", type: "range", min: 1, max: 40, step: 1, default: 7 },
];

export const entry = makeEntry({
  key: "vinyl-sleeve",
  name: "Vinyl sleeve",
  component: "VinylSleeve",
  group: "card",
  summary: "An LP on a record-shop shelf: hover and the disc slides out of its sleeve and spins up, grooves catching the light.",
  description:
    "Vinyl sleeve is a product card built like a real record. Hover it and the disc slides out of the sleeve on a spring, lands, and spins up to 33⅓ or 45 rpm with platter inertia; leave and it coasts down and slips back in.\n\nThe groove reflection is the detail that sells it: the anisotropic sheen stays fixed to the light while the record turns underneath, exactly like vinyl under a lamp, and it follows your pointer. The sleeve art is an original generative Bauhaus-style composition (change the seed for a new cover) with silkscreen misregistration, ring wear and scuffed edges.\n\nUse it for music releases, playlists, podcasts or any product that deserves a physical reveal.",
  controls,
  source,
  height: 480,
  pageBackground: "#1a1210",
  usage: "Render <VinylSleeve /> in any sized container. Title, artist, palette, label colour and speed are in OPTIONS; 'seed' picks the cover composition.",
  accessibility: `The record is a toggle button (aria-pressed) labelled with the album and artist. ${CARD_ACCESSIBILITY_BASE}`,
  tags: ["card", "vinyl", "music", "album", "hover", "generative", "spin"],
  tier: "premium",
  price: { amountMinor: 1400, currency: "USD" },
  tone: "dark",
});
