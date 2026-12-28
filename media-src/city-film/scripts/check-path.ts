// Samples the whole camera path and reports every frame where the camera is inside a building or below the ground.
import { readFileSync } from "node:fs";
import { cameraAt, FILM_FRAMES } from "../src/path";

const fps: { h: number; outer: [number, number][] }[] = JSON.parse(readFileSync(new URL("../data/footprints.json", import.meta.url), "utf8"));
const inside = (x: number, z: number, ring: [number, number][]) => {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
};
const near = (x: number, z: number, ring: [number, number][], m: number) => ring.some(([a, b]) => Math.hypot(a - x, b - z) < m);
const bad: string[] = [];
let maxSpeed = 0;
for (let f = 0; f <= FILM_FRAMES; f += 0.5) {
  const c = cameraAt(f);
  maxSpeed = Math.max(maxSpeed, c.speed);
  const [x, y, z] = c.pos;
  if (y < 1.2) bad.push(`f${f}: below ground (y=${y.toFixed(2)})`);
  for (const b of fps) {
    if (y < b.h + 2 && (inside(x, z, b.outer) || near(x, z, b.outer, 2.5))) { bad.push(`f${f}: inside/too close to a ${b.h} m building at ${x.toFixed(0)},${z.toFixed(0)} y=${y.toFixed(1)}`); break; }
  }
}
console.log(bad.length ? bad.join("\n") : "path clear: no frame inside a building or below the ground");
console.log(`max speed ${maxSpeed.toFixed(0)} m/s`);
