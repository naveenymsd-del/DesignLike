import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GLSL_HASH, hash1 } from "./hash";

const cloudFrag = /* glsl */ `
varying vec3 vW; uniform float uTime; uniform float uDensity; uniform float uCamY;
${GLSL_HASH}
void main(){
  vec2 p = vW.xz * 0.0022 + vec2(uTime * 0.004, uTime * 0.0015);
  float n = fbm(p) * 0.65 + fbm(p * 2.7 + 3.1) * 0.35;
  float a = smoothstep(0.56 - uDensity * 0.12, 0.86, n);
  // thin out when the camera is inside the layer, so the drop through reads as wisps, not a wall
  float gap = smoothstep(10.0, 140.0, abs(uCamY - vW.y));
  // seen from above, the layers break into sparse wisps so the city reads through them
  float below = step(vW.y, uCamY);
  a *= mix(1.0, smoothstep(0.72, 0.95, n) * 0.6, below);
  float edge = 1.0 - smoothstep(1100.0, 1900.0, length(vW.xz));
  vec3 under = vec3(0.95, 0.45, 0.18) * 0.22, top = vec3(0.07, 0.09, 0.15);
  vec3 col = mix(under, top, smoothstep(0.55, 0.95, n));
  gl_FragColor = vec4(col, a * 0.62 * edge * gap);
}`;
const cloudVert = /* glsl */ `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

/** Low clouds lit orange from the city below. */
export const Clouds = ({ time, density = 1, camY = 0 }: { time: number; density?: number; camY?: number }) => {
  const mats = useMemo(
    () => [0, 1, 2].map(() => new THREE.ShaderMaterial({ vertexShader: cloudVert, fragmentShader: cloudFrag, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: { value: 0 }, uDensity: { value: 1 }, uCamY: { value: 0 } } })),
    [],
  );
  return (
    <group>
      {mats.map((m, i) => {
        m.uniforms.uTime.value = time + i * 37;
        m.uniforms.uDensity.value = density;
        m.uniforms.uCamY.value = camY;
        return (
          <mesh key={i} material={m} rotation={[-Math.PI / 2, 0, i * 0.7]} position={[i * 60, 760 + i * 70, -i * 40]}>
            <planeGeometry args={[4000, 4000]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Thin rain in a box that follows the camera; every drop position is a function of time only. */
export const Rain = ({ time, center, count = 7000 }: { time: number; center: THREE.Vector3; count?: number }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 6), 3));
    return g;
  }, [count]);
  const BOX = 160, H = 120, V = 42;
  const ref = useRef<THREE.LineSegments>(null);
  useLayoutEffect(() => {
  const g = ref.current?.geometry;
  if (!g) return;
  const p = g.attributes.position.array as Float32Array;
  for (let i = 0; i < count; i++) {
    const bx = hash1(i * 3 + 1) * BOX, bz = hash1(i * 3 + 2) * BOX, by = hash1(i * 3 + 3) * H;
    const x = center.x - BOX / 2 + ((bx - center.x) % BOX + BOX) % BOX;
    const z = center.z - BOX / 2 + ((bz - center.z) % BOX + BOX) % BOX;
    const y = center.y - H / 2 + (((by - time * V - center.y) % H) + H) % H;
    p.set([x, y, z, x + 0.18, y + 1.15, z + 0.07], i * 6);
  }
  g.attributes.position.needsUpdate = true;
  }, [count, center, time]);
  return (
    <lineSegments ref={ref} geometry={geo} frustumCulled={false}>
      <lineBasicMaterial color="#9fb6d8" transparent opacity={0.12 * Math.max(0.18, Math.min(1, 1 - (center.y - 40) / 260))} depthWrite={false} />
    </lineSegments>
  );
};
