/**
 * The people at a bus stop on HITEC City Road, across from the metro viaduct. Every value is fixed so a
 * frame always looks the same. Heights run 1.52 to 1.75 m. Kinds say what each person is doing,
 * so placement reads as purposeful: a queue at the stop, people sheltering under umbrellas,
 * someone waiting on a phone, two walking past on the footpath.
 */
export type PersonKind = "queue" | "umbrella" | "phone" | "walk";

export interface Person {
  id: string;
  kind: PersonKind;
  sex: "f" | "m";
  height: number;
  /** feet position, metres (x east, z south); for walkers, where they are at PEOPLE_T0 */
  at: [number, number];
  /** facing, radians around y (0 = +z) */
  face: number;
  /** walkers only: metres per second along `face` */
  speed?: number;
  /** Rocketbox avatar (MIT, Microsoft) converted by media-src/blender/characters/rocketbox_convert.py */
  avatar: string;
}

/** the bus stop on the east footpath of HITEC City Road (southbound carriageway), across from the metro */
export const STOP: [number, number] = [-169.3, 44.6];
/** the footpath runs along ROAD_DIR (heading south); OUT points away from the carriageway */
export const ROAD_DIR: [number, number] = [-0.233, 0.973];
export const OUT: [number, number] = [0.973, 0.233];

// Queue faces ~north (2.9), up the southbound carriageway where the bus comes from. Along the footpath: -0.23 heads south, 2.91 north; -1.81 looks west across the road.
export const PEOPLE: Person[] = [
  { id: "q1", kind: "queue", sex: "m", height: 1.72, at: [-168.5, 43.5], face: 2.75, avatar: "Male_Adult_14" },
  { id: "q2", kind: "queue", sex: "f", height: 1.58, at: [-168.6, 44.4], face: 3.05, avatar: "Female_Adult_09" },
  { id: "q3", kind: "queue", sex: "m", height: 1.66, at: [-169.0, 45.3], face: 2.6, avatar: "Male_Adult_04" },
  { id: "q4", kind: "queue", sex: "f", height: 1.52, at: [-169.0, 46.2], face: 2.95, avatar: "Female_Adult_14" },
  { id: "u1", kind: "umbrella", sex: "f", height: 1.61, at: [-169.1, 49.2], face: -1.31, avatar: "Female_Adult_11" },
  { id: "u2", kind: "umbrella", sex: "m", height: 1.75, at: [-169.7, 50.0], face: -2.51, avatar: "Male_Adult_08" },
  { id: "p1", kind: "phone", sex: "m", height: 1.69, at: [-166.5, 41.0], face: 1.1, avatar: "Male_Adult_12" },
  { id: "w1", kind: "walk", sex: "f", height: 1.63, at: [-166.2, 36.1], face: -0.23, speed: 1.25, avatar: "Female_Adult_08" },
  { id: "w2", kind: "walk", sex: "m", height: 1.7, at: [-170.8, 52.5], face: 2.91, speed: 1.4, avatar: "Male_Adult_15" },
];

/** walkers pass their `at` point at this film time (seconds), when the camera arrives */
export const PEOPLE_T0 = 27.5;

/** where a person's feet are at film time t seconds */
export function personAt(p: Person, t: number): [number, number] {
  if (!p.speed) return p.at;
  const d = p.speed * (t - PEOPLE_T0);
  return [p.at[0] + Math.sin(p.face) * d, p.at[1] + Math.cos(p.face) * d];
}
