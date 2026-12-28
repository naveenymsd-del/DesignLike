/**
 * HITEC City live hero: the real HITEC City district of Hyderabad at night,
 * extruded in the browser from OpenStreetMap footprints and streets.
 *
 * Media: everything is read from `mediaBase` (default "/media"):
 * city/hitec-footprints.json (building outlines in metres around Cyber Towers,
 * x east, z south, with heights), city/hitec-streets.json (roads and the metro)
 * and, only when the flythrough dialog is opened, films/hitec-city-film-720.mp4
 * with films/hitec-city-film-poster.webp.
 * Map data © OpenStreetMap contributors (ODbL); most building heights are estimates.
 */
import type * as T from "three";
import { createStage, type ThreeNS } from "./_kit3d";
import { addStyle, fontStack, grainImage, hexRgb, seeded } from "./_kit";

export interface Opts {
  accent: string;
  headline: string;
  cta: string;
  scan: boolean;
  heat: boolean;
  speed: number;
  film: boolean;
  mediaBase: string;
  card: boolean;
}

export function backdrop(o: Opts): string {
  return `radial-gradient(70% 60% at 62% 58%, #16213a 0%, #0a1224 55%, #060a16 100%), ${o.accent}`;
}

interface Footprint {
  h: number;
  outer: [number, number][];
}
interface Road {
  kind: string;
  oneway: boolean;
  width: number;
  pts: [number, number][];
}
interface Rail {
  bridge: boolean;
  pts: [number, number][];
}
interface Streets {
  meta: { place: string; landmark: { name: string; buildingIndex: number; height: number }; buildings: number };
  roads: Road[];
  rail: Rail[];
}
interface CityData {
  footprints: Footprint[];
  streets: Streets;
}

/** Joins a data folder (site path, ./relative or https URL) and a file name; "" when the folder isn't safe. */
function dataUrl(base: string, file: string): string {
  const b = base.trim().replace(/\/+$/, "");
  if (!b) return file;
  if (/^https:\/\/[^\s"'<>]+$/i.test(b) || /^(\/(?!\/)|\.\.?\/)[^\s"'<>:]*$/.test(b)) return `${b}/${file}`;
  return "";
}

const cityCache = new Map<string, Promise<CityData>>();

function loadCity(base: string): Promise<CityData> {
  const fUrl = dataUrl(base, "city/hitec-footprints.json");
  const sUrl = dataUrl(base, "city/hitec-streets.json");
  if (!fUrl || !sUrl) return Promise.reject(new Error("unsafe data folder"));
  const key = `${fUrl}|${sUrl}`;
  const hit = cityCache.get(key);
  if (hit) return hit;
  const json = (u: string) =>
    fetch(u).then((r) => {
      if (!r.ok) throw new Error(`${r.status} ${u}`);
      return r.json() as Promise<unknown>;
    });
  const p = Promise.all([json(fUrl), json(sUrl)]).then(([f, s]) => {
    const streets = s as Streets;
    if (!Array.isArray(f) || !streets || !Array.isArray(streets.roads) || !Array.isArray(streets.rail) || !streets.meta) throw new Error("unexpected data");
    return { footprints: f as Footprint[], streets };
  });
  p.catch(() => cityCache.delete(key));
  cityCache.set(key, p);
  return p;
}

const HASH = `
float h11(float p){ p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float h31(vec3 p3){ p3 = fract(p3 * 0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p *= 2.03; a *= 0.5; } return s; }
float fogAmount(vec3 w){ float d = length(w - cameraPosition) * uFogDensity; return 1.0 - exp(-d * d); }
`;

/** Shared uniform declarations (fog, accent, scan, rise, heat). */
const COMMON = `
uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uAccent; uniform float uLandmark; uniform float uScan; uniform float uRise; uniform float uTime; uniform float uHeat;
`;

const BUILD_VERT = `
attribute float aB; attribute float aH; attribute float aDelay;
uniform float uRise;
varying vec3 vL; varying vec3 vN; varying float vB; varying float vH; varying float vLy; varying vec3 vWorld; varying float vReveal;
void main(){
  float r = clamp((uRise - aDelay * 0.6) / 0.4, 0.0, 1.0);
  r = 1.0 - pow(1.0 - r, 3.0);
  vec3 p = position;
  vLy = p.y;
  p.y -= aH * (1.0 - r);
  vec3 nn = normal;
#ifdef MIRROR
  p.y = -p.y; nn.y = -nn.y;
#endif
  vL = p; vN = nn; vB = aB; vH = aH; vReveal = r;
  vec4 w = modelMatrix * vec4(p, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const BUILD_FRAG = `
${COMMON}
varying vec3 vL; varying vec3 vN; varying float vB; varying float vH; varying float vLy; varying vec3 vWorld; varying float vReveal;
${HASH}
void main(){
#ifdef MIRROR
  if (vL.y > 0.02) discard;
#else
  if (vL.y < -0.02) discard;
#endif
  vec3 n = normalize(vN);
  float wall = 1.0 - step(0.5, abs(n.y));
  float roof = 1.0 - wall;
  vec2 t = normalize(vec2(-n.z, n.x) + 1e-5);
  float u = dot(vL.xz, t);
  float ly = vLy;
  float fy = ly / 3.6, fu = u / 4.0;
  float floorId = floor(fy), colId = floor(fu);
  float group = floor((colId + floor(h11(vB * 7.0 + floorId) * 3.0)) / 3.0);
  float darkFloor = step(h21(vec2(vB, floorId)), 0.18);
  float litP = mix(0.35, 0.72, h11(vB * 3.1));
  // a few groups switch on or off every few seconds, so the city feels occupied
  float epoch = step(0.86, h31(vec3(vB, floorId, group * 3.7))) * floor(uTime * 0.12 + h11(vB + floorId * 1.7) * 9.0);
  float lit = step(h31(vec3(vB, floorId, group + epoch * 13.1)), litP) * (1.0 - darkFloor);
  float shop = 1.0 - step(1.0, floorId);
  lit = max(lit, shop * step(0.35, h21(vec2(vB, colId))));
  float topCut = step(ly, vH - 1.2);
  vec2 cell = vec2(fract(fu), fract(fy));
  float win = step(0.12, cell.x) * step(cell.x, 0.88) * step(0.28, cell.y) * step(cell.y, 0.82);
  float warm = step(0.38, h31(vec3(vB, floorId, group * 1.7)));
  vec3 cWarm = vec3(1.0, 0.6, 0.28), cCool = vec3(0.6, 0.76, 1.0);
  vec3 wc = mix(cCool, cWarm, warm) * (0.55 + 0.6 * h31(vec3(vB, floorId, colId)));
  wc = mix(wc, vec3(1.0, 0.74, 0.45) * 1.25, shop);
  float px = max(fwidth(fy), fwidth(fu));
  float detail = 1.0 - smoothstep(0.18, 0.6, px);
  vec3 sharp = wc * lit * win;
  vec3 avg = mix(cCool, cWarm, 0.62) * litP * 0.3;
  vec3 glow = mix(avg, sharp, detail) * wall * topCut;
  float mull = (1.0 - smoothstep(0.0, 0.04, min(fract(fu), 1.0 - fract(fu)))) * detail;
  float slab = (1.0 - smoothstep(0.0, 0.05, min(fract(fy), 1.0 - fract(fy)))) * detail;
  float skyRefl = wall * (1.0 - lit * win) * win * detail * 0.07 * (0.5 + 0.5 * h31(vec3(vB, floorId, colId * 0.5)));
  float side = 0.55 + 0.45 * max(dot(n, normalize(vec3(-0.55, 0.0, -0.8))), 0.0);
  vec3 col = vec3(0.013, 0.017, 0.027) * side * wall;
  col += vec3(0.05, 0.032, 0.018) * exp(-ly / 7.0) * wall;
  col += vec3(0.012, 0.015, 0.022) * (mull + slab * 0.7) * wall * topCut;
  col += vec3(0.25, 0.32, 0.5) * skyRefl;
  col += glow * 1.15;
  col += roof * vec3(0.036, 0.042, 0.058) * (0.75 + 0.5 * h11(vB * 5.3));
  float roofEdge = wall * smoothstep(vH - 0.6, vH - 0.05, ly);
  col += vec3(0.35, 0.42, 0.6) * roofEdge * 0.55;
  // the landmark keeps a thin accent crown
  col += uAccent * roofEdge * 2.4 * (1.0 - step(0.5, abs(vB - uLandmark))) * vReveal;
  // freshly risen buildings trace their outline in the accent colour
  float vEdge = wall * (1.0 - smoothstep(0.0, 0.06, min(fract(fu), 1.0 - fract(fu))));
  col += uAccent * (roofEdge + vEdge * 0.5) * (1.0 - vReveal) * 2.0 * step(0.001, vReveal);
  if (uScan > 0.0) {
    float d = length(vL.xz);
    float behind = uScan - d;
    float front = exp(-abs(behind) * 0.25) * step(-2.0, behind);
    float climb = clamp(behind / 25.0, 0.0, 1.0);
    float lift = step(ly, climb * (vH + 1.0)) * exp(-max(behind - 25.0, 0.0) * 0.03) * step(0.0, behind);
    float edge = max(roofEdge, vEdge);
    float fade = 1.0 - smoothstep(620.0, 950.0, uScan);
    col += uAccent * (front * 1.4 + lift * edge * 2.2) * fade;
  }
#ifdef MIRROR
  col *= 0.42 * exp(vL.y * 0.03);
#endif
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  gl_FragColor.rgb = mix(gl_FragColor.rgb, uFog, fogAmount(vWorld));
  #include <colorspace_fragment>
}`;

const FLAT_VERT = `
varying vec3 vL; varying vec3 vWorld; varying vec2 vUv;
void main(){ vL = position; vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

const GROUND_FRAG = `
${COMMON}
varying vec3 vL; varying vec3 vWorld;
${HASH}
void main(){
  float puddle = smoothstep(0.45, 0.7, fbm(vL.xz * 0.05));
  float grit = fbm(vL.xz * 0.7);
  float a = mix(0.9, 0.58, puddle) + (grit - 0.5) * 0.08;
  vec3 col = vec3(0.012, 0.015, 0.022) * (0.8 + grit * 0.5);
  float r = length(vL.xz);
  // sodium haze: the district lights the wet ground warm, fading out past the map
  col += vec3(0.02, 0.012, 0.007) * exp(-r / 420.0) * uRise;
  // faint survey grid, 50 m, only inside the mapped district
  vec2 g = abs(fract(vL.xz / 50.0 + 0.5) - 0.5) * 50.0;
  float gw = fwidth(vL.x) * 1.2 + 0.05;
  float grid = (1.0 - smoothstep(0.0, gw + 0.25, min(g.x, g.y))) * (1.0 - smoothstep(450.0, 800.0, r)) * (1.0 - smoothstep(0.5, 2.0, gw));
  col += uAccent * grid * 0.012 * uRise;
  if (uScan > 0.0) {
    float behind = uScan - r;
    float sharp = mix(1.6, 0.4, smoothstep(30.0, 220.0, uScan));
    float fade = 1.0 - smoothstep(620.0, 950.0, uScan);
    float ring = exp(-abs(behind) * sharp) + step(0.0, behind) * exp(-behind * 0.02) * 0.07;
    float trailGrid = (1.0 - smoothstep(0.0, gw + 0.4, min(g.x, g.y))) * step(0.0, behind) * exp(-behind * 0.02);
    col += uAccent * (ring * 1.3 + trailGrid * 0.3) * fade;
    a = max(a, ring * fade * 0.9);
  }
  gl_FragColor = vec4(col, a);
  #include <tonemapping_fragment>
  float f = fogAmount(vWorld);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, uFog, f);
  gl_FragColor.a = mix(gl_FragColor.a, 1.0, f);
  #include <colorspace_fragment>
}`;

const ROAD_VERT = `
attribute float aWidth; attribute float aClass;
varying vec2 vUv; varying float vW; varying float vC; varying vec3 vL; varying vec3 vWorld;
void main(){ vUv = uv; vW = aWidth; vC = aClass; vL = position; vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w; }`;

const ROAD_FRAG = `
${COMMON}
varying vec2 vUv; varying float vW; varying float vC; varying vec3 vL; varying vec3 vWorld;
${HASH}
void main(){
  float r = length(vL.xz);
  float reveal = clamp((uRise - min(r / 900.0, 1.0) * 0.6) / 0.4, 0.0, 1.0);
  if (reveal <= 0.0) discard;
  float across = vUv.x * vW;
  float centre = abs(vUv.x - 0.5) * vW;
  float aa = fwidth(across) * 1.2 + 0.02;
  float curb = 1.0 - smoothstep(0.0, 0.25 + aa, min(across, vW - across));
  float dash = step(0.5, fract(vUv.y / 9.0));
  float centreLine = (1.0 - smoothstep(0.08, 0.08 + aa, centre)) * dash * step(0.5, vC + 0.5) * step(7.5, vW);
  float lanes = 0.0;
  if (vC > 1.5) { float lw = vW / 4.0; float l = abs(fract(across / lw + 0.5) - 0.5) * lw; lanes = (1.0 - smoothstep(0.06, 0.06 + aa, l)) * step(0.5, fract(vUv.y / 6.0 + 0.25)) * (1.0 - step(centre, 0.4)); }
  float wet = fbm(vL.xz * 0.08);
  vec3 asphalt = vec3(0.022, 0.025, 0.032) * (0.7 + 0.6 * wet);
  vec3 col = asphalt + vec3(0.55, 0.55, 0.5) * (centreLine + lanes) * 0.3 + vec3(0.25, 0.27, 0.3) * curb * 0.3;
  float detail = 1.0 - smoothstep(0.25, 0.9, fwidth(vUv.y / 9.0) * 6.0);
  col = mix(asphalt, col, detail);
  // sodium lamp pools every 34 m on both kerbs, stretched along the wet road
  float s = mod(vUv.y, 34.0) - 17.0;
  float pool = exp(-s * s / 70.0) * (exp(-across * across / 14.0) + exp(-(vW - across) * (vW - across) / 14.0));
  pool *= step(0.5, vC + 0.5) + 0.6;
  vec3 lamp = vec3(1.0, 0.58, 0.26) * pool * 0.9;
  col += lamp;
  float alpha = mix(0.35, 0.8, max(curb, centreLine + lanes));
  alpha = max(alpha, min(pool * 0.9, 0.9));
  if (uHeat > 0.0) {
    float flow = 0.5 + 0.5 * sin(vUv.y * 0.045 - uTime * 1.6 + vC);
    float dens = clamp(fbm(vL.xz * 0.012 + vec2(uTime * 0.01, 0.0)) * 1.3 + (1.0 - smoothstep(0.0, 450.0, r)) * 0.3 - 0.45 + flow * 0.1 + vC * 0.05, 0.0, 1.0);
    vec3 heat = mix(vec3(0.35, 0.05, 0.6), mix(vec3(0.95, 0.2, 0.45), vec3(1.0, 0.9, 0.2), smoothstep(0.5, 0.9, dens)), smoothstep(0.15, 0.6, dens));
    float edgeSoft = smoothstep(0.0, 0.18, min(vUv.x, 1.0 - vUv.x));
    col = mix(col, heat * (0.55 + flow * 0.2), uHeat * 0.92 * edgeSoft);
    alpha = mix(alpha, 0.92 * edgeSoft, uHeat);
  }
  if (uScan > 0.0) {
    float behind = uScan - r;
    float fade = 1.0 - smoothstep(620.0, 950.0, uScan);
    col += uAccent * exp(-abs(behind) * mix(1.6, 0.35, smoothstep(30.0, 200.0, uScan))) * 1.4 * fade;
  }
  gl_FragColor = vec4(col, alpha * reveal);
  #include <tonemapping_fragment>
  float f = fogAmount(vWorld);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, uFog, f);
  gl_FragColor.a *= 1.0 - f * 0.85;
  #include <colorspace_fragment>
}`;

const SOLID_VERT = `
varying vec3 vN; varying vec3 vWorld; varying vec3 vO; varying vec3 vL;
void main(){ vN = normal; vO = position; vec4 l = instanceMatrix * vec4(position, 1.0); vL = l.xyz; vec4 w = modelMatrix * l; vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

const VIADUCT_FRAG = `
${COMMON}
varying vec3 vN; varying vec3 vWorld; varying vec3 vO; varying vec3 vL;
${HASH}
void main(){
  float reveal = clamp((uRise - min(length(vL.xz) / 900.0, 1.0) * 0.6) / 0.4, 0.0, 1.0);
  if (reveal <= 0.0) discard;
  vec3 n = normalize(vN);
  float top = step(0.5, n.y);
  float side = 0.5 + 0.5 * abs(n.x);
  vec3 col = mix(vec3(0.024, 0.027, 0.034) * side, vec3(0.05, 0.054, 0.064), top);
  // a lit strip under the deck lip and warm light from the street below
  col += vec3(0.9, 0.95, 1.0) * 0.5 * (1.0 - top) * smoothstep(0.28, 0.32, vO.y) * step(vO.y, 0.38) * step(abs(n.y), 0.5);
  col += vec3(0.06, 0.04, 0.02) * step(n.y, -0.5);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  gl_FragColor.rgb = mix(gl_FragColor.rgb, uFog, fogAmount(vWorld));
  #include <colorspace_fragment>
}`;

const TRAIN_VERT = `
varying vec3 vO; varying vec3 vN; varying vec3 vWorld;
void main(){ vO = position; vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

const TRAIN_FRAG = `
${COMMON}
varying vec3 vO; varying vec3 vN; varying vec3 vWorld;
${HASH}
void main(){
  vec3 n = normalize(vN);
  vec3 col = vec3(0.18, 0.19, 0.21) * (0.4 + 0.6 * max(n.y, 0.0));
  float win = step(-0.1, vO.y) * step(vO.y, 0.9) * step(1.4, abs(vO.x)) * step(0.3, fract(vO.z / 2.4)) * step(abs(vO.z), 9.6);
  col += vec3(1.0, 0.92, 0.78) * 2.4 * win;
  col += uAccent * 0.6 * step(1.4, abs(vO.x)) * step(vO.y, -0.9) * step(-1.2, vO.y);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  gl_FragColor.rgb = mix(gl_FragColor.rgb, uFog, fogAmount(vWorld));
  #include <colorspace_fragment>
}`;

const POINT_VERT = `
${COMMON}
attribute vec2 aDir; attribute float aDelay;
uniform float uProj; uniform float uSize; uniform float uMaxPx;
varying float vFront; varying float vFade; varying float vPx;
${HASH}
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vec4 mv = viewMatrix * w;
  vec3 dirW = normalize(mat3(modelMatrix) * vec3(aDir.x, 0.0, aDir.y) + 1e-5);
  vFront = dot(dirW, normalize(cameraPosition - w.xyz));
  float reveal = clamp((uRise - aDelay * 0.6) / 0.4, 0.0, 1.0);
  float d = -mv.z;
  vFade = (1.0 - fogAmount(w.xyz)) * reveal;
  float px = uProj * uSize / max(d, 1.0);
  vPx = px;
  gl_PointSize = clamp(px, 1.5, uMaxPx);
  gl_Position = projectionMatrix * mv;
}`;

const CAR_FRAG = `
varying float vFront; varying float vFade; varying float vPx;
void main(){
  vec2 c = gl_PointCoord - 0.5; float r2 = dot(c, c);
  float a = exp(-r2 * 40.0) + 0.22 * exp(-r2 * 9.0);
  vec3 head = vec3(1.0, 0.93, 0.8) * 2.2, tail = vec3(1.0, 0.1, 0.05) * 1.8;
  vec3 col = mix(tail, head, smoothstep(-0.15, 0.15, vFront));
  float k = a * vFade * clamp(vPx / 3.0, 0.35, 1.0);
  gl_FragColor = vec4(col * k, k);
  #include <colorspace_fragment>
}`;

const LAMP_FRAG = `
varying float vFront; varying float vFade; varying float vPx;
void main(){
  vec2 c = gl_PointCoord - 0.5; float r2 = dot(c, c);
  float a = exp(-r2 * 70.0) * 1.2 + 0.2 * exp(-r2 * 7.0);
  vec3 col = vec3(1.0, 0.64, 0.3) * 1.3;
  float k = a * vFade * clamp(vPx / 4.0, 0.25, 1.0);
  gl_FragColor = vec4(col * k, k);
  #include <colorspace_fragment>
}`;

const CURTAIN_FRAG = `
${COMMON}
varying vec3 vL; varying vec3 vWorld; varying vec2 vUv;
void main(){
  float fade = 1.0 - smoothstep(620.0, 950.0, uScan);
  float a = pow(1.0 - vUv.y, 2.2) * 0.55 * fade * step(0.0, uScan);
  gl_FragColor = vec4(uAccent * a, a);
  #include <colorspace_fragment>
}`;

const SKY_VERT = `
varying vec3 vDir;
void main(){ vDir = normalize(position); vec4 w = modelMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * w; }`;
const SKY_FRAG = `
uniform vec3 uFog; uniform vec3 uTop;
varying vec3 vDir;
void main(){
  float y = vDir.y;
  vec3 col = mix(uFog, uTop, smoothstep(0.0, 0.45, y));
  col += vec3(0.035, 0.022, 0.03) * smoothstep(0.0, 0.03, y) * exp(-max(y, 0.0) * 9.0);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

const RAIN_VERT = `
attribute vec3 aSeed; attribute float aEnd;
uniform vec3 uCenter; uniform vec3 uSize; uniform float uTime; uniform vec3 uFall;
varying float vA;
void main(){
  vec3 base = aSeed * uSize + uFall * uTime * (0.85 + 0.3 * aSeed.x);
  vec3 rel = mod(base - uCenter, uSize) - uSize * 0.5;
  vec3 p = uCenter + rel - normalize(uFall) * 3.2 * aEnd;
  vA = (1.0 - aEnd) * (1.0 - smoothstep(0.35, 0.5, length(rel.xz / uSize.xz)));
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const RAIN_FRAG = `
varying float vA;
void main(){ float a = vA * 0.22; gl_FragColor = vec4(vec3(0.72, 0.8, 0.95) * a, a);
  #include <colorspace_fragment>
}`;

const DRAWN_MAJOR = new Set(["motorway", "trunk", "primary", "secondary"]);
const DRIVE: Record<string, number> = { motorway: 16, trunk: 15, primary: 13, secondary: 11, tertiary: 9, primary_link: 9, secondary_link: 8, tertiary_link: 7, trunk_link: 9, residential: 6, unclassified: 6 };

interface Lane {
  pts: [number, number][];
  cum: number[];
  L: number;
  dir: 1 | -1;
  off: number;
  speed: number;
  cars: number[];
}

function cumulative(pts: [number, number][]): number[] {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return cum;
}

/** Point, heading at arc length s along a polyline. */
function along(pts: [number, number][], cum: number[], s: number): [number, number, number, number] {
  let lo = 1;
  let hi = cum.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] < s) lo = mid + 1;
    else hi = mid;
  }
  const a = pts[lo - 1];
  const b = pts[lo];
  const seg = cum[lo] - cum[lo - 1] || 1;
  const t = Math.min(1, Math.max(0, (s - cum[lo - 1]) / seg));
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / seg, (b[1] - a[1]) / seg];
}

/** One merged geometry of every extruded footprint, with building id, height and rise delay per vertex. */
function buildCity(THREE: ThreeNS, data: Footprint[], landmark: number): T.BufferGeometry {
  const rand = seeded(7);
  const parts: { pos: ArrayLike<number>; nor: ArrayLike<number>; b: number; h: number; delay: number }[] = [];
  let total = 0;
  data.forEach((f, i) => {
    const pts = f.outer.slice();
    if (pts.length > 2 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
    if (pts.length < 3 || !(f.h > 0)) return;
    const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
    let g: T.BufferGeometry;
    try {
      g = new THREE.ExtrudeGeometry(shape, { depth: f.h, bevelEnabled: false, steps: 1, curveSegments: 1 });
    } catch {
      return;
    }
    g.rotateX(-Math.PI / 2);
    const flat = g.index ? g.toNonIndexed() : g;
    const pos = flat.getAttribute("position");
    const nor = flat.getAttribute("normal");
    let cx = 0;
    let cz = 0;
    for (const [x, z] of pts) {
      cx += x;
      cz += z;
    }
    const d = Math.hypot(cx / pts.length, cz / pts.length);
    const delay = i === landmark ? 0 : Math.min(1, d / 900) * 0.86 + rand() * 0.14;
    parts.push({ pos: pos.array, nor: nor.array, b: i, h: f.h, delay });
    total += pos.count;
    if (flat !== g) flat.dispose();
    g.dispose();
  });
  const P = new Float32Array(total * 3);
  const N = new Float32Array(total * 3);
  const B = new Float32Array(total);
  const H = new Float32Array(total);
  const D = new Float32Array(total);
  let k = 0;
  for (const p of parts) {
    const n = p.pos.length / 3;
    P.set(p.pos as Float32Array, k * 3);
    N.set(p.nor as Float32Array, k * 3);
    B.fill(p.b, k, k + n);
    H.fill(p.h, k, k + n);
    D.fill(p.delay, k, k + n);
    k += n;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(P, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(N, 3));
  geo.setAttribute("aB", new THREE.BufferAttribute(B, 1));
  geo.setAttribute("aH", new THREE.BufferAttribute(H, 1));
  geo.setAttribute("aDelay", new THREE.BufferAttribute(D, 1));
  geo.computeBoundingSphere();
  return geo;
}

/** Ribbons along the real roads: uv.x across (0 to 1), uv.y metres along, plus width and class. */
function buildRoads(THREE: ThreeNS, roads: Road[]): T.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const wid: number[] = [];
  const cls: number[] = [];
  const idx: number[] = [];
  let base = 0;
  for (const r of roads) {
    if (r.pts.length < 2) continue;
    const w = r.width;
    const major = DRAWN_MAJOR.has(r.kind) ? 2 : r.kind === "tertiary" ? 1 : 0;
    let s = 0;
    for (let i = 0; i < r.pts.length; i++) {
      const p = r.pts[i];
      const a = r.pts[Math.max(0, i - 1)];
      const b = r.pts[Math.min(r.pts.length - 1, i + 1)];
      let dx = b[0] - a[0];
      let dz = b[1] - a[1];
      const L = Math.hypot(dx, dz) || 1;
      dx /= L;
      dz /= L;
      if (i > 0) s += Math.hypot(p[0] - r.pts[i - 1][0], p[1] - r.pts[i - 1][1]);
      const nx = -dz * w * 0.5;
      const nz = dx * w * 0.5;
      const y = 0.05 + major * 0.02;
      pos.push(p[0] + nx, y, p[1] + nz, p[0] - nx, y, p[1] - nz);
      uv.push(0, s, 1, s);
      wid.push(w, w);
      cls.push(major, major);
      if (i > 0) idx.push(base - 2, base - 1, base, base - 1, base + 1, base);
      base += 2;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("aWidth", new THREE.Float32BufferAttribute(wid, 1));
  g.setAttribute("aClass", new THREE.Float32BufferAttribute(cls, 1));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}

/** Lamp heads every 34 m on both kerbs (matching the pools drawn in the road shader). */
function buildLamps(THREE: ThreeNS, roads: Road[]): T.BufferGeometry {
  const pos: number[] = [];
  const del: number[] = [];
  const dir: number[] = [];
  for (const r of roads) {
    if (r.pts.length < 2) continue;
    const cum = cumulative(r.pts);
    const L = cum[cum.length - 1];
    for (let s = 17; s < L; s += 34) {
      const [x, z, dx, dz] = along(r.pts, cum, s);
      for (const side of [1, -1]) {
        const o = (r.width * 0.5 + 0.6) * side;
        const px = x - dz * o;
        const pz = z + dx * o;
        pos.push(px, 8, pz);
        del.push(Math.min(1, Math.hypot(px, pz) / 900));
        dir.push(0, 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aDelay", new THREE.Float32BufferAttribute(del, 1));
  g.setAttribute("aDir", new THREE.Float32BufferAttribute(dir, 2));
  return g;
}

/** Car lanes on the real roads. India keeps left, so each lane sits left of its direction of travel. */
function buildLanes(roads: Road[], density: number): Lane[] {
  const out: Lane[] = [];
  const rand = seeded(19);
  for (const r of roads) {
    const sp = DRIVE[r.kind];
    if (!sp || r.pts.length < 2) continue;
    const cum = cumulative(r.pts);
    const L = cum[cum.length - 1];
    if (L < 20) continue;
    const dirs: (1 | -1)[] = r.oneway ? [1] : [1, -1];
    for (const dir of dirs) {
      const gap = (r.kind.startsWith("resid") || r.kind === "unclassified" ? 90 : 36) / density;
      const n = Math.max(1, Math.floor(L / gap));
      const cars = Array.from({ length: n }, (_, k) => (k + rand() * 0.7) / n);
      out.push({ pts: r.pts, cum, L, dir, off: r.oneway ? 0 : r.width * 0.25, speed: sp * (0.8 + 0.4 * rand()), cars });
    }
  }
  return out;
}

/** The elevated metro: deck boxes along each track and pillars every 32 m, as one instanced box mesh. */
function buildViaduct(THREE: ThreeNS, rail: Rail[], material: T.Material): T.InstancedMesh | null {
  const mats: T.Matrix4[] = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  for (const r of rail) {
    if (!r.bridge) continue;
    for (let i = 1; i < r.pts.length; i++) {
      const [ax, az] = r.pts[i - 1];
      const [bx, bz] = r.pts[i];
      const L = Math.hypot(bx - ax, bz - az);
      if (L < 0.5) continue;
      q.setFromAxisAngle(up, Math.atan2(bx - ax, bz - az));
      m.compose(new THREE.Vector3((ax + bx) / 2, 9.5, (az + bz) / 2), q, new THREE.Vector3(8.5, 1.4, L + 0.6));
      mats.push(m.clone());
    }
    const cum = cumulative(r.pts);
    for (let s = 0; s < cum[cum.length - 1]; s += 32) {
      const [x, z] = along(r.pts, cum, s);
      m.compose(new THREE.Vector3(x, 4.4, z), new THREE.Quaternion(), new THREE.Vector3(2.2, 8.8, 2.2));
      mats.push(m.clone());
    }
  }
  if (!mats.length) return null;
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, mats.length);
  mats.forEach((mm, i) => mesh.setMatrixAt(i, mm));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}

const CSS = `
.hcl{position:absolute;inset:0;container-type:size;pointer-events:none;color:#eef2fa;font-family:var(--hcl-sans);-webkit-font-smoothing:antialiased;z-index:2}
.hcl *{box-sizing:border-box}
.hcl-grain{position:absolute;inset:0;opacity:.16;mix-blend-mode:overlay;background-size:128px 128px}
.hcl-vig{position:absolute;inset:0;background:radial-gradient(120% 90% at 60% 45%,rgba(4,7,15,0) 55%,rgba(4,7,15,.55) 100%)}
.hcl-scrim{position:absolute;inset:0;background:linear-gradient(90deg,rgba(5,8,18,.86) 0%,rgba(5,8,18,.55) 30%,rgba(5,8,18,0) 58%),linear-gradient(0deg,rgba(5,8,18,.7) 0%,rgba(5,8,18,0) 34%),linear-gradient(180deg,rgba(5,8,18,.55) 0%,rgba(5,8,18,0) 18%)}
.hcl-mono{font-family:var(--hcl-mono);font-size:11px;letter-spacing:.02em;line-height:1.45}
.hcl-hud{position:absolute;left:clamp(16px,3.4cqw,48px);right:clamp(16px,3.4cqw,48px);top:clamp(14px,3cqh,32px);display:flex;justify-content:space-between;align-items:flex-start;gap:16px}
.hcl-loc{display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-items:center}
.hcl-loc b{font-weight:600;color:#eef2fa;font-size:12px}
.hcl-loc span{grid-column:2;color:#a9b4c8}
.hcl-pin{grid-row:span 2;width:22px;height:22px;border:1px solid var(--hcl-accent);border-radius:50%;position:relative}
.hcl-pin::after{content:"";position:absolute;inset:6px;border-radius:50%;background:var(--hcl-accent)}
.hcl-clock{text-align:right;color:#a9b4c8}
.hcl-clock b{display:inline-flex;align-items:center;gap:6px;color:#eef2fa;font-weight:600}
.hcl-clock b::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--hcl-accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--hcl-accent) 25%,transparent)}
.hcl-copy{position:absolute;left:clamp(16px,3.4cqw,48px);bottom:clamp(44px,9cqh,96px);width:min(560px,46cqw);pointer-events:none}
.hcl-brand{margin:0 0 14px;display:flex;align-items:center;gap:10px;color:#eef2fa;font-weight:600;font-size:14px;letter-spacing:-.005em}
.hcl-brand i{display:inline-block;width:18px;height:18px;border-radius:5px;background:conic-gradient(from 210deg,var(--hcl-accent),#7a5cff,#ffd34d,var(--hcl-accent));box-shadow:inset 0 0 0 4px #0b1428}
.hcl-brand span{color:#a9b4c8;font-weight:500}
.hcl-h{margin:0;font-family:var(--hcl-display);font-weight:600;font-size:clamp(26px,4.3cqw,66px);line-height:1.02;letter-spacing:-.032em;text-wrap:balance;color:#f4f7fc}
.hcl-sub{margin:16px 0 0;max-width:44ch;font-size:clamp(13px,1.15cqw,16px);line-height:1.55;color:#b3bdd0}
.hcl-actions{margin-top:24px;display:flex;flex-wrap:wrap;gap:10px;pointer-events:auto}
.hcl button{font:inherit;cursor:pointer;border-radius:999px;min-height:42px;padding:0 18px;font-size:14px;font-weight:600;transition:background-color .2s,border-color .2s,transform .2s}
.hcl button:focus-visible,.hcl a:focus-visible{outline:2px solid var(--hcl-accent);outline-offset:3px}
.hcl-cta{background:var(--hcl-accent);color:var(--hcl-on);border:0}
.hcl-cta:hover{transform:translateY(-1px)}
.hcl-toggle{background:rgba(12,20,40,.6);color:#eef2fa;border:1px solid rgba(169,180,200,.35);display:inline-flex;align-items:center;gap:10px;backdrop-filter:blur(8px)}
.hcl-toggle:hover{border-color:rgba(238,242,250,.7)}
.hcl-sw{width:28px;height:16px;border-radius:99px;background:rgba(169,180,200,.3);position:relative;transition:background-color .2s}
.hcl-sw::after{content:"";position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:#eef2fa;transition:transform .2s}
.hcl-toggle[aria-pressed="true"] .hcl-sw{background:linear-gradient(90deg,#7b1fd1,#f0337a,#ffe14d)}
.hcl-toggle[aria-pressed="true"] .hcl-sw::after{transform:translateX(12px)}
.hcl-status{margin:12px 0 0;min-height:1.45em;color:#a9b4c8}
.hcl-panel{position:absolute;right:clamp(16px,3.4cqw,48px);bottom:clamp(44px,9cqh,96px);width:248px;padding:16px 16px 14px;border-radius:14px;background:rgba(9,15,32,.62);border:1px solid rgba(169,180,200,.18);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
.hcl-panel h2{margin:0 0 12px;display:flex;justify-content:space-between;font:inherit;font-weight:600;color:#eef2fa}
.hcl-panel h2 span{color:#a9b4c8;font-weight:400;border:1px solid rgba(169,180,200,.3);border-radius:99px;padding:0 8px}
.hcl-panel dl{margin:0;display:grid;gap:10px}
.hcl-panel dl div{display:flex;justify-content:space-between;align-items:baseline;gap:12px;border-top:1px solid rgba(169,180,200,.14);padding-top:10px}
.hcl-panel dt{color:#a9b4c8}
.hcl-panel dd{margin:0;color:#eef2fa;font-weight:600;font-variant-numeric:tabular-nums}
.hcl-legend{margin-top:12px;border-top:1px solid rgba(169,180,200,.14);padding-top:10px}
.hcl-legend[hidden]{display:none}
.hcl-bar{height:6px;border-radius:99px;background:linear-gradient(90deg,#5a0d99,#f0337a 55%,#ffe14d);margin:6px 0 4px}
.hcl-ends{display:flex;justify-content:space-between;color:#a9b4c8}
.hcl-credit{position:absolute;left:clamp(16px,3.4cqw,48px);right:clamp(16px,3.4cqw,48px);bottom:clamp(12px,2.6cqh,24px);margin:0;color:#a9b4c8;display:flex;justify-content:space-between;gap:16px;pointer-events:auto}
.hcl-credit a{color:#dfe6f2;text-decoration:underline;text-underline-offset:2px;text-decoration-color:rgba(223,230,242,.45)}
.hcl-credit a:hover{text-decoration-color:#dfe6f2}
.hcl-hint{color:#8f9bb0}
.hcl-tag{position:absolute;left:0;top:0;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:0;opacity:0;transition:opacity .6s}
.hcl-tag.on{opacity:1}
.hcl-tag p{margin:0;padding:5px 9px;border-radius:7px;background:rgba(7,12,26,.78);border:1px solid color-mix(in srgb,var(--hcl-accent) 55%,transparent);white-space:nowrap;color:#eef2fa}
.hcl-tag p span{color:#a9b4c8}
.hcl-tag i{width:1px;height:34px;background:linear-gradient(var(--hcl-accent),transparent)}
.hcl-play{width:0;height:0;border-style:solid;border-width:5px 0 5px 9px;border-color:transparent transparent transparent currentColor;margin-left:2px}
.hcl-dialog{position:fixed;inset:0;margin:auto;height:fit-content;width:min(1040px,calc(100vw - 32px));max-height:calc(100vh - 32px);padding:0;border:1px solid rgba(169,180,200,.22);border-radius:16px;background:#070c1a;color:#eef2fa;font-family:var(--hcl-sans);box-shadow:0 30px 80px rgba(0,0,0,.6);overflow:hidden}
.hcl-dialog::backdrop{background:rgba(3,6,14,.78);backdrop-filter:blur(6px)}
.hcl-dialog header{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:12px 12px 12px 18px}
.hcl-dialog h2{margin:0;font-size:15px;font-weight:600}
.hcl-dialog h2 span{display:block;color:#a9b4c8;font-weight:400;font-size:12px;margin-top:2px}
.hcl-dialog video{display:block;width:100%;height:auto;max-height:calc(100vh - 120px);background:#000;aspect-ratio:16/9}
.hcl-dialog .hcl-x{font:inherit;cursor:pointer;min-height:38px;padding:0 14px;border-radius:999px;background:rgba(238,242,250,.08);color:#eef2fa;border:1px solid rgba(169,180,200,.3);font-size:13px;font-weight:600}
.hcl-dialog .hcl-x:hover{background:rgba(238,242,250,.16)}
.hcl-dialog .hcl-x:focus-visible{outline:2px solid var(--hcl-accent);outline-offset:3px}
.hcl-error{position:absolute;inset:auto 0 50% 0;margin:0 auto;max-width:420px;text-align:center;color:#eef2fa;padding:0 20px}
@container (max-width: 980px){.hcl-panel{display:none}.hcl-copy{width:min(560px,62cqw)}}
@container (max-width: 620px){
  .hcl-scrim{background:linear-gradient(0deg,rgba(5,8,18,.94) 0%,rgba(5,8,18,.7) 38%,rgba(5,8,18,0) 62%),linear-gradient(180deg,rgba(5,8,18,.6) 0%,rgba(5,8,18,0) 20%)}
  .hcl-copy{width:auto;right:clamp(16px,3.4cqw,48px);bottom:56px}
  .hcl-h{font-size:clamp(24px,8.4cqw,40px)}
  .hcl-credit{flex-direction:column;gap:2px}
  .hcl-hint{display:none}
  .hcl-clock span{display:none}
  .hcl-actions{gap:8px;margin-top:18px}
  .hcl button{min-height:40px;padding:0 14px;font-size:13px}
  .hcl-sub{font-size:13px}
}
@container (max-height: 560px){.hcl-sub{display:none}.hcl-brand{margin-bottom:10px}.hcl-actions{margin-top:16px}.hcl-status{display:none}}
@container (max-height: 420px){.hcl-brand{display:none}.hcl-h{font-size:clamp(20px,3.6cqw,40px)}.hcl-loc span{display:none}}
.hcl.is-card .hcl-copy{bottom:34px}
.hcl.is-card .hcl-h{font-size:clamp(18px,6cqw,30px)}
@media (prefers-reduced-motion: reduce){.hcl button,.hcl-tag,.hcl-sw,.hcl-sw::after{transition:none}.hcl-cta:hover{transform:none}}
`;

function textOn(hex: string): string {
  const [r, g, b] = hexRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return L > 0.2 ? "#061019" : "#ffffff";
}

export function mount(root: HTMLElement, o: Opts, THREE: ThreeNS): () => void {
  const stage = createStage(root, THREE, {
    card: o.card,
    background: backdrop(o),
    camera: [0, 270, 400],
    target: [0, 0, 0],
    fov: 34,
    exposure: 1.15,
    autoRotate: 0.015 + o.speed * 0.07,
    maxPitch: 0.1,
    shadows: false,
    label: "A live 3D map of HITEC City, Hyderabad at night, built from OpenStreetMap data: lit office towers around the round Cyber Towers building, wet streets with moving car lights and the elevated metro",
  });
  if (!stage) return () => root.replaceChildren();
  const { scene, pivot, renderer, camera } = stage;
  const reduced = stage.reduced;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, o.card ? 1 : 1.75));
  renderer.setClearColor(new THREE.Color("#0a1224"), 1);
  camera.near = 3;
  camera.far = 6000;
  camera.updateProjectionMatrix();

  const accent = new THREE.Color(o.accent);
  const fog = new THREE.Color("#0a1224");
  const uniforms = {
    uFog: { value: fog },
    uFogDensity: { value: 0.00056 },
    uAccent: { value: accent },
    uScan: { value: -1 },
    uRise: { value: reduced ? 1 : 0 },
    uTime: { value: 0 },
    uHeat: { value: o.heat ? 1 : 0 },
    uLandmark: { value: -1 },
  };

  // Sky dome: fog colour at the horizon, deeper navy overhead, a faint city glow just above the horizon.
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(4500, 32, 16),
    new THREE.ShaderMaterial({ uniforms: { uFog: uniforms.uFog, uTop: { value: new THREE.Color("#04070f") } }, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false }),
  );
  sky.renderOrder = -10;
  scene.add(sky);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({ uniforms, vertexShader: FLAT_VERT, fragmentShader: GROUND_FRAG, transparent: true, depthWrite: false }),
  );
  ground.renderOrder = 1;
  pivot.add(ground);

  // ---- overlay ----
  const removeStyle = addStyle("hcl-style", CSS);
  const ui = document.createElement("div");
  ui.className = o.card ? "hcl is-card" : "hcl";
  ui.style.setProperty("--hcl-accent", o.accent);
  ui.style.setProperty("--hcl-on", textOn(o.accent));
  ui.style.setProperty("--hcl-display", fontStack(root, "--font-display", 'ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'));
  ui.style.setProperty("--hcl-sans", fontStack(root, "--font-sans", 'ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'));
  ui.style.setProperty("--hcl-mono", fontStack(root, "--font-mono", 'ui-monospace,"SFMono-Regular","Cascadia Mono","Segoe UI Mono",Menlo,Consolas,monospace'));
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent: HTMLElement, text?: string): HTMLElementTagNameMap[K] => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    parent.appendChild(n);
    return n;
  };
  el("div", "hcl-vig", ui);
  el("div", "hcl-scrim", ui);
  if (!o.card) el("div", "hcl-grain", ui).style.backgroundImage = grainImage(0.5, 11);
  const hud = el("div", "hcl-hud hcl-mono", ui);
  const loc = el("div", "hcl-loc", hud);
  el("i", "hcl-pin", loc).setAttribute("aria-hidden", "true");
  el("b", "", loc, "Hyderabad / HITEC City");
  el("span", "", loc, "17.4505° N  78.3812° E");
  const clockBox = el("div", "hcl-clock", hud);
  const clockLine = el("b", "", clockBox, "Live");
  const clockSub = el("span", "", clockBox);
  clockSub.style.display = "block";

  const copy = el("div", "hcl-copy", ui);
  const brand = el("p", "hcl-brand", copy);
  el("i", "", brand).setAttribute("aria-hidden", "true");
  brand.append("Fieldlight");
  el("span", "", brand, "Urban analytics");
  el("h1", "hcl-h", copy, o.headline);
  const status = el("p", "hcl-status hcl-mono", ui);
  status.setAttribute("aria-live", "polite");
  let ctaBtn: HTMLButtonElement | null = null;
  let heatBtn: HTMLButtonElement | null = null;
  let filmBtn: HTMLButtonElement | null = null;
  const panelValues: HTMLElement[] = [];
  let legend: HTMLElement | null = null;
  if (!o.card) {
    el("p", "hcl-sub", copy, "Fieldlight turns street, footfall and transit feeds into one live 3D view of the district, so operations teams see the evening rush before it reaches the gate.");
    const actions = el("div", "hcl-actions", copy);
    ctaBtn = el("button", "hcl-cta", actions, o.cta);
    ctaBtn.type = "button";
    heatBtn = el("button", "hcl-toggle", actions);
    heatBtn.type = "button";
    el("span", "hcl-sw", heatBtn).setAttribute("aria-hidden", "true");
    heatBtn.append("Crowd density");
    if (o.film) {
      filmBtn = el("button", "hcl-toggle hcl-film", actions);
      filmBtn.type = "button";
      el("span", "hcl-play", filmBtn).setAttribute("aria-hidden", "true");
      filmBtn.append("Watch the 38 s flythrough");
      filmBtn.setAttribute("aria-haspopup", "dialog");
    }
    copy.appendChild(status);

    const panel = el("section", "hcl-panel hcl-mono", ui);
    panel.setAttribute("aria-label", "District figures (sample data)");
    const ph = el("h2", "", panel, "Tonight");
    el("span", "", ph, "Sample data");
    const dl = el("dl", "", panel);
    for (const [k, v] of [
      ["Evening footfall", "18.4k / h"],
      ["Busiest corridor", "Kondapur Rd"],
      ["Metro load", "72%"],
      ["Avg. dwell", "11 min"],
    ]) {
      const row = el("div", "", dl);
      el("dt", "", row, k);
      panelValues.push(el("dd", "", row, v));
    }
    legend = el("div", "hcl-legend", panel);
    el("div", "", legend, "Crowd density on streets");
    el("div", "hcl-bar", legend).setAttribute("aria-hidden", "true");
    const ends = el("div", "hcl-ends", legend);
    el("span", "", ends, "Fewer people");
    el("span", "", ends, "More people");
  }
  const credit = el("p", "hcl-credit hcl-mono", ui);
  const cr = el("span", "", credit);
  cr.append("Map data © ");
  const osm = el("a", "", cr, "OpenStreetMap");
  osm.href = "https://www.openstreetmap.org/copyright";
  osm.target = "_blank";
  osm.rel = "noopener noreferrer";
  cr.append(" contributors. Building heights partly estimated.");
  if (!o.card) el("span", "hcl-hint", credit, reduced ? "Drag to look around" : "Drag to orbit the district");
  const tag = el("div", "hcl-tag hcl-mono", ui);
  tag.setAttribute("aria-hidden", "true");
  const tagText = el("p", "", tag);
  el("i", "", tag);
  root.appendChild(ui);

  // Clock in Hyderabad time.
  let fmt: Intl.DateTimeFormat | null = null;
  try {
    fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
  } catch {
    fmt = null;
  }
  const tickClock = () => {
    clockLine.textContent = fmt ? `Live ${fmt.format(new Date())} IST` : "Live";
    clockSub.textContent = "Cyber Towers district";
  };
  tickClock();
  const clockTimer = window.setInterval(tickClock, 15000);

  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };

  // ---- state ----
  let heatTarget = o.heat ? 1 : 0;
  let heat = heatTarget;
  let ready = false;
  let riseStart = 0;
  let scanStart = -100;
  let manualScan = false;
  let staticScan = -1;
  let lastTime = 0;
  let disposed = false;
  let stats = { buildings: 0, roads: 0 };
  const setHeat = (on: boolean) => {
    heatTarget = on ? 1 : 0;
    if (heatBtn) heatBtn.setAttribute("aria-pressed", String(on));
    if (legend) legend.hidden = !on;
    if (reduced) {
      heat = heatTarget;
      stage.renderOnce();
    }
  };
  setHeat(o.heat);
  heatBtn?.addEventListener("click", () => {
    const on = heatTarget < 0.5;
    setHeat(on);
    status.textContent = on ? "Crowd density on: purple is quiet, yellow is busy (sample data)." : "Crowd density off.";
  });
  const runScan = () => {
    if (!ready) {
      status.textContent = "The map is still loading.";
      return;
    }
    status.textContent = `Scanning ${stats.buildings} buildings and ${stats.roads} streets around Cyber Towers…`;
    if (reduced) {
      staticScan = 300;
      stage.renderOnce();
      later(() => {
        staticScan = -1;
        status.textContent = `Scan complete: ${stats.buildings} buildings, ${stats.roads} streets. Figures are sample data.`;
        stage.renderOnce();
      }, 1600);
      return;
    }
    scanStart = lastTime;
    manualScan = true;
    later(() => {
      status.textContent = `Scan complete: ${stats.buildings} buildings, ${stats.roads} streets. Figures are sample data.`;
    }, 6200);
  };
  ctaBtn?.addEventListener("click", runScan);

  // Flythrough film: a modal dialog, loaded only when opened (preload none), paused when closed.
  let dialog: HTMLDialogElement | null = null;
  const fb = filmBtn;
  if (fb) {
    const d = document.createElement("dialog");
    d.className = "hcl-dialog";
    d.style.setProperty("--hcl-accent", o.accent);
    d.style.setProperty("--hcl-sans", ui.style.getPropertyValue("--hcl-sans"));
    const titleId = `hcl-film-${Math.random().toString(36).slice(2, 8)}`;
    d.setAttribute("aria-labelledby", titleId);
    const head = document.createElement("header");
    const title = document.createElement("h2");
    title.id = titleId;
    title.textContent = "HITEC City at night, a 38 s flythrough";
    const sub = document.createElement("span");
    sub.textContent = "Silent film with burned-in captions. Map data © OpenStreetMap contributors.";
    title.appendChild(sub);
    const x = document.createElement("button");
    x.type = "button";
    x.className = "hcl-x";
    x.textContent = "Close";
    head.append(title, x);
    const video = document.createElement("video");
    video.controls = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = "none";
    const poster = dataUrl(o.mediaBase, "films/hitec-city-film-poster.webp");
    const src = dataUrl(o.mediaBase, "films/hitec-city-film-720.mp4");
    if (poster) video.poster = poster;
    if (src) video.src = src;
    video.setAttribute("aria-label", "HITEC City flythrough film");
    d.append(head, video);
    root.appendChild(d);
    dialog = d;
    x.addEventListener("click", () => d.close());
    d.addEventListener("click", (e) => {
      if (e.target === d) d.close();
    });
    d.addEventListener("close", () => {
      video.pause();
      fb.focus();
    });
    fb.addEventListener("click", () => {
      if (!src) {
        status.textContent = "The film couldn't load: the media folder option isn't a safe URL or path.";
        return;
      }
      d.showModal();
      x.focus();
      if (!reduced) video.play().catch(() => undefined);
    });
    video.addEventListener("error", () => {
      status.textContent = `The film couldn't load. Put films/hitec-city-film-720.mp4 in "${o.mediaBase}".`;
    });
  }


  // ---- data ----
  let city: T.Mesh | null = null;
  let traffic: { geo: T.BufferGeometry; lanes: Lane[] } | null = null;
  let train: { cars: T.Mesh[]; pts: [number, number][]; cum: number[] } | null = null;
  let landmarkTop = new THREE.Vector3();
  let landmarkName = "Cyber Towers";
  let rain: T.LineSegments | null = null;
  const pointMats: T.ShaderMaterial[] = [];
  const pointUniforms = (size: number, maxPx: number) => ({ ...uniforms, uProj: { value: 600 }, uSize: { value: size }, uMaxPx: { value: maxPx } });

  const build = (data: CityData) => {
    const lmIndex = data.streets.meta.landmark?.buildingIndex ?? -1;
    uniforms.uLandmark.value = lmIndex;
    landmarkName = data.streets.meta.landmark?.name || landmarkName;
    const lm = data.footprints[lmIndex];
    if (lm) {
      let cx = 0;
      let cz = 0;
      for (const [x, z] of lm.outer) {
        cx += x;
        cz += z;
      }
      landmarkTop = new THREE.Vector3(cx / lm.outer.length, lm.h + 2, cz / lm.outer.length);
      tagText.textContent = "";
      tagText.append(landmarkName);
      const sp = document.createElement("span");
      sp.textContent = `  ${Math.round(lm.h)} m, est.`;
      tagText.appendChild(sp);
    }
    stats = { buildings: data.footprints.length, roads: data.streets.roads.length };
    const geo = buildCity(THREE, data.footprints, lmIndex);
    city = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms, vertexShader: BUILD_VERT, fragmentShader: BUILD_FRAG }));
    city.frustumCulled = false;
    pivot.add(city);
    const mirror = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms, vertexShader: BUILD_VERT, fragmentShader: BUILD_FRAG, defines: { MIRROR: "" }, side: THREE.BackSide }));
    mirror.frustumCulled = false;
    pivot.add(mirror);

    const roads = new THREE.Mesh(
      buildRoads(THREE, data.streets.roads),
      new THREE.ShaderMaterial({ uniforms, vertexShader: ROAD_VERT, fragmentShader: ROAD_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }),
    );
    roads.renderOrder = 2;
    pivot.add(roads);

    const viaductMat = new THREE.ShaderMaterial({ uniforms, vertexShader: SOLID_VERT, fragmentShader: VIADUCT_FRAG });
    const viaduct = buildViaduct(THREE, data.streets.rail, viaductMat);
    if (viaduct) pivot.add(viaduct);
    else viaductMat.dispose();

    // The train runs on the longest elevated track near the tower.
    const tracks = data.streets.rail.filter((r) => r.bridge && r.pts.length > 4);
    let best: Rail | null = null;
    let bestL = 0;
    for (const r of tracks) {
      const c = cumulative(r.pts);
      const L = c[c.length - 1];
      if (L > bestL) {
        bestL = L;
        best = r;
      }
    }
    if (best && bestL > 200) {
      const carGeo = new THREE.BoxGeometry(3, 3.4, 20);
      const carMat = new THREE.ShaderMaterial({ uniforms, vertexShader: TRAIN_VERT, fragmentShader: TRAIN_FRAG });
      const cars = [0, 1, 2].map(() => {
        const mesh = new THREE.Mesh(carGeo, carMat);
        pivot.add(mesh);
        return mesh;
      });
      train = { cars, pts: best.pts, cum: cumulative(best.pts) };
    }

    const lampMat = new THREE.ShaderMaterial({ uniforms: pointUniforms(9, o.card ? 12 : 26), vertexShader: POINT_VERT, fragmentShader: LAMP_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    pointMats.push(lampMat);
    const lamps = new THREE.Points(buildLamps(THREE, data.streets.roads), lampMat);
    lamps.frustumCulled = false;
    lamps.renderOrder = 3;
    pivot.add(lamps);

    const lanes = buildLanes(data.streets.roads, o.card ? 0.7 : 1);
    const count = lanes.reduce((s, l) => s + l.cars.length, 0);
    const tg = new THREE.BufferGeometry();
    tg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    tg.setAttribute("aDir", new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    const tDelay = new Float32Array(count);
    tg.setAttribute("aDelay", new THREE.BufferAttribute(tDelay, 1));
    const carMat = new THREE.ShaderMaterial({ uniforms: pointUniforms(6, o.card ? 9 : 18), vertexShader: POINT_VERT, fragmentShader: CAR_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    pointMats.push(carMat);
    const carPts = new THREE.Points(tg, carMat);
    carPts.frustumCulled = false;
    carPts.renderOrder = 4;
    pivot.add(carPts);
    traffic = { geo: tg, lanes };

    // Scan curtain: a soft wall of light standing on the ring.
    const curtain = new THREE.Mesh(
      new THREE.CylinderGeometry(1, 1, 1, 160, 1, true).translate(0, 0.5, 0),
      new THREE.ShaderMaterial({ uniforms, vertexShader: FLAT_VERT, fragmentShader: CURTAIN_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
    );
    curtain.renderOrder = 5;
    curtain.visible = false;
    curtain.name = "curtain";
    pivot.add(curtain);

    if (!reduced) {
      const n = o.card ? 700 : 2200;
      const seeds = new Float32Array(n * 6);
      const ends = new Float32Array(n * 2);
      const r = seeded(5);
      for (let i = 0; i < n; i++) {
        const a = r();
        const b = r();
        const c = r();
        seeds.set([a, b, c, a, b, c], i * 6);
        ends.set([0, 1], i * 2);
      }
      const rg = new THREE.BufferGeometry();
      rg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3));
      rg.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));
      rg.setAttribute("aEnd", new THREE.BufferAttribute(ends, 1));
      rain = new THREE.LineSegments(
        rg,
        new THREE.ShaderMaterial({
          uniforms: { uCenter: { value: new THREE.Vector3() }, uSize: { value: new THREE.Vector3(220, 150, 220) }, uTime: { value: 0 }, uFall: { value: new THREE.Vector3(-3, -46, 4) } },
          vertexShader: RAIN_VERT,
          fragmentShader: RAIN_FRAG,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      rain.frustumCulled = false;
      rain.renderOrder = 6;
      scene.add(rain);
    }
  };

  // ---- framing ----
  const target = new THREE.Vector3(0, 0, 0);
  const par = { x: 0, y: 0 };
  const tmp = new THREE.Vector3();
  const fwd = new THREE.Vector3();
  let lastW = 0;
  let lastH = 0;
  const frame = () => {
    const w = renderer.domElement.clientWidth || 1;
    const h = renderer.domElement.clientHeight || 1;
    if (w !== lastW || h !== lastH) {
      lastW = w;
      lastH = h;
      const aspect = w / h;
      // Wide: Cyber Towers sits right of centre, clear of the headline. Narrow: it moves up, above the copy.
      if (o.card) camera.clearViewOffset();
      else if (aspect > 1.15) camera.setViewOffset(w, h, -w * (w > 980 ? 0.17 : 0.12), h * 0.07, w, h);
      else camera.setViewOffset(w, h, 0, h * 0.2, w, h);
      camera.zoom = Math.min(1, Math.max(0.6, aspect / 1.1));
      camera.updateProjectionMatrix();
    }
  };

  stage.onFrame((time, dt) => {
    lastTime = time;
    frame();
    const t = reduced ? 14 : time;
    uniforms.uTime.value = t;
    // Parallax: the pointer nudges the orbit a little; it eases home when the pointer leaves.
    const p = stage.pointer;
    const k = Math.min(1, dt * 2.5);
    par.x += ((p.active && !p.dragging ? p.x : 0) - par.x) * k;
    par.y += ((p.active && !p.dragging ? p.y : 0) - par.y) * k;
    const dist = 860;
    const elev = ((38 - par.y * 3) * Math.PI) / 180;
    const az = (par.x * -5 * Math.PI) / 180;
    camera.position.set(Math.sin(az) * Math.cos(elev) * dist, Math.sin(elev) * dist, Math.cos(az) * Math.cos(elev) * dist);
    camera.lookAt(target);
    sky.position.copy(camera.position);

    if (ready) {
      if (!reduced) uniforms.uRise.value = Math.min(1, (time - riseStart) / 4.2);
      // Scan ring: every 8 s when enabled, or on demand from the button.
      let scan = -1;
      if (staticScan > 0) scan = staticScan;
      else if (!reduced) {
        const auto = o.scan && !o.card ? time - riseStart - 4.6 : -1;
        const since = time - scanStart;
        if (manualScan && since < 7) scan = since * 140;
        else {
          manualScan = false;
          if (auto >= 0) {
            const ph = auto % 8;
            if (ph < 7) scan = ph * 140;
          }
        }
      }
      uniforms.uScan.value = scan;
      const curtain = pivot.getObjectByName("curtain");
      if (curtain) {
        curtain.visible = scan > 0;
        curtain.scale.set(Math.max(scan, 0.01), 36, Math.max(scan, 0.01));
      }
      // Heat map eases in and out.
      if (o.card && !reduced) heatTarget = Math.floor((time + 3) / 7) % 2 === 1 ? 1 : 0;
      heat += (heatTarget - heat) * (reduced ? 1 : Math.min(1, dt * 2.2));
      uniforms.uHeat.value = heat;

      const proj = renderer.domElement.height * camera.projectionMatrix.elements[5] * 0.5;
      for (const m of pointMats) m.uniforms.uProj.value = proj;

      if (traffic) {
        const pa = traffic.geo.getAttribute("position");
        const da = traffic.geo.getAttribute("aDir");
        const ea = traffic.geo.getAttribute("aDelay");
        const P = pa.array as Float32Array;
        const D = da.array as Float32Array;
        const E = ea.array as Float32Array;
        let i = 0;
        for (const l of traffic.lanes) {
          for (const c of l.cars) {
            let s = (c * l.L + l.speed * t) % l.L;
            if (l.dir < 0) s = l.L - s;
            const [x, z, dx0, dz0] = along(l.pts, l.cum, s);
            const dx = dx0 * l.dir;
            const dz = dz0 * l.dir;
            P[i * 3] = x + dz * l.off;
            P[i * 3 + 1] = 0.8;
            P[i * 3 + 2] = z - dx * l.off;
            D[i * 2] = dx;
            D[i * 2 + 1] = dz;
            E[i] = Math.min(1, Math.hypot(x, z) / 900);
            i++;
          }
        }
        pa.needsUpdate = true;
        da.needsUpdate = true;
        ea.needsUpdate = true;
      }
      const tr = train;
      if (tr) {
        const L = tr.cum[tr.cum.length - 1];
        const head = (t * 15) % (L + 240);
        tr.cars.forEach((car, j) => {
          const s = head - j * 21;
          if (s < 0 || s > L) {
            car.visible = false;
            return;
          }
          car.visible = uniforms.uRise.value > 0.6;
          const [x, z, dx, dz] = along(tr.pts, tr.cum, s);
          car.position.set(x, 12, z);
          car.rotation.set(0, Math.atan2(dx, dz), 0);
        });
      }
      if (rain) {
        const rm = rain.material as T.ShaderMaterial;
        camera.getWorldDirection(fwd);
        rm.uniforms.uCenter.value.copy(camera.position).addScaledVector(fwd, 150);
        rm.uniforms.uTime.value = t;
      }
      // Landmark callout follows the tower's roof on screen.
      if (!o.card) {
        tmp.copy(landmarkTop);
        pivot.localToWorld(tmp);
        tmp.project(camera);
        const visible = tmp.z < 1 && Math.abs(tmp.x) < 0.95 && Math.abs(tmp.y) < 0.95 && uniforms.uRise.value > 0.35;
        tag.classList.toggle("on", visible);
        if (visible) tag.style.transform = `translate(${((tmp.x + 1) / 2) * lastW}px, ${((1 - tmp.y) / 2) * lastH}px) translate(-50%, -100%)`;
      }
    }
  });

  // Sample figures drift a little, as a live feed would (clearly labelled sample data).
  let drift = 0;
  if (!o.card && !reduced) {
    const r = seeded(31);
    drift = window.setInterval(() => {
      if (document.hidden || panelValues.length < 4) return;
      panelValues[0].textContent = `${(17.6 + r() * 1.8).toFixed(1)}k / h`;
      panelValues[2].textContent = `${Math.round(66 + r() * 12)}%`;
    }, 3200);
  }

  loadCity(o.mediaBase)
    .then((data) => {
      if (disposed) return;
      build(data);
      ready = true;
      riseStart = lastTime;
      if (reduced) stage.renderOnce();
    })
    .catch(() => {
      if (disposed) return;
      const err = el("p", "hcl-error hcl-mono", ui, `The city map couldn't load. Put city/hitec-footprints.json and city/hitec-streets.json in "${o.mediaBase}" (or set the media folder option to where they are).`);
      err.setAttribute("role", "status");
      stage.renderOnce();
    });

  stage.start();
  return () => {
    disposed = true;
    window.clearInterval(clockTimer);
    window.clearInterval(drift);
    for (const id of timers) window.clearTimeout(id);
    timers.clear();
    if (dialog) {
      if (dialog.open) dialog.close();
      const v = dialog.querySelector("video");
      if (v) {
        v.pause();
        v.removeAttribute("src");
        v.load();
      }
      dialog.remove();
    }
    ui.remove();
    removeStyle();
    stage.dispose();
  };
}
