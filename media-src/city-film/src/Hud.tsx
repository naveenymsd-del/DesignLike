import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import * as THREE from "three";
import type { CamSample } from "./path";
import { FPS } from "./path";
import { PEOPLE, STOP, personAt } from "./people";

const MONO = "IBM Plex Mono";
loadFont({ family: MONO, url: staticFile("fonts/ibm-plex-mono-latin-400-normal.woff2"), weight: "400" });
loadFont({ family: MONO, url: staticFile("fonts/ibm-plex-mono-latin-500-normal.woff2"), weight: "500" });

const WHITE = "rgba(240,244,250,0.92)";
const DIM = "rgba(240,244,250,0.5)";
const ORANGE = "#ff8a3d";
const ORIGIN = { lat: 17.4505, lon: 78.3812 }; // Cyber Towers, the scene origin

/** One line of radio talk: who, what, and the 30 fps frame it starts typing. Silent film, so it is captioned. */
export const RADIO: { f: number; who: string; text: string }[] = [
  { f: 24, who: "OPS", text: "Unit 7, you're over HITEC City. Rain's holding." },
  { f: 138, who: "OPS", text: "Crowd density overlay is live." },
  { f: 250, who: "U7", text: "Dropping under the cloud line now." },
  { f: 362, who: "U7", text: "On Kondapur road, heading for the towers." },
  { f: 540, who: "OPS", text: "Sweep out from Cyber Towers." },
  { f: 686, who: "OPS", text: "Busiest junction is by the metro." },
  { f: 790, who: "U7", text: "Bus stop on HITEC City Road. Checking faces." },
  { f: 880, who: "U7", text: "Nine people. None of them match." },
  { f: 998, who: "OPS", text: "Power's going down across the grid." },
  { f: 1058, who: "U7", text: "One light still on. Sixth floor." },
];

type AreaState = "WAIT" | "SCAN" | "CLEAR";
const AREAS: { name: string; scan: number; clear: number }[] = [
  { name: "Kondapur road", scan: 222, clear: 400 },
  { name: "Cyber Towers", scan: 445, clear: 725 },
  { name: "Madhapur grid", scan: 690, clear: 750 },
  { name: "HITEC City Rd bus stop", scan: 768, clear: 905 },
];

const STATUS: { f: number; text: string }[] = [
  { f: 0, text: "Descending" },
  { f: 222, text: "Road sweep" },
  { f: 445, text: "Tower approach" },
  { f: 560, text: "Area scan" },
  { f: 690, text: "Crowd density" },
  { f: 768, text: "Ground check" },
  { f: 905, text: "Climbing out" },
  { f: 1000, text: "Grid down" },
  { f: 1058, text: "Holding" },
];

const typed = (text: string, f: number, start: number, cps = 38) => text.slice(0, Math.max(0, Math.floor(((f - start) / FPS) * cps)));

function clock(f: number) {
  const s = 23 * 3600 + 47 * 60 + 12 + Math.floor(f / FPS);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(s / 3600) % 24)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`;
}

function coords(x: number, z: number) {
  const lat = ORIGIN.lat - z / 111320;
  const lon = ORIGIN.lon + x / (111320 * Math.cos((ORIGIN.lat * Math.PI) / 180));
  return `${lat.toFixed(5)}° N  ${lon.toFixed(5)}° E`;
}

/** Corner marks, a frame's worth of thin L shapes. */
const Corners = ({ inset, size, color, w = 1.5 }: { inset: number; size: number; color: string; w?: number }) => (
  <>
    {(["tl", "tr", "bl", "br"] as const).map((c) => (
      <div
        key={c}
        style={{
          position: "absolute",
          width: size,
          height: size,
          [c[0] === "t" ? "top" : "bottom"]: inset,
          [c[1] === "l" ? "left" : "right"]: inset,
          borderTop: c[0] === "t" ? `${w}px solid ${color}` : undefined,
          borderBottom: c[0] === "b" ? `${w}px solid ${color}` : undefined,
          borderLeft: c[1] === "l" ? `${w}px solid ${color}` : undefined,
          borderRight: c[1] === "r" ? `${w}px solid ${color}` : undefined,
        }}
      />
    ))}
  </>
);

function projector(cam: CamSample, width: number, height: number) {
  const c = new THREE.PerspectiveCamera(cam.fov, width / height, 0.3, 7000);
  c.position.set(...cam.pos);
  c.up.set(0, 1, 0);
  c.lookAt(...cam.look);
  if (cam.roll) c.rotateZ(cam.roll);
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  const v = new THREE.Vector3();
  return (x: number, y: number, z: number) => {
    v.set(x, y, z).project(c);
    return { x: (v.x * 0.5 + 0.5) * width, y: (-v.y * 0.5 + 0.5) * height, front: v.z < 1 };
  };
}

/** "NOT HIM" tags: each person is tagged when the local scan ring from the stop reaches them. */
const Tags = ({ f, cam, peopleScan, ringSpeed, width, height }: { f: number; cam: CamSample; peopleScan: number; ringSpeed: number; width: number; height: number }) => {
  const project = projector(cam, width, height);
  const t = f / FPS;
  return (
    <>
      {PEOPLE.map((p, i) => {
        const [x, z] = personAt(p, t);
        const tagAt = peopleScan + Math.hypot(x - STOP[0], z - STOP[1]) / ringSpeed + i * 2;
        if (f < tagAt) return null;
        const feet = project(x, 0, z), head = project(x, p.height + 0.12, z);
        if (!feet.front || !head.front) return null;
        const h = Math.max(14, feet.y - head.y), w = h * 0.55;
        const cx = (feet.x + head.x) / 2;
        if (cx < -50 || cx > width + 50) return null;
        const k = interpolate(f - tagAt, [0, 6], [0, 1], { extrapolateRight: "clamp" });
        const pad = 1.25 - 0.25 * k; // brackets close in on the person
        return (
          <div key={p.id} style={{ position: "absolute", left: cx - (w * pad) / 2, top: head.y - h * (pad - 1) * 0.5, width: w * pad, height: h * pad, opacity: k }}>
            <Corners inset={0} size={Math.max(5, w * 0.28)} color={f - tagAt < 44 ? WHITE : DIM} w={1.2} />
            <div style={{ position: "absolute", left: "100%", top: 0, marginLeft: 6, whiteSpace: "nowrap", fontSize: 12, lineHeight: "15px", letterSpacing: 0.4 }}>
              {f - tagAt < 44 && <div style={{ color: ORANGE, fontWeight: 500 }}>{typed("NOT HIM", f, tagAt, 60)}</div>}
              {f - tagAt < 40 && <div style={{ color: DIM }}>{typed(`${p.height.toFixed(2)} m  match ${4 + ((i * 37) % 19)}%`, f, tagAt + 4, 80)}</div>}
            </div>
          </div>
        );
      })}
    </>
  );
};

export const Hud = ({ f, cam, width, height, peopleScan, ringSpeed, fadeOut }: { f: number; cam: CamSample; width: number; height: number; peopleScan: number; ringSpeed: number; fadeOut: number }) => {
  const show = interpolate(f, [6, 24, fadeOut, fadeOut + 20], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const status = [...STATUS].reverse().find((s) => f >= s.f)?.text ?? "";
  const line = [...RADIO].reverse().find((r) => f >= r.f && f < r.f + 110);
  const dx = cam.look[0] - cam.pos[0], dz = cam.look[2] - cam.pos[2];
  const heading = ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360; // 0 = north (-z)
  const area = (a: (typeof AREAS)[number]): AreaState => (f >= a.clear ? "CLEAR" : f >= a.scan ? "SCAN" : "WAIT");
  const blink = Math.floor(f / 12) % 2 === 0;
  return (
    <AbsoluteFill style={{ fontFamily: `"${MONO}", monospace`, color: WHITE, fontSize: 15, lineHeight: "22px", letterSpacing: 0.3, opacity: show, textShadow: "0 1px 2px rgba(0,0,0,.55)" }}>
      <Corners inset={36} size={26} color={DIM} />
      <div style={{ position: "absolute", left: 64, top: 58 }}>
        <div style={{ fontWeight: 500 }}>Hyderabad / HITEC City</div>
        <div style={{ color: DIM }}>Unit 7, aerial</div>
        <div style={{ marginTop: 6 }}>
          <span style={{ color: ORANGE }}>{blink ? "●" : "○"}</span> {status}
        </div>
      </div>
      <div style={{ position: "absolute", right: 64, top: 58, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
        <div style={{ fontWeight: 500 }}>{clock(f)} IST</div>
        <div style={{ color: DIM }}>{coords(cam.pos[0], cam.pos[2])}</div>
        <div>
          alt {Math.round(cam.pos[1]).toString().padStart(4, " ")} m   spd {Math.round(cam.speed * 3.6).toString().padStart(4, " ")} km/h   hdg {Math.round(heading).toString().padStart(3, "0")}°
        </div>
      </div>
      <div style={{ position: "absolute", left: 64, bottom: 58 }}>
        <div style={{ color: DIM, marginBottom: 4 }}>Search areas</div>
        {AREAS.map((a) => {
          const st = area(a);
          return (
            <div key={a.name} style={{ display: "flex", gap: 18 }}>
              <span style={{ width: 64, color: st === "SCAN" ? ORANGE : st === "CLEAR" ? WHITE : DIM, fontWeight: st === "SCAN" ? 500 : 400 }}>{st}</span>
              <span style={{ color: st === "WAIT" ? DIM : WHITE }}>{a.name}</span>
            </div>
          );
        })}
      </div>
      {line && (
        <div style={{ position: "absolute", left: "50%", bottom: 58, transform: "translateX(-50%)", width: 640, textAlign: "center" }}>
          <span style={{ color: ORANGE, fontWeight: 500 }}>{line.who}</span>
          <span>  {typed(line.text, f, line.f + 4)}</span>
        </div>
      )}
      <Tags f={f} cam={cam} peopleScan={peopleScan} ringSpeed={ringSpeed} width={width} height={height} />
    </AbsoluteFill>
  );
};

/** End card over the last window: title, then the required map credit. */
export const Credit = ({ f, start }: { f: number; start: number }) => {
  const a = interpolate(f, [start, start + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const b = interpolate(f, [start + 14, start + 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ fontFamily: `"${MONO}", monospace`, color: WHITE, textShadow: "0 1px 3px rgba(0,0,0,.6)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", opacity: a }}>
        <div style={{ fontSize: 30, fontWeight: 500, letterSpacing: 1 }}>HITEC City, rebuilt in code</div>
        <div style={{ fontSize: 15, color: DIM, marginTop: 10 }}>596 real building footprints · 422 streets · one window</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 56, textAlign: "center", fontSize: 14, color: DIM, opacity: b }}>
        Map data © OpenStreetMap contributors · Building heights partly estimated
      </div>
    </AbsoluteFill>
  );
};
