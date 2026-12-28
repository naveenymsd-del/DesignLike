import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Road } from "../useCity";
import { hash1, hash2 } from "./hash";
import { AUTO_PAINT, BUS_PAINT, KINDS, PAINT, useFleet, type Kind } from "./vehicles";

const DRIVE: Record<string, number> = { motorway: 16, trunk: 15, primary: 13, secondary: 11, tertiary: 9, primary_link: 9, secondary_link: 8, tertiary_link: 7, trunk_link: 9, residential: 6, unclassified: 6 };

interface Lane { pts: [number, number][]; cum: number[]; L: number; dir: 1 | -1; off: number; speed: number; cars: number[]; major: boolean }

/** Builds lanes on the real roads. India keeps left, so each lane sits left of its travel direction. */
function lanes(roads: Road[]): Lane[] {
  const out: Lane[] = [];
  for (const r of roads) {
    const sp = DRIVE[r.kind];
    if (!sp || r.pts.length < 2) continue;
    const cum = [0];
    for (let i = 1; i < r.pts.length; i++) cum.push(cum[i - 1] + Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]));
    const L = cum[cum.length - 1];
    if (L < 20) continue;
    const dirs: (1 | -1)[] = r.oneway ? [1] : [1, -1];
    for (const dir of dirs) {
      const density = r.kind.startsWith("resid") || r.kind === "unclassified" ? 90 : 38;
      const n = Math.max(1, Math.floor(L / density));
      const cars = Array.from({ length: n }, (_, k) => (k + hash2(r.id, k * 2 + (dir > 0 ? 0 : 1)) * 0.7) / n);
      out.push({ pts: r.pts, cum, L, dir, off: r.oneway ? 0 : r.width * 0.25, speed: sp * (0.8 + 0.4 * hash2(r.id, dir)), cars, major: sp >= 11 });
    }
  }
  return out;
}

function sample(l: Lane, s: number): [number, number, number, number] {
  let i = 1;
  while (i < l.cum.length - 1 && l.cum[i] < s) i++;
  const a = l.pts[i - 1], b = l.pts[i];
  const seg = l.cum[i] - l.cum[i - 1] || 1;
  const t = (s - l.cum[i - 1]) / seg;
  let dx = (b[0] - a[0]) / seg, dz = (b[1] - a[1]) / seg;
  dx *= l.dir; dz *= l.dir;
  // left of travel (x east, z south): left = (dz, -dx)
  return [a[0] + (b[0] - a[0]) * t + dz * l.off, a[1] + (b[1] - a[1]) * t - dx * l.off, dx, dz];
}

const vert = /* glsl */ `
attribute vec2 aDir; uniform float uScale;
varying float vFront; varying float vFog;
uniform float fogDensity;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec3 toCam = normalize(cameraPosition - position);
  vFront = dot(normalize(vec3(aDir.x, 0.0, aDir.y)), toCam);
  float d = -mv.z; vFog = exp(-fogDensity * fogDensity * d * d);
  gl_PointSize = clamp(uScale * 0.5 / d, 2.2, 9.0);
  gl_Position = projectionMatrix * mv;
}`;
const frag = /* glsl */ `
varying float vFront; varying float vFog;
void main(){
  vec2 c = gl_PointCoord - 0.5; float r = length(c);
  float a = smoothstep(0.5, 0.0, r);
  vec3 head = vec3(1.0, 0.93, 0.8) * 3.2, tail = vec3(1.0, 0.1, 0.05) * 2.6;
  vec3 col = mix(tail, head, smoothstep(-0.15, 0.15, vFront));
  gl_FragColor = vec4(col * a * vFog, a * vFog);
}`;

type Slot = { kind: Kind; at: number };

/** Which model each car is: buses only on main roads, autos common everywhere, then sedans, hatchbacks and SUVs. */
function assign(ls: Lane[]): { slots: Slot[]; counts: Record<Kind, number> } {
  const counts = { sedan: 0, hatch: 0, suv: 0, auto: 0, bus: 0 } as Record<Kind, number>;
  const slots: Slot[] = [];
  let i = 0;
  for (const l of ls) {
    for (let c = 0; c < l.cars.length; c++) {
      const h = hash1(i * 7.31 + 3.7);
      const kind: Kind = l.major && h < 0.06 ? "bus" : h < 0.24 ? "auto" : h < 0.52 ? "sedan" : h < 0.8 ? "hatch" : "suv";
      slots.push({ kind, at: counts[kind]++ });
      i++;
    }
  }
  return { slots, counts };
}

/** Cars, autos and buses on the real roads, plus a glow sprite at each for distance; all from the frame number. */
export const Traffic = ({ roads, time, height }: { roads: Road[]; time: number; height: number }) => {
  const fleet = useFleet();
  const ls = useMemo(() => lanes(roads), [roads]);
  const count = useMemo(() => ls.reduce((s, l) => s + l.cars.length, 0), [ls]);
  const { slots, counts } = useMemo(() => assign(ls), [ls]);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("aDir", new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    return g;
  }, [count]);
  const mat = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uScale: { value: 1 } }]) }),
    [],
  );
  // two instanced meshes per model: tinted paint, and the rest (glass, tyres, lamps...)
  const meshes = useMemo(() => {
    if (!fleet) return [];
    const out: THREE.InstancedMesh[] = [];
    for (const kind of KINDS) {
      const n = counts[kind];
      if (!n) continue;
      const m = fleet[kind];
      const paint = new THREE.InstancedMesh(m.paint, m.paintMat, n);
      const c = new THREE.Color();
      for (let k = 0; k < n; k++) {
        const hex = kind === "auto" ? AUTO_PAINT : kind === "bus" ? BUS_PAINT : PAINT[Math.floor(hash1(k * 13.7 + kind.length) * PAINT.length)];
        paint.setColorAt(k, c.set(hex));
      }
      const rest = new THREE.InstancedMesh(m.rest, m.restMats, n);
      paint.userData = { kind };
      rest.userData = { kind };
      paint.frustumCulled = rest.frustumCulled = false;
      out.push(paint, rest);
    }
    return out;
  }, [fleet, counts]);
  const lights = useRef<THREE.Points>(null);
  const group = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    const pts = lights.current, g = group.current;
    if (!pts || !g) return;
    const lm = pts.material as THREE.ShaderMaterial, lg = pts.geometry;
    lm.uniforms.uScale.value = height * 1.0;
    const p = lg.attributes.position.array as Float32Array, d = lg.attributes.aDir.array as Float32Array;
    const byKind = new Map<Kind, THREE.InstancedMesh[]>();
    for (const o of g.children) {
      const im = o as THREE.InstancedMesh;
      const kind = im.userData.kind as Kind | undefined;
      if (!im.isInstancedMesh || !kind) continue;
      byKind.set(kind, [...(byKind.get(kind) ?? []), im]);
    }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), at = new THREE.Vector3();
    let k = 0;
    for (const l of ls) {
      for (const c of l.cars) {
        let s = (c * l.L + l.speed * time) % l.L;
        if (l.dir < 0) s = l.L - s;
        const [x, z, dx, dz] = sample(l, s);
        p[k * 3] = x; p[k * 3 + 1] = 0.7; p[k * 3 + 2] = z;
        d[k * 2] = dx; d[k * 2 + 1] = dz;
        const slot = slots[k];
        const ims = byKind.get(slot.kind);
        if (ims) {
          q.setFromAxisAngle(up, Math.atan2(dx, dz));
          m4.compose(at.set(x, 0, z), q, one);
          for (const im of ims) im.setMatrixAt(slot.at, m4);
        }
        k++;
      }
    }
    lg.attributes.position.needsUpdate = true;
    lg.attributes.aDir.needsUpdate = true;
    for (const ims of byKind.values()) for (const im of ims) im.instanceMatrix.needsUpdate = true;
  }, [ls, slots, meshes, time, height]);
  return (
    <>
      <group ref={group}>
        {meshes.map((m) => (
          <primitive key={m.uuid} object={m} />
        ))}
      </group>
      <points ref={lights} geometry={geo} material={mat} frustumCulled={false} />
    </>
  );
};
