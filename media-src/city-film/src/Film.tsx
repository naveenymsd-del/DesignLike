import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CityScene, type Shot } from "./scene/CityScene";
import { cameraAt, FPS } from "./path";
import { useCity } from "./useCity";
import { Credit, Hud } from "./Hud";
import { STOP } from "./people";

/** Film beats, in 30 fps frames. Everything below depends only on the frame number. */
export const BEATS = {
  riseEnd: 150,
  scanStart: 560,
  scanSpeed: 8.5, // metres per frame: a steady ring
  heatOn: 150, // 0:05
  peopleScan: 826,
  peopleRing: 0.9, // metres per frame: the small ring at the stop
  peopleRingMax: 30,
  lightsOutStart: 1000,
  lightsOutEnd: 1055,
  creditStart: 1080,
};

export const Film = ({ fpsScale = 1 }: { fpsScale?: number }) => {
  const raw = useCurrentFrame();
  const f = raw / fpsScale; // the 120 fps version shows exactly the same timing
  const city = useCity();
  const cam = cameraAt(f);
  const shot: Shot = { pos: cam.pos, look: cam.look, fov: cam.fov, roll: cam.roll };
  const { width, height } = useVideoConfig();
  const bigScan = f >= BEATS.scanStart ? (f - BEATS.scanStart) * BEATS.scanSpeed : -1;
  const smallScan = f >= BEATS.peopleScan ? (f - BEATS.peopleScan) * BEATS.peopleRing : -1;
  const atStop = smallScan > 0 && smallScan <= BEATS.peopleRingMax;
  const scanRadius = atStop ? smallScan : bigScan > 0 && bigScan <= 1400 ? bigScan : -1;
  const nearStop = Math.hypot(cam.pos[0] - STOP[0], cam.pos[2] - STOP[1]) < 700;
  // crowd-density roads from 0:05 to the end: full from the air, softer at street level so cars and markings read,
  // dimmed when the grid goes down so the last window carries the ending
  const heatIn = interpolate(f, [BEATS.heatOn, BEATS.heatOn + 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const low = interpolate(cam.pos[1], [6, 30], [0.55, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dim = interpolate(f, [BEATS.lightsOutStart, BEATS.lightsOutEnd], [1, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const heat = heatIn * low * dim;
  const windowsOn = interpolate(f, [BEATS.lightsOutStart, BEATS.lightsOutEnd], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <CityScene
        shot={shot}
        frame={Math.floor(f)}
        state={{
          time: f / FPS,
          rise: interpolate(f, [0, BEATS.riseEnd], [0, 1.5], { extrapolateRight: "clamp" }),
          scanRadius,
          scanOrigin: atStop ? STOP : [0, 0],
          windowsOn,
          keepBuilding: city?.streets.meta.landmark.buildingIndex ?? -1,
          // the one window left on: floor 6, on the facade facing the final camera
          keepWindow: [6, Math.atan2(30, 238)],
          heat,
          clouds: 1,
          rain: true,
          people: nearStop,
        }}
      />
      <Hud f={f} cam={cam} width={width} height={height} peopleScan={BEATS.peopleScan} ringSpeed={BEATS.peopleRing} fadeOut={BEATS.creditStart - 20} />
      {f >= BEATS.creditStart && <Credit f={f} start={BEATS.creditStart} />}
    </AbsoluteFill>
  );
};
