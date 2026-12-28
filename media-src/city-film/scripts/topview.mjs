// Draws a north-up top view (SVG -> PNG via ffmpeg) of buildings, roads and rail to compare with openstreetmap.org.
import { readFileSync, writeFileSync } from "node:fs";

const raw = JSON.parse(readFileSync("data/raw/hitec-city.json", "utf8"));
const cfg = JSON.parse(readFileSync("area.json", "utf8"));
const st = JSON.parse(readFileSync("public/streets.json", "utf8"));
const LAT0 = cfg.landmark.lat, LON0 = cfg.landmark.lon, R = 6378137;
const P = (g) => [((g.lon - LON0) * Math.PI / 180) * R * Math.cos(LAT0 * Math.PI / 180), -((g.lat - LAT0) * Math.PI / 180) * R];
const S = 1.1, W = 1600, O = 800;
const xy = ([x, z]) => `${(O + x * S).toFixed(1)},${(O + z * S).toFixed(1)}`;
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}" viewBox="0 0 ${W} ${W}"><rect width="100%" height="100%" fill="#0d1220"/>`;
for (const r of st.roads) svg += `<polyline points="${r.pts.map(xy).join(" ")}" fill="none" stroke="#3a4560" stroke-width="${Math.max(1, r.width * S * 0.5)}" stroke-linecap="round"/>`;
for (const r of st.rail) svg += `<polyline points="${r.pts.map(xy).join(" ")}" fill="none" stroke="#c06030" stroke-width="3" stroke-dasharray="6 4"/>`;
for (const el of raw.elements) {
  if (!el.tags?.building || el.type !== "way" || !el.geometry) continue;
  const lm = el.id === st.meta.landmark.osmId;
  svg += `<polygon points="${el.geometry.map(P).map(xy).join(" ")}" fill="${lm ? "#26e0ff" : "#8a93a8"}" fill-opacity="0.85"/>`;
}
for (const n of st.meta.named) svg += `<text x="${O + n.c[0] * S}" y="${O + n.c[1] * S}" font-size="11" fill="#ffd27a" font-family="Arial">${n.name.replace(/&/g, "&amp;").slice(0, 26)}</text>`;
svg += `<circle cx="${O}" cy="${O}" r="5" fill="#ff3070"/><text x="20" y="40" font-size="22" fill="#fff" font-family="Arial">N ↑  ${cfg.place}</text></svg>`;
writeFileSync("out/topview.svg", svg);

console.log("out/topview.png");
