import type { ControlDef } from "@/types/catalog";
import { cssRgba, GL_ACCESSIBILITY, glEntry, readers, type GlShader } from "./_gl-kit";

const controls: ControlDef[] = [
  { name: "sky", label: "Reflected sky", type: "color", default: "#a8bcff" },
  { name: "floor", label: "Reflected floor", type: "color", default: "#b05cff" },
  { name: "depth", label: "Shadow colour", type: "color", default: "#06070d" },
  { name: "scale", label: "Viscosity", type: "range", min: 0.5, max: 3, step: 0.05, default: 1.1 },
  { name: "contrast", label: "Reflection sharpness", type: "range", min: 0.3, max: 2, step: 0.05, default: 1 },
  { name: "speed", label: "Flow speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.6 },
  { name: "grain", label: "Film grain", type: "range", min: 0, max: 1, step: 0.05, default: 0.15 },
  { name: "pointer", label: "Pointer makes ripples", type: "toggle", default: true },
];

const r = readers(controls);

export const shader: GlShader = {
  body: `
float surface(vec2 p, float t) {
  vec2 q = p * SCALE;
  vec2 w = vec2(fbm3(q * 0.6 + vec2(t * 0.07, 0.0)), fbm3(q * 0.6 + vec2(3.1, -t * 0.06)));
  float h = fbm3(q * 0.9 + 1.6 * w + vec2(0.0, t * 0.03));
  h += 0.45 * sin(q.x * 1.1 + q.y * 0.5 + t * 0.3 + 2.6 * w.y);
  vec2 d = p - u_pointer;
  float dd = length(d);
  h += u_hover * 0.05 * sin(dd * 40.0 - u_time * 6.0) * exp(-dd * 5.0);
  return h;
}

// A studio seen in the metal: dark floor, coloured bounce, white horizon, soft boxes, coloured sky.
vec3 studio(float x, float y) {
  vec3 sky = toLinear(SKY);
  vec3 flo = toLinear(FLOOR);
  vec3 dark = toLinear(DEPTH);
  vec3 col = mix(flo * 0.9, dark, smoothstep(-0.7, -0.08, y));
  col = mix(col, sky * 0.8, smoothstep(0.04, 0.7, y));
  col = mix(col, sky * 0.18, smoothstep(0.9, 1.9, y));
  col *= 1.0 - 0.85 * exp(-abs(y + 0.16) * 9.0 * CONTRAST);
  col += vec3(1.0) * exp(-abs(y - 0.0) * 26.0 * CONTRAST) * 1.6;
  col += vec3(1.0) * smoothstep(0.62, 0.7, y) * smoothstep(0.34, 0.12, abs(x + 0.35)) * 1.3;
  col += mix(sky, vec3(1.0), 0.6) * exp(-abs(y - 1.25) * 14.0 * CONTRAST) * 0.9;
  return col;
}

void main() {
  vec2 p = centered(gl_FragCoord.xy);
  float t = u_time;
  float e = 0.002;
  float h = surface(p, t);
  vec2 g = vec2(surface(p + vec2(e, 0.0), t) - h, surface(p + vec2(0.0, e), t) - h) / e;
  vec3 n = normalize(vec3(-g * 0.3, 1.0));
  // The reflected direction mostly follows the surface tilt, plus a gentle screen gradient.
  float y = n.y * 3.4 + p.y * 0.45 + 0.1;
  float x = n.x * 2.0 + p.x * 0.3;
  vec3 col = studio(x, y);
  col *= 0.75 + 0.25 * smoothstep(-0.5, 0.6, h);
  col *= 1.0 - 0.25 * dot(p, p);
  col = filmic(col * 1.25);
  gl_FragColor = vec4(finish(toGamma(col), GRAIN), 1.0);
}
`,
  params: (v) => ({
    SKY: r.col(v, "sky"),
    FLOOR: r.col(v, "floor"),
    DEPTH: r.col(v, "depth"),
    SCALE: r.num(v, "scale"),
    CONTRAST: r.num(v, "contrast"),
    GRAIN: r.num(v, "grain"),
  }),
  speed: (v) => r.num(v, "speed"),
  interactive: (v) => r.on(v, "pointer"),
  stillTime: 11,
  fallback: (v) =>
    `linear-gradient(180deg, ${r.hex(v, "depth")} 0%, ${cssRgba(r.hex(v, "sky"), 0.9)} 38%, #ffffff 50%, ${cssRgba(r.hex(v, "floor"), 0.9)} 58%, ${r.hex(v, "depth")} 100%)`,
  pixelBudget: 1_400_000,
};

export const entry = glEntry({
  key: "liquid-chrome",
  name: "Liquid chrome",
  component: "LiquidChrome",
  shader,
  summary: "A molten chrome surface that flows and folds while reflecting a glowing studio.",
  description:
    "Liquid chrome simulates a sheet of molten metal. A domain-warped noise field gives the surface its slow, viscous flow, and every pixel reflects a procedural studio: a coloured sky, a warm floor bounce, a razor-bright horizon line and two softboxes overhead. Because the reflections bend with the surface, the highlights stretch, pool and split exactly like real liquid metal.\n\nThe three colour inputs control what the chrome reflects, so it can read as cool steel, sunset gold or iridescent rose. Viscosity scales the folds, and Reflection sharpness moves from soft satin to mirror-crisp.\n\nOn the stage, moving the pointer sends ripples through the metal. It is a single WebGL fragment shader with no dependencies, built for product launches, fashion and audio brands, and bold hero sections.",
  controls,
  accessibility: GL_ACCESSIBILITY,
  tags: ["webgl", "shader", "chrome", "liquid metal", "reflection", "hero", "y2k"],
  tier: "premium",
  price: { amountMinor: 1200, currency: "USD" },
  tone: "dark",
  featured: true,
});
