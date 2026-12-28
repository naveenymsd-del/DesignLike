// Downloads OpenStreetMap buildings, roads and rail for the film area through the Overpass API.
// Saves raw JSON in data/raw and never re-downloads a file that already exists.
import { existsSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(readFileSync(join(here, "..", "area.json"), "utf8"));
const [s, w, n, e] = cfg.bbox;
const out = join(here, "..", "data", "raw", `${cfg.slug}.json`);
mkdirSync(dirname(out), { recursive: true });

if (existsSync(out)) {
  console.log("already downloaded:", out);
} else {
  const q = `[out:json][timeout:180];
(
  way["building"](${s},${w},${n},${e});
  relation["building"](${s},${w},${n},${e});
  way["highway"](${s},${w},${n},${e});
  way["railway"~"^(rail|subway|light_rail)$"](${s},${w},${n},${e});
);
out body geom;`;
  const endpoints = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
  let ok = false;
  for (let attempt = 0; attempt < 6 && !ok; attempt++) {
    const url = endpoints[attempt % endpoints.length];
    try {
      const res = await fetch(url, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "designlike-city-film/1.0" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      writeFileSync(out, await res.text());
      ok = true;
    } catch (err) {
      console.log(`server busy (${err.message}), waiting 30 s…`);
      await new Promise((r) => setTimeout(r, 30000));
    }
  }
  if (!ok) throw new Error("Overpass download failed");
}

const data = JSON.parse(readFileSync(out, "utf8"));
const els = data.elements;
const b = els.filter((x) => x.tags?.building);
const withH = b.filter((x) => x.tags.height || x.tags["building:levels"]);
const realH = b.filter((x) => x.tags.height);
const hOf = (x) => parseFloat(x.tags.height) || (parseFloat(x.tags["building:levels"]) || 0) * 3.4;
console.log(`buildings: ${b.length} (ways ${b.filter((x) => x.type === "way").length}, relations ${b.filter((x) => x.type === "relation").length})`);
console.log(`with height tag: ${realH.length}; with height or levels: ${withH.length}`);
console.log(`roads: ${els.filter((x) => x.tags?.highway).length}; rail: ${els.filter((x) => x.tags?.railway).length}`);
console.log("tallest:");
for (const x of [...withH].sort((a, c) => hOf(c) - hOf(a)).slice(0, 12)) console.log(`  ${hOf(x).toFixed(0)} m  ${x.tags.name ?? "(unnamed)"}  #${x.id}`);
console.log("named:", b.filter((x) => x.tags.name).map((x) => x.tags.name).join(" | "));
