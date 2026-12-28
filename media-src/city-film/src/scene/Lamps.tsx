import { useMemo } from "react";
import * as THREE from "three";
import type { Road } from "../useCity";

const LIT = new Set(["motorway", "trunk", "primary", "secondary", "tertiary", "primary_link", "secondary_link", "tertiary_link", "trunk_link", "residential", "unclassified"]);

/** Sodium street lamps every ~30 m on both sides of every real road: a lamp head and a warm pool on the wet ground. */
function lampPositions(roads: Road[]): { x: number; z: number; major: number }[] {
  const out: { x: number; z: number; major: number }[] = [];
  for (const r of roads) {
    if (!LIT.has(r.kind)) continue;
    const major = ["motorway", "trunk", "primary", "secondary"].includes(r.kind) ? 1 : 0;
    const gap = major ? 28 : 38;
    let carry = gap * 0.5;
    for (let i = 1; i < r.pts.length; i++) {
      const a = r.pts[i - 1], b = r.pts[i];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (!L) continue;
      const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
      let s = carry;
      while (s < L) {
        const side = Math.round(s / gap) % 2 === 0 ? 1 : -1;
        const o = r.width * 0.5 + 0.6;
        out.push({ x: a[0] + dx * s + dz * o * side, z: a[1] + dz * s - dx * o * side, major });
        s += gap;
      }
      carry = s - L;
    }
  }
  return out;
}

const poolVert = /* glsl */ `
attribute vec3 aOff; attribute float aSize; varying vec2 vUv; varying float vFog; uniform float fogDensity;
void main(){ vUv = uv; vec3 p = aOff + vec3(position.x, 0.0, position.y) * aSize;
  vec4 mv = viewMatrix * vec4(p, 1.0); float d = -mv.z; vFog = exp(-fogDensity*fogDensity*d*d); gl_Position = projectionMatrix * mv; }`;
const poolFrag = /* glsl */ `
varying vec2 vUv; varying float vFog;
void main(){ float r = length(vUv - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - r), 2.2);
  gl_FragColor = vec4(vec3(1.0, 0.55, 0.2) * a * 0.55 * vFog, 1.0); }`;
const headVert = /* glsl */ `
uniform float uScale; varying float vFog; uniform float fogDensity;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); float d = -mv.z; vFog = exp(-fogDensity*fogDensity*d*d);
  gl_PointSize = clamp(uScale * 0.5 / d, 1.4, 7.0); gl_Position = projectionMatrix * mv; }`;
const headFrag = /* glsl */ `
varying float vFog;
void main(){ float r = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, r);
  gl_FragColor = vec4(vec3(1.0, 0.66, 0.32) * 2.4 * a * vFog, a * vFog); }`;

// Reflection streaks: a ground quad under each lamp stretched towards the camera, like light on a wet road.
const streakVert = /* glsl */ `
attribute vec3 aOff; varying vec2 vUv; varying float vFog; uniform float fogDensity;
void main(){
  vUv = uv;
  vec2 toCam = cameraPosition.xz - aOff.xz; float dc = length(toCam); vec2 d = toCam / max(dc, 0.001);
  vec2 side = vec2(-d.y, d.x);
  float len = clamp(dc * 0.22, 4.0, 26.0);
  vec2 p = aOff.xz + d * (uv.y * len) + side * (uv.x - 0.5) * 1.6;
  vec4 mv = viewMatrix * vec4(p.x, 0.15, p.y, 1.0); float fd = -mv.z; vFog = exp(-fogDensity*fogDensity*fd*fd);
  gl_Position = projectionMatrix * mv; }`;
const streakFrag = /* glsl */ `
varying vec2 vUv; varying float vFog;
void main(){ float across = 1.0 - abs(vUv.x - 0.5) * 2.0; float a = max(0.0, pow(max(across, 0.0), 2.5) * (1.0 - vUv.y) * (0.65 + 0.35 * sin(vUv.y * 40.0) * sin(vUv.y * 13.0)));
  gl_FragColor = vec4(vec3(1.0, 0.6, 0.25) * a * 0.9 * vFog, 1.0); }`;

export const Lamps = ({ roads }: { roads: Road[] }) => {
  const lamps = useMemo(() => lampPositions(roads), [roads]);
  const pool = useMemo(() => {
    const base = new THREE.PlaneGeometry(1, 1);
    const g = new THREE.InstancedBufferGeometry();
    g.index = base.index;
    g.setAttribute("position", base.attributes.position);
    g.setAttribute("uv", base.attributes.uv);
    g.setAttribute("aOff", new THREE.InstancedBufferAttribute(new Float32Array(lamps.flatMap((l) => [l.x, 0.12, l.z])), 3));
    g.setAttribute("aSize", new THREE.InstancedBufferAttribute(new Float32Array(lamps.map((l) => (l.major ? 22 : 16))), 1));
    g.instanceCount = lamps.length;
    return g;
  }, [lamps]);
  const heads = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(lamps.flatMap((l) => [l.x, 8.5, l.z]), 3));
    return g;
  }, [lamps]);
  const poles = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const v: number[] = [];
    for (const l of lamps) v.push(l.x, 0, l.z, l.x, 8.6, l.z);
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    return g;
  }, [lamps]);
  const fog = () => THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uScale: { value: 1080 } }]);
  const poolMat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: poolVert, fragmentShader: poolFrag, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12, blending: THREE.AdditiveBlending, fog: true, uniforms: fog() }), []);
  const headMat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: headVert, fragmentShader: headFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true, uniforms: fog() }), []);
  const streakMat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: streakVert, fragmentShader: streakFrag, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12, fog: true, uniforms: fog() }), []);
  return (
    <group>
      <lineSegments geometry={poles}>
        <lineBasicMaterial color="#2a2f3a" />
      </lineSegments>
      <mesh geometry={pool} material={streakMat} frustumCulled={false} renderOrder={3} />
      <mesh geometry={pool} material={poolMat} frustumCulled={false} renderOrder={2} />
      <points geometry={heads} material={headMat} frustumCulled={false} />
    </group>
  );
};
