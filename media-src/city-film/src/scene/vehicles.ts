import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** The vehicle models made in media-src/blender/vehicles/vehicles.py (original, no brands). */
export const KINDS = ["sedan", "hatch", "suv", "auto", "bus"] as const;
export type Kind = (typeof KINDS)[number];

export interface Model {
  /** the "Paint" parts, tinted per instance */
  paint: THREE.BufferGeometry;
  paintMat: THREE.MeshStandardMaterial;
  /** everything else, one geometry with a group per material */
  rest: THREE.BufferGeometry;
  restMats: THREE.Material[];
  length: number;
}
export type Fleet = Record<Kind, Model>;

/** keep only position and normal so every part merges cleanly */
function clean(g: THREE.BufferGeometry, m: THREE.Matrix4) {
  const out = new THREE.BufferGeometry();
  const src = g.index ? g.toNonIndexed() : g;
  out.setAttribute("position", src.attributes.position.clone());
  out.setAttribute("normal", src.attributes.normal.clone());
  out.applyMatrix4(m);
  return out;
}

function toModel(scene: THREE.Group): Model {
  scene.updateMatrixWorld(true);
  const paint: THREE.BufferGeometry[] = [];
  const byMat = new Map<string, { mat: THREE.Material; geos: THREE.BufferGeometry[] }>();
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mat = mesh.material as THREE.MeshStandardMaterial;
    const g = clean(mesh.geometry, mesh.matrixWorld);
    if (mat.name === "Paint") paint.push(g);
    else {
      const e = byMat.get(mat.name) ?? { mat, geos: [] };
      e.geos.push(g);
      byMat.set(mat.name, e);
    }
  });
  const restMats: THREE.Material[] = [];
  const restGeos: THREE.BufferGeometry[] = [];
  for (const { mat, geos } of byMat.values()) {
    const m = mat as THREE.MeshStandardMaterial;
    if (m.name === "Glass") Object.assign(m, { roughness: 0.04, metalness: 0.9, envMapIntensity: 1 });
    restMats.push(m);
    restGeos.push(geos.length > 1 ? (mergeGeometries(geos) as THREE.BufferGeometry) : geos[0]);
  }
  const rest = mergeGeometries(restGeos, true) as THREE.BufferGeometry;
  const paintGeo = mergeGeometries(paint) as THREE.BufferGeometry;
  // little to reflect at night, so low metalness keeps the paint colour readable under street lamps
  const paintMat = new THREE.MeshStandardMaterial({ color: "#ffffff", metalness: 0.15, roughness: 0.34 });
  paintGeo.computeBoundingBox();
  const bb = paintGeo.boundingBox as THREE.Box3;
  return { paint: paintGeo, paintMat, rest, restMats, length: bb.max.z - bb.min.z };
}

let cache: Promise<Fleet> | null = null;
function load(): Promise<Fleet> {
  if (!cache) {
    const loader = new GLTFLoader();
    cache = Promise.all(KINDS.map((k) => loader.loadAsync(staticFile(`vehicles/${k}.glb`)))).then((list) => {
      const fleet = {} as Fleet;
      list.forEach((g, i) => (fleet[KINDS[i]] = toModel(g.scene)));
      return fleet;
    });
  }
  return cache;
}

export function useFleet(): Fleet | null {
  const [fleet, setFleet] = useState<Fleet | null>(null);
  const [handle] = useState(() => delayRender("Loading vehicles"));
  useEffect(() => {
    load().then((f) => {
      setFleet(f);
      continueRender(handle);
    });
  }, [handle]);
  return fleet;
}

/** Real-world paint mix on Indian roads: mostly white and silver. */
export const PAINT = ["#e9e9e6", "#e9e9e6", "#e9e9e6", "#b9bcc0", "#b9bcc0", "#6c7076", "#1b1c1f", "#8a1d1d", "#1f3c6b", "#5a4632", "#e9e9e6"];
export const AUTO_PAINT = "#2f6b3a";
export const BUS_PAINT = "#d9d6cf";
