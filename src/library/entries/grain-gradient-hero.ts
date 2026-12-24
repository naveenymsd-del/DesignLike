import type { ControlDef } from "@/types/catalog";
import { cssRgba, GL_ACCESSIBILITY, glEntry, readers, type GlShader } from "./_gl-kit";

const controls: ControlDef[] = [
  { name: "base", label: "Background", type: "color", default: "#f3efe8" },
  { name: "blobA", label: "Blob one", type: "color", default: "#ff6a3d" },
  { name: "blobB", label: "Blob two", type: "color", default: "#7a5cff" },
  { name: "blobC", label: "Blob three", type: "color", default: "#ffc24b" },
  { name: "size", label: "Blob size", type: "range", min: 0.15, max: 0.7, step: 0.01, default: 0.38 },
  { name: "grain", label: "Grain", type: "range", min: 0, max: 1, step: 0.05, default: 0.55 },
  { name: "speed", label: "Speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.5 },
  { name: "pointer", label: "A blob follows the pointer", type: "toggle", default: true },
];

const r = readers(controls);

export const shader: GlShader = {
  body: `
float blob(vec2 q, vec2 c, float rad) {
  vec2 d = q - c;
  return exp(-dot(d, d) / (rad * rad));
}

void main() {
  vec2 p = centered(gl_FragCoord.xy);
  float t = u_time * 0.25;
  vec2 q = p + 0.09 * vec2(noise(p * 1.3 + t), noise(p * 1.3 - t + 4.0));

  vec2 c1 = vec2(-0.5, 0.18) + 0.24 * vec2(sin(t * 0.9), cos(t * 0.7));
  vec2 c2 = vec2(0.42, -0.12) + 0.26 * vec2(cos(t * 0.6 + 1.0), sin(t * 0.8));
  vec2 c3 = vec2(0.08, 0.38) + 0.22 * vec2(sin(t * 0.5 + 2.0), sin(t * 1.1));
  vec2 c4 = mix(vec2(0.15, -0.42) + 0.2 * vec2(cos(t * 0.7 + 4.0), sin(t * 0.9 + 1.0)), u_pointer, u_hover * 0.85);

  vec3 col = toLinear(BASE);
  col = mix(col, toLinear(BLOB_A), blob(q, c1, SIZE) * 0.95);
  col = mix(col, toLinear(BLOB_B), blob(q, c2, SIZE * 1.15) * 0.92);
  col = mix(col, toLinear(BLOB_C), blob(q, c3, SIZE * 0.85) * 0.88);
  col = mix(col, toLinear(mix(BLOB_A, BLOB_B, 0.5)), blob(q, c4, SIZE * 0.7) * 0.7);
  col = toGamma(col);

  // Static, paper-like grain: heavier in mid-tones, like a risograph print.
  vec2 fc = gl_FragCoord.xy;
  float g = hash12(fc) + hash12(fc + 71.3) - 1.0;
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col += g * GRAIN * 0.16 * (0.4 + 0.6 * (1.0 - abs(l - 0.5) * 2.0));
  gl_FragColor = vec4(finish(col, 0.0), 1.0);
}
`,
  params: (v) => ({
    BASE: r.col(v, "base"),
    BLOB_A: r.col(v, "blobA"),
    BLOB_B: r.col(v, "blobB"),
    BLOB_C: r.col(v, "blobC"),
    SIZE: r.num(v, "size"),
    GRAIN: r.num(v, "grain"),
  }),
  speed: (v) => r.num(v, "speed"),
  interactive: (v) => r.on(v, "pointer"),
  stillTime: 5,
  fallback: (v) =>
    `radial-gradient(40% 50% at 25% 40%, ${cssRgba(r.hex(v, "blobA"), 0.85)} 0%, transparent 70%), radial-gradient(45% 55% at 72% 58%, ${cssRgba(r.hex(v, "blobB"), 0.8)} 0%, transparent 70%), radial-gradient(35% 45% at 52% 15%, ${cssRgba(r.hex(v, "blobC"), 0.8)} 0%, transparent 70%), ${r.hex(v, "base")}`,
};

export const entry = glEntry({
  key: "grain-gradient-hero",
  name: "Grain gradient hero",
  component: "GrainGradientHero",
  shader,
  summary: "Soft, slow-moving colour blobs on a clean background with tactile print-like grain, made for SaaS heroes.",
  description:
    "Grain gradient hero is the minimalist one: four soft blobs of colour drift on slow, independent loops across a plain background, their edges gently warped by noise so they never read as perfect circles.\n\nThe finish is what sells it. A static, paper-like grain sits on top, heavier in the mid-tones and lighter in the highlights and shadows, the way a risograph print looks up close. The default palette is warm and light for product marketing pages, and every colour is yours to change, including dark backgrounds.\n\nIt is a single, very light WebGL fragment shader with no dependencies. On the stage one blob follows the pointer. Use it behind SaaS hero copy, waitlists, pricing pages and launch announcements.",
  controls,
  accessibility: GL_ACCESSIBILITY,
  tags: ["webgl", "shader", "grain", "gradient", "blobs", "saas", "hero", "minimal"],
  tier: "free",
  tone: "light",
});
