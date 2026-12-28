// Converts the raw OSM JSON into public/city.glb (every building, merged) and public/streets.json (roads + rail).
// Projection: metres around the landmark. x = east, z = south, y = up.
// Height: height tag, else building:levels x 3.4 m, else a deterministic 6-24 m estimate from the building id
// (larger footprints a little taller). Courtyards stay as holes; footprints under 4 m2 are skipped.
// Every vertex carries the building index and height, so shaders can treat each building separately.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

// GLTFExporter uses FileReader for binary output; Node has Blob but no FileReader.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) { blob.arrayBuffer().then((b) => { this.result = b; this.onloadend?.(); }); }
  readAsDataURL(blob) { blob.arrayBuffer().then((b) => { this.result = "data:application/octet-stream;base64," + Buffer.from(b).toString("base64"); this.onloadend?.(); }); }
};

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const cfg = JSON.parse(readFileSync(join(root, "area.json"), "utf8"));
const raw = JSON.parse(readFileSync(join(root, "data", "raw", `${cfg.slug}.json`), "utf8"));
const LAT0 = cfg.landmark.lat, LON0 = cfg.landmark.lon;
const R = 6378137;
const mx = (lon) => ((lon - LON0) * Math.PI / 180) * R * Math.cos(LAT0 * Math.PI / 180);
const mn = (lat) => ((lat - LAT0) * Math.PI / 180) * R; // metres north
const P = (g) => [mx(g.lon), mn(g.lat)]; // [east, north]

const area = (ring) => { let a = 0; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += (ring[j][0] - ring[i][0]) * (ring[j][1] + ring[i][1]); return a / 2; };
const hash = (id) => { let h = (id * 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const inside = (pt, ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c; } return c; };
const clean = (ring) => { const r = ring.slice(); if (r.length > 1 && r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1]) r.pop(); return r; };

// Join relation member ways into closed rings.
function rings(members, role) {
  const segs = members.filter((m) => m.type === "way" && (m.role || "outer") === role && m.geometry).map((m) => m.geometry.map(P));
  const out = [];
  while (segs.length) {
    let ring = segs.shift();
    let guard = 0;
    while (guard++ < 500) {
      const a = ring[0], b = ring[ring.length - 1];
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01) break;
      const k = segs.findIndex((s) => Math.hypot(s[0][0] - b[0], s[0][1] - b[1]) < 0.01 || Math.hypot(s[s.length - 1][0] - b[0], s[s.length - 1][1] - b[1]) < 0.01);
      if (k < 0) break;
      let s = segs.splice(k, 1)[0];
      if (Math.hypot(s[0][0] - b[0], s[0][1] - b[1]) >= 0.01) s = s.reverse();
      ring = ring.concat(s.slice(1));
    }
    out.push(clean(ring));
  }
  return out;
}

const buildings = [];
for (const el of raw.elements) {
  if (!el.tags?.building) continue;
  let polys = [];
  if (el.type === "way" && el.geometry) polys = [{ outer: clean(el.geometry.map(P)), holes: [] }];
  else if (el.type === "relation") {
    const outers = rings(el.members, "outer"), inners = rings(el.members, "inner");
    polys = outers.map((o) => ({ outer: o, holes: inners.filter((h) => inside(h[0], o)) }));
  }
  for (const p of polys) {
    if (p.outer.length < 3) continue;
    const fp = Math.abs(area(p.outer)) - p.holes.reduce((s, h) => s + Math.abs(area(h)), 0);
    if (fp < 4) continue;
    const t = el.tags;
    let h = parseFloat(t.height), src = "height";
    if (!(h > 0)) { h = (parseFloat(t["building:levels"]) || 0) * 3.4; src = "levels"; }
    if (!(h > 0)) { h = 6 + hash(el.id) * 18 * (0.55 + 0.45 * Math.min(1, fp / 2500)) + Math.min(8, fp / 900); h = Math.min(24 + Math.min(8, fp / 900), h); src = "estimate"; }
    const fl = cfg.floorEstimates?.[t.name];
    if (typeof fl === "number") { h = fl * 3.6; src = "floor estimate"; }
    buildings.push({ id: el.id, name: t.name ?? null, outer: p.outer, holes: p.holes, h, src, fp });
  }
}

// Landmark: the building that contains the landmark point (override its height if area.json gives one).
const lm = buildings.find((b) => inside([0, 0], b.outer)) ?? buildings.reduce((best, b) => { const c = b.outer.reduce((s, q) => [s[0] + q[0] / b.outer.length, s[1] + q[1] / b.outer.length], [0, 0]); const d = Math.hypot(c[0], c[1]); return !best || d < best.d ? { ...b, d } : best; }, null);
if (lm && cfg.landmark.height) { const b = buildings.find((x) => x.id === lm.id); b.h = cfg.landmark.height; b.src = "landmark override"; }

const geos = [];
buildings.forEach((b, i) => {
  const ring = area(b.outer) < 0 ? b.outer.slice().reverse() : b.outer; // shapes want CCW outers
  const shape = new THREE.Shape(ring.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const hole of b.holes) shape.holes.push(new THREE.Path((area(hole) > 0 ? hole.slice().reverse() : hole).map(([x, y]) => new THREE.Vector2(x, y))));
  const g = new THREE.ExtrudeGeometry(shape, { depth: b.h, bevelEnabled: false, curveSegments: 1 });
  g.rotateX(-Math.PI / 2); // (east, north, up) -> (x east, y up, z south)
  g.deleteAttribute("uv");
  const n = g.attributes.position.count;
  g.setAttribute("_building", new THREE.BufferAttribute(new Float32Array(n).fill(i), 1));
  g.setAttribute("_height", new THREE.BufferAttribute(new Float32Array(n).fill(b.h), 1));
  geos.push(g.toNonIndexed ? (g.index ? g.toNonIndexed() : g) : g);
});
const merged = mergeGeometries(geos, false);
merged.computeVertexNormals();
const mesh = new THREE.Mesh(merged, new THREE.MeshStandardMaterial({ color: 0x888888 }));
mesh.name = "city";
const scene = new THREE.Scene();
scene.add(mesh);
mkdirSync(join(root, "public"), { recursive: true });
const glb = await new Promise((res, rej) => new GLTFExporter().parse(scene, res, rej, { binary: true }));
writeFileSync(join(root, "public", "city.glb"), Buffer.from(glb));

// Streets
const ROAD_W = { motorway: 22, trunk: 20, primary: 16, secondary: 13, tertiary: 10, residential: 7, unclassified: 7, service: 5, living_street: 6, primary_link: 8, secondary_link: 7, tertiary_link: 6, trunk_link: 8, footway: 2.5, path: 2, pedestrian: 6, cycleway: 2.5, steps: 2 };
const roads = raw.elements.filter((e) => e.tags?.highway && e.geometry).map((e) => ({ id: e.id, kind: e.tags.highway, name: e.tags.name ?? null, oneway: e.tags.oneway === "yes", lanes: parseInt(e.tags.lanes) || null, width: ROAD_W[e.tags.highway] ?? 5, pts: e.geometry.map((g) => { const [x, nn] = P(g); return [+x.toFixed(2), +(-nn).toFixed(2)]; }) }));
const rail = raw.elements.filter((e) => e.tags?.railway && e.geometry).map((e) => ({ id: e.id, kind: e.tags.railway, name: e.tags.name ?? null, bridge: e.tags.bridge === "yes" || e.tags.layer > 0, pts: e.geometry.map((g) => { const [x, nn] = P(g); return [+x.toFixed(2), +(-nn).toFixed(2)]; }) }));
const meta = {
  place: cfg.place, landmark: { ...cfg.landmark, buildingIndex: lm ? buildings.findIndex((b) => b.id === lm.id) : -1, osmId: lm?.id ?? null },
  bbox: cfg.bbox, buildings: buildings.length,
  heights: { tag: buildings.filter((b) => b.src === "height").length, levels: buildings.filter((b) => b.src === "levels").length, floorEstimate: buildings.filter((b) => b.src === "floor estimate").length, estimate: buildings.filter((b) => b.src === "estimate").length },
  extent: (() => { const xs = buildings.flatMap((b) => b.outer.map((p) => p[0])), ys = buildings.flatMap((b) => b.outer.map((p) => -p[1])); return { minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...ys), maxZ: Math.max(...ys) }; })(),
  named: buildings.map((b, i) => b.name ? { i, name: b.name, h: +b.h.toFixed(1), c: b.outer.reduce((s, q) => [s[0] + q[0] / b.outer.length, s[1] - q[1] / b.outer.length], [0, 0]).map((v) => +v.toFixed(1)) } : null).filter(Boolean),
};
writeFileSync(join(root, "public", "streets.json"), JSON.stringify({ meta, roads, rail }));
// footprints for the camera path check and for placing people (x east, z south)
mkdirSync(join(root, "data"), { recursive: true });
writeFileSync(join(root, "data", "footprints.json"), JSON.stringify(buildings.map((b) => ({ h: +b.h.toFixed(2), outer: b.outer.map(([x, n]) => [+x.toFixed(2), +(-n).toFixed(2)]) }))));
console.log(`buildings ${buildings.length}, vertices ${merged.attributes.position.count}, glb ${(glb.byteLength / 1024).toFixed(0)} KB`);
console.log("heights:", meta.heights, "landmark:", lm?.name, lm?.id, lm?.h?.toFixed(1), "extent:", meta.extent);
