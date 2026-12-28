import { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Rail } from "../useCity";
import { STOP } from "../people";

const DECK_Y = 9.5;
const CAR_LEN = 21.6;
const CAR_GAP = 0.9;
const CAR_W = 2.88;
const CAR_H = 3.5;
const RIDE = DECK_Y + 0.7 + 0.55 + CAR_H / 2; // deck top + bogie + half body
const SPEED = 15; // m/s, about 54 km/h through the city section

type Pt = [number, number];

function polyLen(pts: Pt[]) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return cum;
}
/** Point and heading at distance s along a polyline (clamped to its ends). */
function at(pts: Pt[], cum: number[], s: number): [number, number, number] {
  const L = cum[cum.length - 1];
  s = Math.min(Math.max(s, 0), L);
  let i = 1;
  while (i < cum.length - 1 && cum[i] < s) i++;
  const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
  const a = pts[i - 1], b = pts[i];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[0] - a[0], b[1] - a[1])];
}
/** Join polylines whose ends meet (within 20 m) into one route. */
function chain(parts: Pt[][]): Pt[] {
  const out: Pt[] = [];
  for (const p of parts) for (const q of p) if (!out.length || Math.hypot(q[0] - out.at(-1)![0], q[1] - out.at(-1)![1]) > 0.3) out.push(q);
  return out;
}
function nearestS(pts: Pt[], cum: number[], x: number, z: number) {
  let best = 0, d = Infinity;
  for (let s = 0; s < cum[cum.length - 1]; s += 1) {
    const [px, pz] = at(pts, cum, s);
    const e = Math.hypot(px - x, pz - z);
    if (e < d) { d = e; best = s; }
  }
  return best;
}
const startsNear = (r: Rail, x: number, z: number) => Math.hypot(r.pts[0][0] - x, r.pts[0][1] - z) < 20;

/** Car body: a rounded cross-section (flat sides, curved roof) extruded along z, centred. */
function carBody() {
  const w = CAR_W / 2, h = CAR_H / 2, r = 0.55, rb = 0.18;
  const s = new THREE.Shape();
  s.moveTo(-w + rb, -h);
  s.lineTo(w - rb, -h);
  s.quadraticCurveTo(w, -h, w, -h + rb);
  s.lineTo(w, h - r);
  s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(-w + r, h);
  s.quadraticCurveTo(-w, h, -w, h - r);
  s.lineTo(-w, -h + rb);
  s.quadraticCurveTo(-w, -h, -w + rb, -h);
  const bev = 0.35;
  const g = new THREE.ExtrudeGeometry(s, { depth: CAR_LEN - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: 0.12, bevelSegments: 4, curveSegments: 6 });
  g.translate(0, 0, -(CAR_LEN - bev * 2) / 2);
  g.computeVertexNormals();
  return g;
}

/** Livery and lights live in the shader, in the car's own coordinates. */
function carMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: "#e9ecef", roughness: 0.32, metalness: 0.35 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vO;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvO = position;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vO;
        float band(float v, float a, float b) { return smoothstep(a - 0.02, a + 0.02, v) * (1.0 - smoothstep(b - 0.02, b + 0.02, v)); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        float side = step(${(CAR_W / 2 - 0.05).toFixed(2)}, abs(vO.x));
        float endZ = step(${(CAR_LEN / 2 - 0.4).toFixed(2)}, abs(vO.z));
        // doors: four per side, every 5.4 m
        float dz = abs(fract((vO.z + ${(CAR_LEN / 2).toFixed(2)}) / 5.4 - 0.5) - 0.5) * 5.4;
        float door = side * step(dz, 0.7) * band(vO.y, -1.45, 1.15);
        // windows between the doors, and the cab glass on the ends
        float win = side * (1.0 - step(dz, 0.85)) * band(vO.y, 0.05, 1.05);
        float cab = endZ * band(vO.y, 0.1, 1.2) * step(abs(vO.x), 1.15);
        float stripe = band(vO.y, -0.55, -0.2) * (1.0 - door);
        float skirt = 1.0 - step(-1.55, vO.y);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.06, 0.32, 0.72), stripe);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.65, 0.7), door * 0.6);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.04, 0.05, 0.07), max(max(win, cab), skirt));
        `)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        // warm cabin light through the windows, softer through the door glass
        totalEmissiveRadiance += vec3(1.0, 0.93, 0.8) * (2.2 * win + 0.9 * door * band(vO.y, 0.05, 1.0));
        totalEmissiveRadiance += vec3(0.25, 0.6, 1.0) * 0.5 * stripe;
        totalEmissiveRadiance += vec3(0.5, 0.65, 0.8) * 0.35 * cab;`);
  };
  return m;
}

type Route = { pts: Pt[]; cum: number[]; s0: number };

/** The elevated Hyderabad Metro Blue Line on its real alignment: twin decks on T-cap pillars, and two 3-car trains. */
export const Metro = ({ rail, time }: { rail: Rail[]; time: number }) => {
  const tracks = useMemo(() => rail.filter((r) => r.pts.length > 4), [rail]);

  const deck = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    const pillarAt: Pt[] = [];
    for (const r of tracks) {
      for (let i = 1; i < r.pts.length; i++) {
        const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i];
        const L = Math.hypot(bx - ax, bz - az);
        if (L < 0.5) continue;
        const yaw = Math.atan2(bx - ax, bz - az);
        // U-girder: slab plus two low side walls
        for (const [w, h, off, y] of [[4.6, 0.9, 0, DECK_Y], [0.25, 1.1, 2.2, DECK_Y + 0.95], [0.25, 1.1, -2.2, DECK_Y + 0.95]] as const) {
          const g = new THREE.BoxGeometry(w, h, L + 0.4);
          g.translate(off, y, 0);
          g.rotateY(yaw);
          g.translate((ax + bx) / 2, 0, (az + bz) / 2);
          parts.push(g);
        }
      }
      const cum = polyLen(r.pts);
      for (let s = 15; s < cum[cum.length - 1]; s += 30) {
        const [x, z] = at(r.pts, cum, s);
        pillarAt.push([x, z]);
      }
    }
    // twin tracks share one pillar: merge pillar spots that sit side by side
    const used = new Array(pillarAt.length).fill(false);
    for (let i = 0; i < pillarAt.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      let [x, z] = pillarAt[i];
      let span = 4.6, yaw = 0;
      for (let j = i + 1; j < pillarAt.length; j++) {
        if (used[j]) continue;
        const d = Math.hypot(pillarAt[j][0] - x, pillarAt[j][1] - z);
        if (d < 14) {
          used[j] = true;
          yaw = Math.atan2(pillarAt[j][0] - x, pillarAt[j][1] - z);
          span = d + 4.6;
          x = (x + pillarAt[j][0]) / 2;
          z = (z + pillarAt[j][1]) / 2;
          break;
        }
      }
      const p = new THREE.CylinderGeometry(1.0, 1.15, DECK_Y - 1.6, 14);
      p.translate(x, (DECK_Y - 1.6) / 2, z);
      parts.push(p);
      const cap = new THREE.BoxGeometry(1.6, 1.2, span);
      cap.rotateY(yaw);
      cap.translate(x, DECK_Y - 1.05, z);
      parts.push(cap);
    }
    return mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)));
  }, [tracks]);
  const deckMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a8e94", roughness: 0.85 }), []);

  // Two directions on the real alignment past Cyber Towers and over the HITEC City Road bus stop.
  const routes = useMemo((): Route[] => {
    const southIn = tracks.find((r) => startsNear(r, -429, 926));
    const toEast = tracks.find((r) => startsNear(r, 62, -39));
    const eastOut = tracks.find((r) => startsNear(r, 159, 99) && r.pts.length > 100);
    const toTowers = tracks.find((r) => startsNear(r, 155, 102));
    const northOut = tracks.find((r) => startsNear(r, 61, -34));
    if (!southIn || !toEast || !eastOut || !toTowers || !northOut) return [];
    const a = chain([southIn.pts, toEast.pts, eastOut.pts]);
    const b = chain([[...eastOut.pts].reverse(), toTowers.pts, northOut.pts]);
    const ca = polyLen(a), cb = polyLen(b);
    // Train A passes over the bus stop while the camera is at street level (~27.4 s).
    const sStop = nearestS(a, ca, STOP[0], STOP[1]);
    // Train B crosses north of the towers during the closing orbit (~33.5 s).
    const sTower = nearestS(b, cb, -20, -70);
    return [
      { pts: a, cum: ca, s0: sStop + 30 - SPEED * 27.4 },
      { pts: b, cum: cb, s0: sTower - SPEED * 33.5 },
    ];
  }, [tracks]);

  const body = useMemo(() => carBody(), []);
  const carMat = useMemo(() => carMaterial(), []);
  const bogie = useMemo(() => new THREE.BoxGeometry(2.3, 0.6, 2.6), []);
  const darkMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1b1d21", roughness: 0.7 }), []);
  const headMat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.8, 3.4) }), []);
  const tailMat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(3.5, 0.15, 0.1) }), []);
  const lamp = useMemo(() => new THREE.SphereGeometry(0.16, 10, 8), []);

  return (
    <group>
      <mesh geometry={deck} material={deckMat} />
      {routes.map((r, ti) => {
        const head = r.s0 + SPEED * time;
        return [0, 1, 2].map((k) => {
          const s = head - k * (CAR_LEN + CAR_GAP) - CAR_LEN / 2;
          // sample the two bogie points so the car follows the curve like a real one
          const [fx, fz] = at(r.pts, r.cum, s + 7.5);
          const [bx, bz] = at(r.pts, r.cum, s - 7.5);
          const yaw = Math.atan2(fx - bx, fz - bz);
          const end = k === 0 ? 1 : k === 2 ? -1 : 0;
          return (
            <group key={`${ti}-${k}`} position={[(fx + bx) / 2, RIDE, (fz + bz) / 2]} rotation={[0, yaw, 0]}>
              <mesh geometry={body} material={carMat} />
              <mesh geometry={bogie} material={darkMat} position={[0, -CAR_H / 2 - 0.25, 7.5]} />
              <mesh geometry={bogie} material={darkMat} position={[0, -CAR_H / 2 - 0.25, -7.5]} />
              {end !== 0 &&
                [-0.85, 0.85].map((x) => (
                  <mesh key={x} geometry={lamp} material={end === 1 ? headMat : tailMat} position={[x, -0.95, end * (CAR_LEN / 2 + 0.02)]} />
                ))}
            </group>
          );
        });
      })}
    </group>
  );
};
