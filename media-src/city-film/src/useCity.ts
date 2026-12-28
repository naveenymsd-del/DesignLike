import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export interface Road { id: number; kind: string; name: string | null; oneway: boolean; lanes: number | null; width: number; pts: [number, number][] }
export interface Rail { id: number; kind: string; name: string | null; bridge: boolean; pts: [number, number][] }
export interface Streets {
  meta: { place: string; landmark: { name: string; lat: number; lon: number; buildingIndex: number }; buildings: number; extent: { minX: number; maxX: number; minZ: number; maxZ: number } };
  roads: Road[];
  rail: Rail[];
}
export interface CityData { geometry: THREE.BufferGeometry; streets: Streets }

let cache: Promise<CityData> | null = null;
function load(): Promise<CityData> {
  if (!cache) {
    cache = Promise.all([
      new GLTFLoader().loadAsync(staticFile("city.glb")),
      fetch(staticFile("streets.json")).then((r) => r.json() as Promise<Streets>),
    ]).then(([gltf, streets]) => {
      let geometry: THREE.BufferGeometry | null = null;
      gltf.scene.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) geometry = (o as THREE.Mesh).geometry;
      });
      if (!geometry) throw new Error("city.glb has no mesh");
      const g = geometry as THREE.BufferGeometry;
      // GLTF prefixes/uppercases custom attributes; normalise back to the names the shaders use.
      for (const name of Object.keys(g.attributes)) {
        const low = name.toLowerCase();
        if (low.endsWith("building") && name !== "_building") { g.setAttribute("_building", g.attributes[name]); g.deleteAttribute(name); }
        if (low.endsWith("height") && name !== "_height") { g.setAttribute("_height", g.attributes[name]); g.deleteAttribute(name); }
      }
      return { geometry, streets };
    });
  }
  return cache;
}

/** Loads the city once and holds the render until it is ready, so the first frame is never black. */
export function useCity(): CityData | null {
  const [data, setData] = useState<CityData | null>(null);
  const [handle] = useState(() => delayRender("Loading city"));
  useEffect(() => {
    load().then((d) => {
      setData(d);
      continueRender(handle);
    });
  }, [handle]);
  return data;
}
