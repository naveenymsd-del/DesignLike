import type { ControlDef } from "@/types/catalog";
import { cssRgba, GL_ACCESSIBILITY, glEntry, readers, type GlShader } from "./_gl-kit";

const controls: ControlDef[] = [
  { name: "colorA", label: "Colour one", type: "color", default: "#0b1446" },
  { name: "colorB", label: "Colour two", type: "color", default: "#5b3df5" },
  { name: "colorC", label: "Colour three", type: "color", default: "#ff4f8b" },
  { name: "colorD", label: "Colour four", type: "color", default: "#ffb36b" },
  { name: "warp", label: "Fluidity", type: "range", min: 0, max: 1.5, step: 0.05, default: 0.8 },
  { name: "speed", label: "Speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.5 },
  { name: "grain", label: "Film grain", type: "range", min: 0, max: 1, step: 0.05, default: 0.35 },
  { name: "pointer", label: "Pointer stirs the colour", type: "toggle", default: true },
];

const r = readers(controls);

export const shader: GlShader = {
  body: `
void main() {
  vec2 p = centered(gl_FragCoord.xy);
  float t = u_time * 0.22;

  // Two-stage domain warp: the colour field flows like ink in water.
  vec2 w1 = vec2(fbm3(p * 1.1 + vec2(0.0, t)), fbm3(p * 1.1 + vec2(5.2, -t * 0.8)));
  vec2 w2 = vec2(fbm3(p * 1.5 + 2.2 * w1 + vec2(1.7, 9.2) + t * 0.5), fbm3(p * 1.5 + 2.2 * w1 + vec2(8.3, 2.8) - t * 0.4));
  vec2 q = p + WARP * w2 * 0.8;
  vec2 dp = q - u_pointer;
  q -= u_hover * dp * 0.45 * exp(-dot(dp, dp) * 5.0);

  // Four anchors drift on slow loops; colour is a soft weighted blend in linear light.
  vec2 a0 = vec2(-0.75, 0.45) + 0.25 * vec2(sin(t * 1.3), cos(t * 1.1));
  vec2 a1 = vec2(0.7, 0.4) + 0.3 * vec2(cos(t * 0.9 + 1.0), sin(t * 1.2));
  vec2 a2 = vec2(-0.35, -0.45) + 0.3 * vec2(sin(t * 0.8 + 2.0), cos(t * 1.4 + 0.5));
  vec2 a3 = vec2(0.55, -0.35) + 0.28 * vec2(cos(t * 1.1 + 3.0), sin(t * 0.7 + 1.5));
  float k = 4.5;
  float w0 = exp(-dot(q - a0, q - a0) * k);
  float wa = exp(-dot(q - a1, q - a1) * k);
  float wb = exp(-dot(q - a2, q - a2) * k);
  float wc = exp(-dot(q - a3, q - a3) * k);
  float sum = w0 + wa + wb + wc + 0.02;
  vec3 col = (toLinear(COLOR_A) * (w0 + 0.02) + toLinear(COLOR_B) * wa + toLinear(COLOR_C) * wb + toLinear(COLOR_D) * wc) / sum;

  // Gentle tonal shimmer along the warp folds.
  col *= 0.9 + 0.35 * smoothstep(-0.3, 0.4, w2.x - w2.y);
  col += 0.04 * smoothstep(0.1, 0.5, w2.y);
  col = toGamma(col);
  // A touch of extra saturation keeps the in-between hues from greying out.
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = clamp(mix(vec3(l), col, 1.18), 0.0, 1.0);
  col *= 1.0 - 0.12 * dot(p, p);
  gl_FragColor = vec4(finish(col, GRAIN), 1.0);
}
`,
  params: (v) => ({
    COLOR_A: r.col(v, "colorA"),
    COLOR_B: r.col(v, "colorB"),
    COLOR_C: r.col(v, "colorC"),
    COLOR_D: r.col(v, "colorD"),
    WARP: r.num(v, "warp"),
    GRAIN: r.num(v, "grain"),
  }),
  speed: (v) => r.num(v, "speed"),
  interactive: (v) => r.on(v, "pointer"),
  stillTime: 6,
  fallback: (v) =>
    `radial-gradient(60% 70% at 20% 25%, ${cssRgba(r.hex(v, "colorA"), 1)} 0%, transparent 70%), radial-gradient(60% 70% at 85% 25%, ${cssRgba(r.hex(v, "colorB"), 0.9)} 0%, transparent 70%), radial-gradient(60% 70% at 30% 85%, ${cssRgba(r.hex(v, "colorC"), 0.9)} 0%, transparent 70%), radial-gradient(60% 70% at 80% 80%, ${cssRgba(r.hex(v, "colorD"), 0.9)} 0%, transparent 70%), ${r.hex(v, "colorA")}`,
};

export const entry = glEntry({
  key: "fluid-mesh-gradient",
  name: "Fluid mesh gradient",
  component: "FluidMeshGradient",
  shader,
  summary: "A four-colour mesh gradient that flows like ink in water, finished with fine film grain.",
  description:
    "Fluid mesh gradient blends four colours around anchors that drift on slow, independent loops. Before blending, the coordinates pass through two stages of domain-warped noise, so the boundaries between colours fold and stream like ink instead of sliding as flat circles.\n\nThe blend happens in linear light, which keeps mixes vivid rather than muddy, and a 1/255 dither plus adjustable film grain removes the banding that plain CSS gradients show on large screens.\n\nIt is a single WebGL fragment shader with no dependencies. Drop it behind a SaaS hero, a pricing page or a sign-up screen; on the stage, the pointer gently stirs the colour around your cursor.",
  controls,
  accessibility: GL_ACCESSIBILITY,
  tags: ["webgl", "shader", "mesh gradient", "gradient", "grain", "hero", "saas"],
  tier: "free",
  tone: "dark",
  featured: true,
});
