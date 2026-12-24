import type { ControlDef } from "@/types/catalog";
import { cssRgba, GL_ACCESSIBILITY, glEntry, readers, type GlShader } from "./_gl-kit";

const controls: ControlDef[] = [
  { name: "colorA", label: "Gas colour one", type: "color", default: "#ff4d8d" },
  { name: "colorB", label: "Gas colour two", type: "color", default: "#3a7bff" },
  { name: "density", label: "Cloud density", type: "range", min: 0.2, max: 1.5, step: 0.05, default: 0.9 },
  { name: "stars", label: "Stars", type: "range", min: 0, max: 1, step: 0.05, default: 0.6 },
  { name: "speed", label: "Drift speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.6 },
  { name: "grain", label: "Film grain", type: "range", min: 0, max: 1, step: 0.05, default: 0.2 },
  { name: "pointer", label: "Pointer parallax", type: "toggle", default: true },
];

const r = readers(controls);

export const shader: GlShader = {
  body: `
float starLayer(vec2 p, float scale, float density, float seed) {
  vec2 g = p * scale;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  float h = hash12(id + seed);
  vec2 o = hash22(id + seed * 1.3) - 0.5;
  vec2 dv = f - o * 0.7;
  float d = length(dv);
  float tw = 0.6 + 0.4 * sin(u_time * (1.0 + h * 3.0) + h * 40.0);
  float core = exp(-d * d * 900.0) + 0.25 * exp(-d * d * 120.0);
  // The brightest stars get diffraction spikes.
  float spikes = step(0.6, h) * (exp(-abs(dv.x) * 90.0) * exp(-abs(dv.y) * 9.0) + exp(-abs(dv.y) * 90.0) * exp(-abs(dv.x) * 9.0)) * 0.6;
  return step(1.0 - density, h) * tw * (core + spikes * step(scale, 20.0));
}

void main() {
  vec2 p = centered(gl_FragCoord.xy);
  float t = u_time;
  vec2 drift = vec2(t * 0.012, t * 0.005);
  vec2 par = u_pointer * u_hover * 0.08;
  vec2 q = p * 1.25 + drift + par * 0.5;

  vec2 w = vec2(fbm(q * 0.9 + 1.7), fbm(q * 0.9 + 8.3 + t * 0.008));
  float gas = fbm(q * 1.3 + w * 1.7);
  float dens = smoothstep(-0.25, 0.55, gas) * DENSITY;
  float tone = smoothstep(-0.35, 0.4, fbm3(q * 0.8 - w + 4.0));
  vec3 nc = mix(toLinear(COLOR_A), toLinear(COLOR_B), tone);
  float dust = smoothstep(0.02, 0.4, fbm(q * 2.3 + w * 0.9 + 11.0));

  vec3 col = vec3(0.006, 0.006, 0.016) + toLinear(COLOR_B) * 0.02;
  col += nc * dens * dens * 1.5 * (1.0 - 0.8 * dust);
  col += mix(nc, vec3(1.0), 0.45) * pow(dens, 4.0) * 0.9 * (1.0 - 0.6 * dust);

  float sd = STARS;
  col += vec3(0.75, 0.82, 1.0) * starLayer(p + drift * 0.3 + par * 0.3, 110.0, 0.09 * sd, 1.0) * 0.55;
  col += vec3(1.0, 0.95, 0.88) * starLayer(p + drift * 0.6 + par * 0.65, 52.0, 0.07 * sd, 2.0) * 0.85;
  col += vec3(1.0) * starLayer(p + drift + par * 1.2, 16.0, 0.08 * sd, 3.0) * 1.4;

  col *= 1.0 - 0.25 * dot(p, p);
  col = filmic(col * 1.35);
  gl_FragColor = vec4(finish(toGamma(col), GRAIN), 1.0);
}
`,
  params: (v) => ({
    COLOR_A: r.col(v, "colorA"),
    COLOR_B: r.col(v, "colorB"),
    DENSITY: r.num(v, "density"),
    STARS: r.num(v, "stars"),
    GRAIN: r.num(v, "grain"),
  }),
  speed: (v) => r.num(v, "speed"),
  interactive: (v) => r.on(v, "pointer"),
  stillTime: 30,
  fallback: (v) =>
    `radial-gradient(60% 50% at 35% 40%, ${cssRgba(r.hex(v, "colorA"), 0.45)} 0%, transparent 70%), radial-gradient(60% 55% at 70% 60%, ${cssRgba(r.hex(v, "colorB"), 0.45)} 0%, transparent 70%), #03030a`,
  pixelBudget: 1_600_000,
};

export const entry = glEntry({
  key: "nebula-drift",
  name: "Nebula drift",
  component: "NebulaDrift",
  shader,
  summary: "Glowing gas clouds with dark dust lanes and three parallax layers of twinkling stars.",
  description:
    "Nebula drift builds its clouds from domain-warped fractal noise, so the gas has the wispy, filamented structure of a real emission nebula. Two colours blend across it, the densest knots burn toward white, and a separate field of dark dust cuts lanes through the glow.\n\nIn front sit three layers of stars at different depths. They drift at different rates, twinkle independently, and the brightest foreground stars carry soft diffraction spikes.\n\nIt is a single WebGL fragment shader with no dependencies. Use it for space, science, AI and gaming pages, or as a calm full-screen backdrop. On the stage, moving the pointer shifts the star layers with parallax.",
  controls,
  accessibility: GL_ACCESSIBILITY,
  tags: ["webgl", "shader", "nebula", "space", "stars", "parallax", "hero"],
  tier: "free",
  tone: "dark",
});
