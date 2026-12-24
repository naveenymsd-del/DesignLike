import type { ControlDef } from "@/types/catalog";
import { GL_ACCESSIBILITY, glEntry, readers, type GlShader } from "./_gl-kit";

const controls: ControlDef[] = [
  { name: "background", label: "Background", type: "color", default: "#07080c" },
  { name: "ink", label: "Dot colour", type: "color", default: "#d9dde8" },
  { name: "accent", label: "Accent colour", type: "color", default: "#ff4d2e" },
  { name: "density", label: "Dots per column", type: "range", min: 16, max: 90, step: 1, default: 42 },
  { name: "amplitude", label: "Wave height", type: "range", min: 0.2, max: 1.5, step: 0.05, default: 1 },
  { name: "speed", label: "Speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.7 },
  { name: "pointer", label: "Pointer makes ripples", type: "toggle", default: true },
];

const r = readers(controls);

export const shader: GlShader = {
  body: `
void main() {
  float cell = u_resolution.y / DENSITY;
  vec2 g = gl_FragCoord.xy / cell;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  vec2 cp = ((id + 0.5) * cell - 0.5 * u_resolution) / u_resolution.y;
  float t = u_time;

  // A rolling swell plus a cross wave and slow noise, sampled once per dot.
  float v = 0.55 * sin(cp.x * 4.2 - t * 1.3 + 1.6 * sin(cp.y * 2.2 + t * 0.5));
  v += 0.25 * sin(cp.y * 6.5 + cp.x * 1.8 + t * 1.05);
  v += 0.55 * noise(cp * 1.8 + vec2(t * 0.12, -t * 0.08));
  vec2 d = cp - u_pointer;
  float dl = length(d);
  v += u_hover * 0.9 * sin(dl * 26.0 - u_time * 6.0) * exp(-dl * 3.5);
  float s = clamp(0.5 + 0.5 * v * AMPLITUDE, 0.0, 1.0);

  float radius = mix(0.04, 0.47, s * s);
  float aa = 1.2 / cell;
  float dotMask = smoothstep(radius + aa, radius - aa, length(f));
  float crest = smoothstep(0.74, 0.96, s);
  vec3 bg = toLinear(BACKGROUND);
  vec3 ink = mix(toLinear(INK) * (0.35 + 0.65 * s), toLinear(ACCENT) * 1.2, crest);
  vec3 col = mix(bg, ink, dotMask);
  // Faint glow under accent crests.
  col += toLinear(ACCENT) * crest * 0.06 * (1.0 - dotMask);
  vec2 p = centered(gl_FragCoord.xy);
  col *= 1.0 - 0.3 * dot(p, p);
  gl_FragColor = vec4(finish(toGamma(col), 0.08), 1.0);
}
`,
  params: (v) => ({
    BACKGROUND: r.col(v, "background"),
    INK: r.col(v, "ink"),
    ACCENT: r.col(v, "accent"),
    DENSITY: r.num(v, "density"),
    AMPLITUDE: r.num(v, "amplitude"),
  }),
  speed: (v) => r.num(v, "speed"),
  interactive: (v) => r.on(v, "pointer"),
  stillTime: 3,
  fallback: (v) =>
    `radial-gradient(circle, ${r.hex(v, "ink")} 1.5px, transparent 2px) 0 0 / 14px 14px, ${r.hex(v, "background")}`,
};

export const entry = glEntry({
  key: "dot-matrix-wave",
  name: "Dot matrix wave",
  component: "DotMatrixWave",
  shader,
  summary: "A halftone field of dots swelling and shrinking like a rolling wave, monochrome with an accent on the crests.",
  description:
    "Dot matrix wave lays a grid of dots across the screen and samples a slow ocean of interfering waves once per dot. Where the wave rises, the dot grows; where it falls, the dot shrinks to a pinpoint. The result reads as a printed halftone that has come alive.\n\nThe palette is deliberately restrained: one dot colour on a background, with an accent that appears only on the highest crests, plus a faint glow beneath them. Dot density and wave height are controls, and every dot is anti-aliased so the grid stays crisp at any size.\n\nIt is a single, light WebGL fragment shader with no dependencies. On the stage the pointer drops ripples into the field. Use it for developer tools, data and fintech products, editorial sections and technical launches.",
  controls,
  accessibility: GL_ACCESSIBILITY,
  tags: ["webgl", "shader", "halftone", "dots", "wave", "monochrome", "minimal"],
  tier: "free",
  tone: "dark",
});
