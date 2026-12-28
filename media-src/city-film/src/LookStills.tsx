import { useCurrentFrame } from "remotion";
import { CityScene, type Shot } from "./scene/CityScene";

export const LOOK_SHOTS: Record<string, Shot> = {
  high: { pos: [-620, 520, 760], look: [40, 0, -40], fov: 38 },
  towers: { pos: [-150, 34, 330], look: [60, 26, 120], fov: 52 },
  street: { pos: [-118, 3.4, -222], look: [-215, 9, -350], fov: 56 },
  down: { pos: [10, 900, 12], look: [0, 0, 0], fov: 42 },
};

export const LookStill = ({ shot }: { shot: keyof typeof LOOK_SHOTS }) => {
  const frame = useCurrentFrame();
  return <CityScene shot={LOOK_SHOTS[shot]} state={{ time: 12 + frame / 30, clouds: shot === "down" ? 0 : 1, rain: shot !== "down" }} frame={frame} />;
};
