import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { useLayoutEffect, useMemo, type ReactNode } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
import { useCity, type CityData } from "../useCity";
import { CityMesh } from "./CityMesh";
import { Ground } from "./Ground";
import { Traffic } from "./Traffic";
import { Lamps } from "./Lamps";
import { Metro } from "./Metro";
import { Clouds, Rain } from "./Atmosphere";
import { Crowd } from "./Crowd";
import { hash1 } from "./hash";

export interface Shot {
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  roll?: number;
}

const FOG = "#0a1224";

const Rig = ({ shot }: { shot: Shot }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...shot.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(...shot.look);
    if (shot.roll) camera.rotateZ(shot.roll);
    Object.assign(camera, { fov: shot.fov, near: Math.max(0.3, Math.min(8, shot.pos[1] * 0.012)), far: 7000 });
    camera.updateProjectionMatrix();
  }, [camera, shot]);
  return null;
};

export interface SceneState {
  time: number;
  rise?: number;
  scanRadius?: number;
  scanOrigin?: [number, number];
  windowsOn?: number;
  keepBuilding?: number;
  keepWindow?: [number, number];
  heat?: number;
  rain?: boolean;
  clouds?: number;
  people?: boolean;
}

function World({ city, shot, s, children }: { city: CityData; shot: Shot; s: SceneState; children?: ReactNode }) {
  const look = {
    time: s.time,
    rise: s.rise ?? 1.5,
    scanRadius: s.scanRadius ?? -1,
    scanOrigin: s.scanOrigin ?? ([0, 0] as [number, number]),
    windowsOn: s.windowsOn ?? 1,
    keepBuilding: s.keepBuilding ?? -1,
    keepWindow: s.keepWindow ?? ([3, 0] as [number, number]),
  };
  const cam = useMemo(() => new THREE.Vector3(...shot.pos), [shot]);
  return (
    <>
      <Rig shot={shot} />
      <color attach="background" args={[FOG]} />
      <fogExp2 attach="fog" args={[FOG, 0.00085]} />
      <hemisphereLight args={["#4a5f90", "#0a0806", 0.9]} />
      <directionalLight position={[-300, 600, -200]} intensity={0.35} color="#8fa6d8" />
      <CityMesh geometry={city.geometry} look={look} />
      <Ground roads={city.streets.roads} rail={city.streets.rail} scan={s.scanRadius ?? -1} heat={s.heat ?? 0} origin={s.scanOrigin ?? [0, 0]} time={s.time} />
      {s.people && <Crowd time={s.time} />}
      <Lamps roads={city.streets.roads} />
      <Metro rail={city.streets.rail} time={s.time} />
      <Traffic roads={city.streets.roads} time={s.time} height={1080} />
      {(s.clouds ?? 1) > 0 && <Clouds time={s.time} density={s.clouds ?? 1} camY={shot.pos[1]} />}
      {s.rain !== false && <Rain time={s.time} center={cam} />}
      {children}
      <EffectComposer multisampling={4}>
        <Bloom luminanceThreshold={0.55} luminanceSmoothing={0.25} intensity={1.15} mipmapBlur radius={0.7} />
        <Vignette offset={0.28} darkness={0.62} />
      </EffectComposer>
    </>
  );
}

/** Film grain from a fixed hashed texture, shifted by frame: deterministic, unlike postprocessing's Noise. */
const Grain = ({ frame }: { frame: number }) => {
  const url = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    if (!g) return "";
    const img = g.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) {
      const v = Math.floor(hash1(i + 17) * 255);
      img.data.set([v, v, v, 22], i * 4);
    }
    g.putImageData(img, 0, 0);
    return c.toDataURL();
  }, []);
  const ox = Math.floor(hash1(frame * 2 + 1) * 256), oy = Math.floor(hash1(frame * 2 + 2) * 256);
  return <AbsoluteFill style={{ backgroundImage: `url(${url})`, backgroundPosition: `${ox}px ${oy}px`, mixBlendMode: "overlay", opacity: 0.55, pointerEvents: "none" }} />;
};

export const CityScene = ({ shot, state, frame, children }: { shot: Shot; state: SceneState; frame: number; children?: ReactNode }) => {
  const { width, height } = useVideoConfig();
  const city = useCity();
  return (
    <AbsoluteFill style={{ background: FOG }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: false, powerPreference: "high-performance" }} camera={{ fov: shot.fov, near: 0.5, far: 7000 }}>
        {city && (
          <World city={city} shot={shot} s={state}>
            {children}
          </World>
        )}
      </ThreeCanvas>
      <Grain frame={frame} />
    </AbsoluteFill>
  );
};
