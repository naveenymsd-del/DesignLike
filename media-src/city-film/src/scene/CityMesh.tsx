import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GLSL_HASH } from "./hash";

export interface CityUniforms {
  uTime: { value: number };
  uScanRadius: { value: number };
  uScanOrigin: { value: THREE.Vector2 };
  uRise: { value: number };
  uWindowsOn: { value: number };
  uKeepBuilding: { value: number };
  uKeepWindow: { value: THREE.Vector2 };
}

export function makeCityUniforms(): CityUniforms {
  return {
    uTime: { value: 0 },
    uScanRadius: { value: -1 },
    uScanOrigin: { value: new THREE.Vector2(0, 0) },
    uRise: { value: 1 },
    uWindowsOn: { value: 1 },
    uKeepBuilding: { value: -1 },
    uKeepWindow: { value: new THREE.Vector2(3, 0) },
  };
}

/**
 * Buildings: dark facades with windows drawn in the shader from the wall position
 * (floors 3.6 m, columns about 4 m), lit in irregular groups with warm and cool tones and some dark floors.
 * The pattern fades to its average glow when a window gets smaller than a pixel, so the distance never flickers.
 * Supports the rise-from-the-ground intro, the cyan scan ring and the "all windows off except one" ending.
 */
export function useCityMaterial(u: CityUniforms, mirror = false): THREE.MeshStandardMaterial {
  return useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color("#1a2130"), roughness: 0.55, metalness: 0.35, side: mirror ? THREE.BackSide : THREE.FrontSide });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
attribute float _building; attribute float _height;
uniform float uRise;
varying vec3 vW; varying vec3 vNw; varying float vB; varying float vH;`,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
float stagger = fract(sin(_building * 12.9898) * 43758.5453) * 0.5;
float rise = clamp((uRise - stagger) / 0.5, 0.0, 1.0);
rise = 1.0 - pow(1.0 - rise, 3.0);
transformed.y *= rise;`,
        )
        .replace(
          "#include <worldpos_vertex>",
          `#include <worldpos_vertex>
vW = (modelMatrix * vec4(transformed, 1.0)).xyz; vNw = normalize(mat3(modelMatrix) * objectNormal); vB = _building; vH = _height;`,
        );
      s.fragmentShader = s.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec3 vW; varying vec3 vNw; varying float vB; varying float vH;
uniform float uTime; uniform float uScanRadius; uniform vec2 uScanOrigin; uniform float uWindowsOn; uniform float uKeepBuilding; uniform vec2 uKeepWindow;
${GLSL_HASH}`,
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
{
  vec3 n = normalize(vNw);
  float wall = 1.0 - step(0.5, abs(n.y));
  vec2 t = normalize(vec2(-n.z, n.x) + 1e-5);
  float u = dot(vW.xz, t);
  float fy = abs(vW.y) / 3.6, fu = u / 4.0;
  float floorId = floor(fy), colId = floor(fu);
  float group = floor((colId + floor(h11(vB * 7.0 + floorId) * 3.0)) / 3.0);
  float darkFloor = step(h21(vec2(vB, floorId)), 0.18);
  float litP = mix(0.35, 0.72, h11(vB * 3.1));
  float lit = step(h31(vec3(vB, floorId, group)), litP) * (1.0 - darkFloor);
  float shop = 1.0 - step(1.0, floorId);
  lit = max(lit, shop * step(0.35, h21(vec2(vB, colId))));
  float topCut = step(abs(vW.y), vH - 1.2);
  vec2 cell = vec2(fract(fu), fract(fy));
  float win = step(0.12, cell.x) * step(cell.x, 0.88) * step(0.28, cell.y) * step(cell.y, 0.82);
  float warm = step(0.38, h31(vec3(vB, floorId, group * 1.7)));
  vec3 cWarm = vec3(1.0, 0.62, 0.30), cCool = vec3(0.62, 0.78, 1.0);
  vec3 col = mix(cCool, cWarm, warm) * (0.55 + 0.6 * h31(vec3(vB, floorId, colId)));
  col = mix(col, vec3(1.0, 0.74, 0.45) * 1.25, shop);
  // fade the grid to its average when a window is smaller than about a pixel
  float px = max(fwidth(fy), fwidth(fu));
  float detail = 1.0 - smoothstep(0.18, 0.6, px);
  vec3 sharp = col * lit * win;
  vec3 avg = mix(cCool, cWarm, 0.62) * litP * 0.34 * (1.0 - 0.18);
  vec3 glow = mix(avg, sharp, detail) * wall * topCut;
  float mull = (1.0 - smoothstep(0.0, 0.04, min(fract(fu), 1.0 - fract(fu)))) * detail;
  float slab = (1.0 - smoothstep(0.0, 0.05, min(fract(fy), 1.0 - fract(fy)))) * detail;
  vec3 facade = vec3(0.007, 0.009, 0.013) * (mull + slab * 0.7) * wall * topCut;
  float skyRefl = wall * (1.0 - lit * win) * win * detail * 0.06 * (0.5 + 0.5 * h31(vec3(vB, floorId, colId * 0.5)));
  glow += facade + vec3(0.25, 0.32, 0.5) * skyRefl;
  // ending: every window off except the kept building
  // ending: one window (floor uKeepWindow.x, on the facade facing angle uKeepWindow.y in the xz plane) of the kept building stays on
  float keepB = (1.0 - step(0.5, abs(vB - uKeepBuilding))) * step(0.0, uKeepBuilding);
  vec2 kd = vec2(cos(uKeepWindow.y), sin(uKeepWindow.y));
  float across = abs(vW.x * kd.y - vW.z * kd.x);
  float keepW = keepB * (1.0 - step(0.5, abs(floorId - uKeepWindow.x))) * (1.0 - step(1.6, across)) * step(0.0, dot(vW.xz, kd)) * win * wall;
  glow = glow * uWindowsOn + keepW * (1.0 - uWindowsOn) * vec3(1.0, 0.7, 0.38) * 1.8;
  totalEmissiveRadiance += glow * 1.15;
  // roofs: a touch lighter than the night, with a parapet line
  float roof = step(0.5, abs(n.y));
  totalEmissiveRadiance += vec3(0.022, 0.026, 0.036) * roof * (0.7 + 0.6 * h11(vB * 5.3));
  // thin glowing edges at roof lines
  float roofEdge = wall * smoothstep(vH - 0.6, vH - 0.05, abs(vW.y));
  totalEmissiveRadiance += vec3(0.35, 0.42, 0.6) * roofEdge * 0.6;
  // cyan scan ring: bright front, soft trail; buildings light from the ground to the roof as it passes
  if (uScanRadius > 0.0) {
    float d = length(vW.xz - uScanOrigin);
    float behind = uScanRadius - d;
    float front = exp(-abs(behind) * 0.25) * step(-2.0, behind);
    float climb = clamp(behind / 25.0, 0.0, 1.0);
    float lift = step(abs(vW.y), climb * (vH + 1.0)) * exp(-max(behind - 25.0, 0.0) * 0.03) * step(0.0, behind);
    float edge = max(roofEdge, wall * (1.0 - smoothstep(0.0, 0.08, min(fract(fu), 1.0 - fract(fu)))));
    totalEmissiveRadiance += vec3(0.15, 0.85, 1.0) * (front * 1.6 + lift * edge * 2.4);
  }
}`,
        );
    };
    m.customProgramCacheKey = () => "city-v2";
    m.userData.cityUniforms = u;
    return m;
  }, [u, mirror]);
}

/** The city plus its mirror image under the wet ground (the classic wet-street reflection). */
export interface CityLook {
  time: number;
  rise: number;
  scanRadius: number;
  scanOrigin: [number, number];
  windowsOn: number;
  keepBuilding: number;
  keepWindow: [number, number];
}

export const CityMesh = ({ geometry, look }: { geometry: THREE.BufferGeometry; look: CityLook }) => {
  const uniforms = useMemo(() => makeCityUniforms(), []);
  const material = useCityMaterial(uniforms);
  const mirror = useCityMaterial(uniforms, true);
  const ref = useRef<THREE.Mesh>(null);
  // both materials share one uniforms object; reach it through the rendered mesh
  useLayoutEffect(() => {
    const m = ref.current?.material as THREE.MeshStandardMaterial | undefined;
    const u = m?.userData.cityUniforms as CityUniforms | undefined;
    if (!u) return;
    u.uTime.value = look.time;
    u.uRise.value = look.rise;
    u.uScanRadius.value = look.scanRadius;
    u.uScanOrigin.value.set(...look.scanOrigin);
    u.uWindowsOn.value = look.windowsOn;
    u.uKeepBuilding.value = look.keepBuilding;
    u.uKeepWindow.value.set(...look.keepWindow);
  }, [look]);
  return (
    <>
      <mesh ref={ref} geometry={geometry} material={material} />
      <mesh geometry={geometry} material={mirror} scale={[1, -1, 1]} />
    </>
  );
};
