// Slims the HITEC City OpenStreetMap data from the city film for the live
// three.js hero (src/library/sets/cards-3d/engines/hitec-city-live-hero.ts).
//
//   node scripts/slim-city-data.mjs
//
// Reads (never edits) media-src/city-film/data/footprints.json and
// media-src/city-film/public/streets.json, rounds coordinates to 0.1 m, drops
// fields and road kinds the hero never draws, and writes
// public/media/city/hitec-footprints.json and public/media/city/hitec-streets.json.
// Coordinates are metres around Cyber Towers: x east, z south.
// Map data © OpenStreetMap contributors (ODbL). Most building heights are estimates.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "media-src", "city-film");
const out = join(root, "public", "media", "city");
mkdirSync(out, { recursive: true });

const r1 = (v) => Math.round(v * 10) / 10;
const pts = (list) => list.map(([x, z]) => [r1(x), r1(z)]);

const footprints = JSON.parse(readFileSync(join(src, "data", "footprints.json"), "utf8"));
const slimFoot = footprints.map((b) => ({ h: r1(b.h), outer: pts(b.outer) }));

const streets = JSON.parse(readFileSync(join(src, "public", "streets.json"), "utf8"));
const DRAWN = new Set(["motorway", "trunk", "primary", "secondary", "tertiary", "residential", "unclassified", "living_street", "primary_link", "secondary_link", "tertiary_link", "trunk_link", "pedestrian"]);
const roads = streets.roads
  .filter((r) => DRAWN.has(r.kind) && r.pts.length >= 2)
  .map((r) => ({ kind: r.kind, oneway: Boolean(r.oneway), width: r1(r.width), pts: pts(r.pts) }));
const rail = streets.rail.filter((r) => r.pts.length > 4).map((r) => ({ bridge: Boolean(r.bridge), pts: pts(r.pts) }));
const lm = streets.meta.landmark;
const slimStreets = {
  meta: {
    place: streets.meta.place,
    credit: "Map data © OpenStreetMap contributors (ODbL). Building heights are mostly estimates.",
    landmark: { name: lm.name, buildingIndex: lm.buildingIndex, height: lm.height },
    buildings: slimFoot.length,
    heights: streets.meta.heights,
  },
  roads,
  rail,
};

writeFileSync(join(out, "hitec-footprints.json"), JSON.stringify(slimFoot));
writeFileSync(join(out, "hitec-streets.json"), JSON.stringify(slimStreets));
console.log(`footprints: ${slimFoot.length} buildings, streets: ${roads.length} roads, ${rail.length} rail`);
