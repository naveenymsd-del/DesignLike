import type { ControlDef } from "@/types/catalog";
import { cssRgba, GL_ACCESSIBILITY, glEntry, readers, type GlShader } from "./_gl-kit";

const controls: ControlDef[] = [
  { name: "colorA", label: "Streak colour one", type: "color", default: "#4cc9ff" },
  { name: "colorB", label: "Streak colour two", type: "color", default: "#c86bff" },
  { name: "density", label: "Streak lanes", type: "range", min: 24, max: 160, step: 4, default: 84 },
  { name: "length", label: "Streak length", type: "range", min: 0.1, max: 0.9, step: 0.05, default: 0.45 },
  { name: "glow", label: "Core glow", type: "range", min: 0, max: 2, step: 0.05, default: 1 },
  { name: "speed", label: "Warp speed", type: "range", min: 0, max: 3, step: 0.05, default: 1 },
  { name: "grain", label: "Film grain", type: "range", min: 0, max: 1, step: 0.05, default: 0.15 },
  { name: "pointer", label: "Pointer steers the tunnel", type: "toggle", default: true },
];

const r = readers(controls);

export const shader: GlShader = {
  body: `
vec3 lanes(float r, float a, float cells, float seed, float t) {
  float sa = (a / TAU + 0.5) * cells;
  float id = mod(floor(sa), cells);
  float fa = fract(sa) - 0.5;
  float h = hash12(vec2(id, seed));
  float h2 = hash12(vec2(id + 31.0, seed + 7.0));
  float z = 1.0 / max(r, 0.002);
  // Each lane carries streaks flying toward the viewer at their own speed.
  float s = fract(z * 0.06 + t * (0.35 + 0.5 * h2) + h * 13.0);
  float head = smoothstep(0.0, 0.015, s) * pow(smoothstep(LENGTH, 0.0, s), 1.6);
  float lat = abs(fa) * TAU * r / cells;
  float w = 0.0012 + 0.006 * r;
  float line = smoothstep(w, 0.0, lat) + 0.35 * exp(-lat * lat / (w * w * 9.0));
  float on = step(0.3, h);
  vec3 c = mix(toLinear(COLOR_A), toLinear(COLOR_B), h2);
  c = mix(c, vec3(1.0), smoothstep(0.85, 1.0, h));
  return c * head * line * on * (0.6 + 0.8 * h);
}

void main() {
  vec2 p = centered(gl_FragCoord.xy);
  float t = u_time;
  vec2 center = u_pointer * u_hover * 0.35 + 0.03 * vec2(sin(t * 0.3), cos(t * 0.23));
  vec2 d = p - center;
  float r = length(d);
  float a = atan(d.y, d.x) + t * 0.03;
  float cells = floor(DENSITY);

  vec3 col = vec3(0.0);
  col += lanes(r, a, cells, 1.0, t);
  col += lanes(r, a + 0.013, floor(cells * 1.618), 2.0, t * 1.2) * 0.75;
  col += lanes(r, a + 0.027, floor(cells * 0.618), 3.0, t * 0.85) * 1.1;
  col *= smoothstep(0.015, 0.22, r);

  // Tunnel haze: soft, rotating walls of coloured light.
  float z = 1.0 / max(r, 0.01);
  float haze = fbm3(vec2(a * 2.0, z * 0.25 + t * 0.6));
  vec3 mixc = mix(toLinear(COLOR_A), toLinear(COLOR_B), 0.5 + 0.5 * sin(a * 2.0 + t * 0.2));
  col += mixc * smoothstep(-0.1, 0.6, haze) * 0.16 * smoothstep(0.05, 0.5, r) * (1.0 - smoothstep(0.6, 1.4, r));

  // Core bloom at the vanishing point.
  col += toLinear(COLOR_A) * GLOW * 0.5 * exp(-r * 6.0);
  col += mix(toLinear(COLOR_B), vec3(1.0), 0.6) * GLOW * 0.9 * exp(-r * 28.0);
  col *= 1.0 - 0.25 * dot(p, p);
  col = filmic(col * 1.4);
  gl_FragColor = vec4(finish(toGamma(col), GRAIN), 1.0);
}
`,
  params: (v) => ({
    COLOR_A: r.col(v, "colorA"),
    COLOR_B: r.col(v, "colorB"),
    DENSITY: r.num(v, "density"),
    LENGTH: r.num(v, "length"),
    GLOW: r.num(v, "glow"),
    GRAIN: r.num(v, "grain"),
  }),
  speed: (v) => r.num(v, "speed"),
  interactive: (v) => r.on(v, "pointer"),
  stillTime: 7,
  fallback: (v) =>
    `radial-gradient(circle at 50% 50%, #ffffff 0%, ${cssRgba(r.hex(v, "colorB"), 0.85)} 6%, ${cssRgba(r.hex(v, "colorA"), 0.35)} 22%, transparent 55%), repeating-conic-gradient(from 0deg at 50% 50%, ${cssRgba(r.hex(v, "colorA"), 0.12)} 0deg 2deg, transparent 2deg 9deg), #020208`,
};

export const entry = glEntry({
  key: "light-tunnel",
  name: "Light tunnel",
  component: "LightTunnel",
  shader,
  summary: "A warp-speed tunnel of light streaks rushing past, with a blooming core that follows the pointer.",
  description:
    "Light tunnel maps the screen into polar coordinates and treats distance from the centre as depth. Three interleaved sets of lanes carry streaks that fly toward the viewer at their own speeds, each with a bright head and a fading tail, so the field never repeats in an obvious way.\n\nBetween the streaks, soft rotating haze gives the tunnel walls a volume, and a layered bloom marks the vanishing point. Streak count, length, glow and speed are all controls; at low speed it becomes a calm hypnotic loop, at high speed a hyperspace jump.\n\nOn the stage the vanishing point eases toward the pointer, so the tunnel banks as you move. Use it for launch countdowns, gaming and web3 heroes, or loading and transition screens.",
  controls,
  accessibility: `${GL_ACCESSIBILITY} At high speed this is an intense effect: keep the default speed or lower for backgrounds behind reading content.`,
  tags: ["webgl", "shader", "tunnel", "warp", "speed", "light", "hero"],
  tier: "premium",
  price: { amountMinor: 800, currency: "USD" },
  tone: "dark",
});
