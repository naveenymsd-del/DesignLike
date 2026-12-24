import type { ControlDef } from "@/types/catalog";
import { GL_ACCESSIBILITY, glEntry, readers, type GlShader } from "./_gl-kit";

const controls: ControlDef[] = [
  { name: "base", label: "Fabric colour", type: "color", default: "#1a0f3d" },
  { name: "sheen", label: "Sheen colour", type: "color", default: "#8a5cff" },
  { name: "highlight", label: "Highlight colour", type: "color", default: "#ffd6f0" },
  { name: "folds", label: "Fold scale", type: "range", min: 0.5, max: 2.5, step: 0.05, default: 1.2 },
  { name: "gloss", label: "Gloss", type: "range", min: 0, max: 1, step: 0.05, default: 0.7 },
  { name: "speed", label: "Speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.6 },
  { name: "grain", label: "Film grain", type: "range", min: 0, max: 1, step: 0.05, default: 0.25 },
  { name: "pointer", label: "Pointer presses the cloth", type: "toggle", default: true },
];

const r = readers(controls);

export const shader: GlShader = {
  body: `
float silk(vec2 p, float t) {
  vec2 q = p * FOLDS;
  // Folds run mostly in one direction; a slow warp bends them like draped fabric.
  float bend = 1.3 * fbm3(vec2(q.x * 0.7 - t * 0.05, q.y * 0.3 + t * 0.03)) + 0.35 * sin(q.x * 1.6 + t * 0.2);
  float a = q.y + q.x * 0.4 + bend * 0.45;
  float h = 0.55 * sin(a * 9.0 + t * 0.4);
  h += 0.28 * sin(a * 14.5 - q.x * 2.0 - t * 0.3 + 2.0 * bend);
  h += 0.1 * sin(a * 25.0 + q.x * 3.0 + t * 0.6);
  vec2 d = p - u_pointer;
  h -= u_hover * 0.6 * exp(-dot(d, d) * 12.0);
  return h;
}

void main() {
  vec2 p = centered(gl_FragCoord.xy);
  float t = u_time;
  float e = 0.002;
  float h = silk(p, t);
  vec2 g = vec2(silk(p + vec2(e, 0.0), t) - h, silk(p + vec2(0.0, e), t) - h) / e;
  vec3 n = normalize(vec3(-g * 0.075, 1.0));

  vec3 L = normalize(vec3(-0.45, 0.65, 0.6));
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float ndl = clamp(dot(n, L), 0.0, 1.0);
  float ndh = clamp(dot(n, H), 0.0, 1.0);
  float spec = pow(ndh, mix(40.0, 260.0, GLOSS)) * (0.4 + 3.2 * GLOSS);
  float satin = pow(ndh, 10.0);
  float cavity = smoothstep(-1.0, 0.8, h);

  vec3 base = toLinear(BASE);
  vec3 mid = toLinear(SHEEN);
  vec3 hi = toLinear(HIGHLIGHT);
  vec3 col = base * 0.5;
  col += mid * pow(ndl, 2.5) * 0.9;
  col += mix(mid, hi, 0.35) * satin * 0.7;
  col += hi * spec;
  // Back-lit rim on the steep sides of each fold.
  col += mid * pow(1.0 - n.z, 3.0) * 0.5;
  col *= 0.3 + 0.7 * cavity;
  col *= 1.0 - 0.35 * dot(p, p);
  col = filmic(col * 1.4);
  gl_FragColor = vec4(finish(toGamma(col), GRAIN), 1.0);
}
`,
  params: (v) => ({
    BASE: r.col(v, "base"),
    SHEEN: r.col(v, "sheen"),
    HIGHLIGHT: r.col(v, "highlight"),
    FOLDS: r.num(v, "folds"),
    GLOSS: r.num(v, "gloss"),
    GRAIN: r.num(v, "grain"),
  }),
  speed: (v) => r.num(v, "speed"),
  interactive: (v) => r.on(v, "pointer"),
  stillTime: 14,
  fallback: (v) =>
    `radial-gradient(120% 90% at 30% 20%, ${r.hex(v, "sheen")} 0%, transparent 55%), linear-gradient(160deg, ${r.hex(v, "base")} 0%, #06040f 100%)`,
  pixelBudget: 2_000_000,
};

export const entry = glEntry({
  key: "silk-flow",
  name: "Silk flow",
  component: "SilkFlow",
  shader,
  summary: "Glossy satin folds that ripple through the frame with real specular highlights.",
  description:
    "Silk flow treats the screen as a sheet of satin. A height field built from interfering, slowly warped waves gives the fabric its folds, and every pixel is lit from that surface: a wrapped diffuse term for the soft fall-off of cloth, a broad satin sheen, a tight specular highlight you control with Gloss, and a back-lit rim on the steepest folds.\n\nIt runs as one WebGL fragment shader with no dependencies. Colours are three simple inputs (fabric, sheen and highlight), so it moves easily from a midnight-violet luxury palette to champagne, emerald or monochrome.\n\nMove the pointer across it and the cloth presses in under your cursor, then eases back when you leave. Use it as a full-bleed hero, a product reveal backdrop or a premium pricing section.",
  controls,
  accessibility: GL_ACCESSIBILITY,
  tags: ["webgl", "shader", "silk", "satin", "hero", "luxury", "gradient"],
  tier: "premium",
  price: { amountMinor: 1200, currency: "USD" },
  tone: "dark",
  featured: true,
});
