import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { Road, Rail } from "../useCity";
import { GLSL_HASH } from "./hash";

const DRAWN = new Set(["motorway", "trunk", "primary", "secondary", "tertiary", "residential", "unclassified", "living_street", "primary_link", "secondary_link", "tertiary_link", "trunk_link", "pedestrian"]);

/** Ribbons along every real road: uv.x across (0 to 1), uv.y = metres along, plus the road width and class. */
function ribbons(roads: Road[]): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], wid: number[] = [], cls: number[] = [], idx: number[] = [];
  let base = 0;
  for (const r of roads) {
    if (!DRAWN.has(r.kind) || r.pts.length < 2) continue;
    const w = r.width, major = ["motorway", "trunk", "primary", "secondary"].includes(r.kind) ? 2 : r.kind === "tertiary" ? 1 : 0;
    let along = 0;
    for (let i = 0; i < r.pts.length; i++) {
      const p = r.pts[i], a = r.pts[Math.max(0, i - 1)], b = r.pts[Math.min(r.pts.length - 1, i + 1)];
      let dx = b[0] - a[0], dz = b[1] - a[1];
      const L = Math.hypot(dx, dz) || 1;
      dx /= L; dz /= L;
      if (i > 0) along += Math.hypot(p[0] - r.pts[i - 1][0], p[1] - r.pts[i - 1][1]);
      const nx = -dz * w * 0.5, nz = dx * w * 0.5;
      const y = 0.05 + major * 0.02;
      pos.push(p[0] + nx, y, p[1] + nz, p[0] - nx, y, p[1] - nz);
      uv.push(0, along, 1, along);
      wid.push(w, w); cls.push(major, major);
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
  return g;
}

const roadVert = /* glsl */ `
attribute float aWidth; attribute float aClass;
varying vec2 vUv; varying float vW; varying float vC; varying vec3 vWorld;
void main(){ vUv = uv; vW = aWidth; vC = aClass; vec4 w = modelMatrix * vec4(position,1.0); vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w; }`;
const roadFrag = /* glsl */ `
varying vec2 vUv; varying float vW; varying float vC; varying vec3 vWorld;
uniform vec3 fogColor; uniform float fogDensity; uniform float uScan; uniform float uHeat; uniform vec2 uOrigin; uniform float uTime;
${GLSL_HASH}
void main(){
  float across = vUv.x * vW;             // metres from the left edge
  float centre = abs(vUv.x - 0.5) * vW;  // metres from the centre line
  float aa = fwidth(across) * 1.2 + 0.02;
  float curb = 1.0 - smoothstep(0.0, 0.25 + aa, min(across, vW - across));
  float dash = step(0.5, fract(vUv.y / 9.0));
  float centreLine = (1.0 - smoothstep(0.08, 0.08 + aa, centre)) * dash * step(0.5, vC + 0.5) * step(7.5, vW);
  float lanes = 0.0;
  if (vC > 1.5) { float lw = vW / 4.0; float l = abs(fract(across / lw + 0.5) - 0.5) * lw; lanes = (1.0 - smoothstep(0.06, 0.06 + aa, l)) * step(0.5, fract(vUv.y / 6.0 + 0.25)) * (1.0 - step(centre, 0.4)); }
  float wet = fbm(vWorld.xz * 0.08);
  vec3 asphalt = vec3(0.045, 0.05, 0.058) * (0.7 + 0.6 * wet);
  vec3 col = asphalt + vec3(0.55, 0.55, 0.5) * (centreLine + lanes) * 0.35 + vec3(0.25, 0.27, 0.3) * curb * 0.5;
  float dist = length(vWorld - cameraPosition);
  float detail = 1.0 - smoothstep(0.25, 0.9, fwidth(vUv.y / 9.0) * 6.0);
  col = mix(asphalt, col, detail);
  float f = 1.0 - exp(-fogDensity * fogDensity * dist * dist);
  // translucent, so the wet reflections underneath still show through
  float alpha = mix(0.1, 0.8, max(curb, centreLine + lanes));
  vec3 outc = mix(col, fogColor, f);
  // crowd density heat map on the streets, purple (few people) to yellow (many), shown after the ring passes
  if (uHeat > 0.0) {
    float dens = clamp(fbm(vWorld.xz * 0.012) * 1.25 + (1.0 - smoothstep(0.0, 500.0, length(vWorld.xz))) * 0.35 - 0.3, 0.0, 1.0);
    vec3 heat = mix(vec3(0.35, 0.05, 0.6), mix(vec3(0.95, 0.2, 0.45), vec3(1.0, 0.9, 0.2), smoothstep(0.5, 0.9, dens)), smoothstep(0.15, 0.6, dens));
    // pulses of light travelling along each road, faster on bigger roads
    float flow = pow(0.5 + 0.5 * sin(vUv.y * 0.07 - uTime * (2.0 + vC) + vC * 1.7), 10.0);
    float edge = smoothstep(0.35, 0.5, abs(vUv.x - 0.5));
    vec3 glow = heat * (1.15 + flow * 0.9 + edge * 0.45);
    outc = mix(outc, glow, uHeat * 0.85);
    // keep the lane markings readable through the colour
    outc += vec3(0.95, 0.92, 1.0) * (centreLine + lanes) * 0.4 * uHeat * detail;
    alpha = mix(alpha, 0.92, uHeat);
  }
  if (uScan > 0.0) { float behind = uScan - length(vWorld.xz - uOrigin); outc += vec3(0.15, 0.85, 1.0) * exp(-abs(behind) * mix(2.2, 0.35, smoothstep(30.0, 200.0, uScan))) * 1.6; }
  gl_FragColor = vec4(outc, alpha);
}`;

const wetVert = /* glsl */ `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const wetFrag = /* glsl */ `
varying vec3 vW; uniform vec3 fogColor; uniform float fogDensity; uniform float uScan; uniform float uHeat; uniform vec2 uOrigin; uniform float uTime;
${GLSL_HASH}
void main(){
  float puddle = smoothstep(0.45, 0.7, fbm(vW.xz * 0.05)) ;
  float grit = fbm(vW.xz * 0.9) * 0.5 + fbm(vW.xz * 3.1) * 0.5;
  // lower alpha = more of the mirrored city shows through: puddles reflect most
  float a = mix(0.86, 0.5, puddle) + (grit - 0.5) * 0.08;
  vec3 col = vec3(0.012, 0.015, 0.02) * (0.8 + grit * 0.5);
  float d = length(vW - cameraPosition);
  float f = 1.0 - exp(-fogDensity * fogDensity * d * d);
  vec3 outc = mix(col, fogColor, f);
  float oa = mix(a, 1.0, f);
  // cyan scan ring spreading from Cyber Towers: brightest at the front, soft trail behind
  if (uScan > 0.0) {
    float r = length(vW.xz - uOrigin); float behind = uScan - r;
    float sharp = mix(2.2, 0.35, smoothstep(30.0, 200.0, uScan));
    float ring = exp(-abs(behind) * sharp) + step(0.0, behind) * exp(-behind * 0.012) * 0.18 * smoothstep(30.0, 120.0, uScan);
    outc += vec3(0.15, 0.85, 1.0) * ring * 1.4 * (1.0 - f * 0.6);
    oa = max(oa, ring * 0.9);
  }
  gl_FragColor = vec4(outc, oa);
}`;

export const Ground = ({ roads, scan = -1, heat = 0, origin = [0, 0], time = 0 }: { roads: Road[]; rail?: Rail[]; scan?: number; heat?: number; origin?: [number, number]; time?: number }) => {
  const wetMat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: wetVert, fragmentShader: wetFrag, transparent: true, fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uScan: { value: -1 }, uHeat: { value: 0 }, uOrigin: { value: new THREE.Vector2() } }]) }), []);
  const geo = useMemo(() => ribbons(roads), [roads]);
  const mat = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: roadVert, fragmentShader: roadFrag, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uScan: { value: -1 }, uHeat: { value: 0 }, uOrigin: { value: new THREE.Vector2() }, uTime: { value: 0 } }]) }),
    [],
  );
  useLayoutEffect(() => {
    for (const m of [wetMat, mat]) {
      m.uniforms.uScan.value = scan;
      m.uniforms.uOrigin.value.set(origin[0], origin[1]);
      m.uniforms.uHeat.value = heat;
      if (m.uniforms.uTime) m.uniforms.uTime.value = time;
    }
  }, [wetMat, mat, scan, heat, origin, time]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={wetMat} renderOrder={0}>
        <planeGeometry args={[4000, 4000]} />
      </mesh>
      <mesh geometry={geo} material={mat} renderOrder={1} />
    </group>
  );
};
