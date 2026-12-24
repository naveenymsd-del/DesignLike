import type { ControlDef } from "@/types/catalog";
import { cssRgba, GL_ACCESSIBILITY, glEntry, readers, type GlShader } from "./_gl-kit";

const controls: ControlDef[] = [
  { name: "colorA", label: "Colour one", type: "color", default: "#ff2bd6" },
  { name: "colorB", label: "Colour two", type: "color", default: "#6a3bff" },
  { name: "colorC", label: "Colour three", type: "color", default: "#00e5ff" },
  { name: "lines", label: "Contour lines", type: "range", min: 1, max: 10, step: 0.5, default: 5 },
  { name: "glow", label: "Bloom", type: "range", min: 0.2, max: 2, step: 0.05, default: 1 },
  { name: "speed", label: "Speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.6 },
  { name: "pointer", label: "Pointer bends the plasma", type: "toggle", default: true },
];

const r = readers(controls);

export const shader: GlShader = {
  body: `
float plasma(vec2 p, float t) {
  vec2 q = p * 1.5;
  q += 0.4 * vec2(fbm3(q * 0.9 + t * 0.12), fbm3(q.yx * 0.9 - t * 0.1 + 2.0));
  vec2 d = p - u_pointer;
  q += u_hover * normalize(d + 1e-4) * 0.25 * exp(-dot(d, d) * 7.0);
  float v = sin(q.x * 2.1 + t * 0.7);
  v += sin(q.y * 2.4 - t * 0.5 + sin(q.x * 1.3 + t * 0.3));
  v += sin(length(q - vec2(0.8 * sin(t * 0.23), 0.6 * cos(t * 0.31))) * 3.5 - t);
  v += sin((q.x + q.y) * 1.6 + t * 0.4);
  return v * 0.25;
}

void main() {
  vec2 p = centered(gl_FragCoord.xy);
  float t = u_time;
  float v = plasma(p, t);
  vec3 a = toLinear(COLOR_A);
  vec3 b = toLinear(COLOR_B);
  vec3 c = toLinear(COLOR_C);
  vec3 pal = mix(b, a, smoothstep(-0.5, 0.15, v));
  pal = mix(pal, c, smoothstep(0.2, 0.75, v));

  // Neon tubes along the contours of the field, with a long bloom tail.
  float s = abs(sin(v * PI * LINES));
  float tube = 0.02 / (s + 0.02);
  float halo = 0.07 / (s + 0.07);
  vec3 col = pal * (0.015 + 0.05 * (0.5 + 0.5 * v));
  col += pal * halo * 0.22 * GLOW;
  col += pal * tube * 0.9 * GLOW;
  col += vec3(1.0) * pow(tube, 3.0) * 0.5 * GLOW;
  col *= 1.0 - 0.3 * dot(p, p);
  col = filmic(col * 1.3);
  gl_FragColor = vec4(finish(toGamma(col), 0.12), 1.0);
}
`,
  params: (v) => ({
    COLOR_A: r.col(v, "colorA"),
    COLOR_B: r.col(v, "colorB"),
    COLOR_C: r.col(v, "colorC"),
    LINES: r.num(v, "lines"),
    GLOW: r.num(v, "glow"),
  }),
  speed: (v) => r.num(v, "speed"),
  interactive: (v) => r.on(v, "pointer"),
  stillTime: 4,
  fallback: (v) =>
    `radial-gradient(70% 60% at 30% 30%, ${cssRgba(r.hex(v, "colorA"), 0.55)} 0%, transparent 70%), radial-gradient(70% 60% at 75% 70%, ${cssRgba(r.hex(v, "colorC"), 0.45)} 0%, transparent 70%), radial-gradient(circle at 50% 50%, ${cssRgba(r.hex(v, "colorB"), 0.5)} 0%, #05020c 80%)`,
};

export const entry = glEntry({
  key: "plasma-bloom",
  name: "Plasma bloom",
  component: "PlasmaBloom",
  shader,
  summary: "Neon plasma drawn as glowing contour tubes with a soft bloom, in three colours you choose.",
  description:
    "Plasma bloom starts from a classic interference field of sines, warps it with noise so it never looks mechanical, and then draws it the way a neon sign would: bright tubes along the contour lines, a white-hot core inside each tube and a long, soft bloom around it.\n\nThe colour of each tube follows the height of the field through your three colours, so the palette shifts gently across the frame as it moves. Contour lines sets how many tubes you see; Bloom sets how hard they glow.\n\nIt is one WebGL fragment shader with no dependencies. Use it for music, nightlife, gaming or creative-tool heroes. On the stage the pointer pushes the plasma away from your cursor.",
  controls,
  accessibility: GL_ACCESSIBILITY,
  tags: ["webgl", "shader", "plasma", "neon", "glow", "hero", "synthwave"],
  tier: "free",
  tone: "dark",
});
