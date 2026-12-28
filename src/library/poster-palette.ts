import type { LibraryEntry, ThemeTone } from "@/types/catalog";

/**
 * A small, serialisable description of a piece's still frame. Computed on the server from the
 * entry (its colour controls, tone and name) and handed to the client preview wrapper, so the
 * client never has to load the entry's code generator just to paint a poster.
 */
export interface PosterSpec {
  name: string;
  /** What kind of object to stage: a pill for buttons, a card, a letterform, a page, a field. */
  form: PosterForm;
  /** Scene the piece sits in: a designed set, not a slab. */
  scene: SceneKey;
  /** Dominant hue, accent, and a third colour for the light falloff. */
  hues: [string, string, string];
}

export type PosterForm = "field" | "pill" | "card" | "glyph" | "page" | "orb";

const FORMS: Record<LibraryEntry["group"], PosterForm> = {
  background: "field",
  button: "pill",
  hover: "pill",
  cursor: "orb",
  interactive: "orb",
  card: "card",
  "three-d": "card",
  typography: "glyph",
  effect: "glyph",
  transition: "card",
  hero: "page",
  section: "page",
  dashboard: "page",
  website: "page",
};

export type SceneKey = "paper" | "stone" | "daylight" | "studio" | "pastel" | "ink" | "night" | "umber";

/** Each scene: base, floor light, text colour. Light and dark sets alternate so neighbours differ. */
export const SCENES: Record<SceneKey, { top: string; floor: string; text: string; dark: boolean }> = {
  paper: { top: "#f4f1ea", floor: "#e6e0d3", text: "rgb(40 34 24 / 0.55)", dark: false },
  stone: { top: "#ebe6df", floor: "#d6cec3", text: "rgb(48 40 32 / 0.55)", dark: false },
  daylight: { top: "#eef3f8", floor: "#d8e2ec", text: "rgb(24 36 52 / 0.5)", dark: false },
  studio: { top: "#efeff1", floor: "#d9d9de", text: "rgb(22 22 26 / 0.5)", dark: false },
  pastel: { top: "#f3eef6", floor: "#e2d9ea", text: "rgb(44 30 56 / 0.5)", dark: false },
  ink: { top: "#1a1b22", floor: "#0c0d11", text: "rgb(236 236 244 / 0.55)", dark: true },
  night: { top: "#18202c", floor: "#0a0e15", text: "rgb(226 234 246 / 0.55)", dark: true },
  umber: { top: "#2a211c", floor: "#130f0c", text: "rgb(246 234 220 / 0.55)", dark: true },
};

const LIGHT: SceneKey[] = ["paper", "daylight", "stone", "pastel", "studio"];
const DARK: SceneKey[] = ["ink", "umber", "night"];
const FALLBACK_HUES: [string, string, string][] = [
  ["#e2683c", "#f2c14e", "#3a5a8c"],
  ["#3e7c6b", "#e7b75f", "#c9573a"],
  ["#4a5bd8", "#f0a36b", "#2c8c8a"],
  ["#b9475d", "#f2d0a4", "#5a6b8c"],
  ["#d9893b", "#5c7fa8", "#e9d8b4"],
];

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function lum(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return 0.5;
  const n = parseInt(m[1], 16);
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
}

function sceneFor(key: string, tone: ThemeTone, colours: string[]): SceneKey {
  const h = hash(key);
  if (tone === "light") return LIGHT[h % LIGHT.length];
  if (tone === "dark") return DARK[h % DARK.length];
  // "both": lean on the piece's own colours — very light artwork reads best on a deep set.
  const avg = colours.length ? colours.reduce((a, c) => a + lum(c), 0) / colours.length : 0.5;
  const pool = avg > 0.62 ? DARK : h % 3 === 0 ? DARK : LIGHT;
  return pool[(h >>> 3) % pool.length];
}

export function posterSpecFor(entry: Pick<LibraryEntry, "key" | "name" | "tone" | "controls" | "group">): PosterSpec {
  const colours = entry.controls
    .filter((c): c is Extract<typeof c, { type: "color" }> => c.type === "color")
    .map((c) => c.default)
    .filter((c) => /^#[0-9a-f]{6}$/i.test(c));
  // Mid-luminance colours carry the piece; near-black and near-white are backgrounds, not hues.
  const vivid = colours.filter((c) => {
    const l = lum(c);
    return l > 0.08 && l < 0.94;
  });
  const fallback = FALLBACK_HUES[hash(entry.key) % FALLBACK_HUES.length];
  const hues: [string, string, string] = [vivid[0] ?? fallback[0], vivid[1] ?? fallback[1], vivid[2] ?? vivid[0] ?? fallback[2]];
  return { name: entry.name, form: FORMS[entry.group] ?? "orb", scene: sceneFor(entry.key, entry.tone, colours), hues };
}
