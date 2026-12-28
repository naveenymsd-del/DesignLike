/**
 * The film's one continuous camera move. Keys hold a frame, a position, a point to look at and a field of view.
 * Positions are interpolated with non-uniform Catmull-Rom (Hermite tangents scaled by the time between keys),
 * so velocity is continuous: no sudden stops or turns. Bank and handheld shake are added on top, from the
 * path itself, so everything still depends only on the frame number.
 */
export type V3 = [number, number, number];
export interface Key { f: number; pos: V3; look: V3; fov: number }

export const FPS = 30;
export const FILM_SECONDS = 38;
export const FILM_FRAMES = FPS * FILM_SECONDS;

// The inbound carriageway of the real HITEC City-Kondapur Main Road (OSM ways 313353057 and onwards), x east, z south.
const ROAD: [number, number][] = [
  [-365.85, -563.8], [-321.29, -502.17], [-301.62, -479.39], [-283.52, -463.36], [-258.65, -443.33], [-240.7, -418.15],
  [-224.55, -395.51], [-197.99, -357.54], [-157.1, -297.69], [-137.96, -274.31], [-100.0, -228.0], [-66.39, -168.24], [-31.35, -129.36],
];

function roadKeys(f0: number, f1: number, h: number): Key[] {
  const cum = [0];
  for (let i = 1; i < ROAD.length; i++) cum.push(cum[i - 1] + Math.hypot(ROAD[i][0] - ROAD[i - 1][0], ROAD[i][1] - ROAD[i - 1][1]));
  const L = cum[cum.length - 1];
  const at = (s: number): [number, number] => {
    s = Math.max(0, Math.min(L, s));
    let i = 1;
    while (i < cum.length - 1 && cum[i] < s) i++;
    const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1]);
    return [ROAD[i - 1][0] + (ROAD[i][0] - ROAD[i - 1][0]) * t, ROAD[i - 1][1] + (ROAD[i][1] - ROAD[i - 1][1]) * t];
  };
  const keys: Key[] = [];
  const n = 6;
  for (let k = 0; k <= n; k++) {
    const s = (L * k) / n;
    const [x, z] = at(s), [lx, lz] = at(s + 70);
    keys.push({ f: Math.round(f0 + ((f1 - f0) * k) / n), pos: [x, h + (k === 0 ? 4 : 0), z], look: [lx, h - 1 + (k === n ? 10 : 0), lz], fov: 58 });
  }
  return keys;
}

export const KEYS: Key[] = [
  { f: 0, pos: [-240, 1260, 820], look: [-80, 0, -160], fov: 36 },
  { f: 80, pos: [-300, 830, 470], look: [-230, 0, -330], fov: 40 },
  { f: 150, pos: [-470, 300, -330], look: [-360, 0, -560], fov: 46 },
  { f: 192, pos: [-420, 46, -640], look: [-350, 6, -560], fov: 54 },
  ...roadKeys(222, 400, 6),
  { f: 445, pos: [-96, 24, -96], look: [0, 22, 0], fov: 52 },
  { f: 505, pos: [-178, 46, 30], look: [-10, 18, 10], fov: 50 },
  { f: 600, pos: [250, 410, 520], look: [0, 0, 0], fov: 44 },
  { f: 720, pos: [430, 500, 140], look: [0, 0, 0], fov: 42 },
  { f: 768, pos: [-70, 150, 210], look: [-168, 2, 45], fov: 48 },
  { f: 808, pos: [-118, 12, 112], look: [-168, 1.8, 45], fov: 50 },
  { f: 848, pos: [-150, 3.2, 63], look: [-169.6, 1.3, 44.8], fov: 40 },
  { f: 896, pos: [-158.6, 2.3, 51], look: [-169.8, 1.2, 44.6], fov: 38 }, // hold on the queue while they are checked
  { f: 975, pos: [190, 80, 170], look: [0, 25, 0], fov: 42 },
  { f: 1065, pos: [292, 74, 46], look: [0, 24, 0], fov: 32 },
  { f: FILM_FRAMES, pos: [238, 58, 30], look: [0, 23, 0], fov: 29 },
];

function hermite(keys: Key[], f: number, get: (k: Key) => number[]): number[] {
  const n = keys.length;
  if (f <= keys[0].f) return get(keys[0]);
  if (f >= keys[n - 1].f) return get(keys[n - 1]);
  let i = 0;
  while (keys[i + 1].f < f) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(n - 1, i + 2)];
  const dt = k2.f - k1.f;
  const t = (f - k1.f) / dt;
  const p1 = get(k1), p2 = get(k2), p0 = get(k0), p3 = get(k3);
  const t2 = t * t, t3 = t2 * t;
  const h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
  return p1.map((_, j) => {
    // Fritsch-Carlson style: velocity-continuous Hermite tangents, limited so no component overshoots a key
    const tan = (pa: number, pb: number, pc: number, fa: number, fb: number, fc: number) => {
      const d0 = fb !== fa ? (pb - pa) / (fb - fa) : 0, d1 = fc !== fb ? (pc - pb) / (fc - fb) : 0;
      if (d0 * d1 <= 0) return 0;
      const m = fc !== fa ? (pc - pa) / (fc - fa) : 0;
      return Math.sign(m) * Math.min(Math.abs(m), 3 * Math.abs(d0), 3 * Math.abs(d1));
    };
    const m1 = tan(p0[j], p1[j], p2[j], k0.f, k1.f, k2.f) * dt;
    const m2 = tan(p1[j], p2[j], p3[j], k1.f, k2.f, k3.f) * dt;
    return h00 * p1[j] + h10 * m1 + h01 * p2[j] + h11 * m2;
  });
}

export interface CamSample { pos: V3; look: V3; fov: number; roll: number; speed: number }

export function sampleRaw(f: number): { pos: V3; look: V3; fov: number } {
  return { pos: hermite(KEYS, f, (k) => k.pos) as V3, look: hermite(KEYS, f, (k) => k.look) as V3, fov: hermite(KEYS, f, (k) => [k.fov])[0] };
}

/** Camera at a (possibly fractional) frame, with bank into turns and a small handheld shake that grows with speed. */
export function cameraAt(f: number): CamSample {
  const a = sampleRaw(f - 1), b = sampleRaw(f), c = sampleRaw(f + 1);
  const v1 = [b.pos[0] - a.pos[0], b.pos[2] - a.pos[2]], v2 = [c.pos[0] - b.pos[0], c.pos[2] - b.pos[2]];
  const speed = Math.hypot(c.pos[0] - a.pos[0], c.pos[1] - a.pos[1], c.pos[2] - a.pos[2]) * 0.5 * FPS; // m/s
  const turn = Math.atan2(v1[0] * v2[1] - v1[1] * v2[0], v1[0] * v2[0] + v1[1] * v2[1]);
  // bank only when actually moving: at a hover the turn angle is noise
  const roll = Math.max(-0.22, Math.min(0.22, -turn * 6)) * Math.min(1, speed / 25);
  const shake = Math.min(1, speed / 90) * 0.35 + 0.04;
  const w = (s: number) => Math.sin(f * 0.37 * s + s) * 0.6 + Math.sin(f * 0.91 * s + 2 * s) * 0.3 + Math.sin(f * 2.3 * s) * 0.1;
  const scale = Math.max(0.2, Math.min(1, b.pos[1] / 40));
  const pos: V3 = [b.pos[0] + w(1.1) * shake * scale, b.pos[1] + w(1.7) * shake * 0.6 * scale, b.pos[2] + w(1.3) * shake * scale];
  return { pos, look: b.look, fov: b.fov, roll: roll + w(0.7) * 0.004 * shake, speed };
}
