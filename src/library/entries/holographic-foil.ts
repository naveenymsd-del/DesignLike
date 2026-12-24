import type { ControlDef } from "@/types/catalog";
import { cssRgba, GL_ACCESSIBILITY, glEntry, readers, type GlShader } from "./_gl-kit";

const controls: ControlDef[] = [
  { name: "base", label: "Foil base", type: "color", default: "#b9bfd0" },
  { name: "tintA", label: "Tint one", type: "color", default: "#7ef9ff" },
  { name: "tintB", label: "Tint two", type: "color", default: "#ff7ae0" },
  {
    name: "pattern",
    label: "Emboss pattern",
    type: "select",
    options: [
      { value: "diamonds", label: "Diamond lattice" },
      { value: "lines", label: "Diffraction lines" },
      { value: "rings", label: "Concentric rings" },
    ],
    default: "diamonds",
  },
  { name: "scale", label: "Pattern scale", type: "range", min: 0.4, max: 2.5, step: 0.05, default: 1 },
  { name: "sparkle", label: "Sparkle", type: "range", min: 0, max: 1, step: 0.05, default: 0.6 },
  { name: "speed", label: "Idle sway speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.6 },
  { name: "pointer", label: "Pointer tilts the foil", type: "toggle", default: true },
];

const r = readers(controls);
const PATTERNS: Record<string, number> = { lines: 0, diamonds: 1, rings: 2 };

export const shader: GlShader = {
  body: `
vec2 emboss(vec2 p) {
  if (PATTERN < 0.5) {
    float v = (p.x + p.y * 0.3) * SCALE * 420.0;
    return vec2(cos(v), 0.0);
  } else if (PATTERN < 1.5) {
    vec2 g = rot(0.785398) * p * SCALE * 260.0;
    return rot(-0.785398) * vec2(cos(g.x) * sin(g.y), sin(g.x) * cos(g.y));
  }
  float rr = length(p);
  return (p / max(rr, 0.001)) * sin(rr * SCALE * 380.0);
}

void main() {
  vec2 p = centered(gl_FragCoord.xy);
  float t = u_time;
  vec2 tilt = mix(vec2(sin(t * 0.45), cos(t * 0.33)) * 0.45, u_pointer * 1.4, u_hover);
  // A smooth, gently crumpled sheet carries the colour; the emboss adds fine texture.
  vec2 crumple = vec2(fbm3(p * vec2(1.1, 2.2) + 1.0), fbm3(p * vec2(2.0, 1.2) + 7.0));
  vec2 tex = emboss(p);
  vec2 pn = crumple * 0.9;
  vec3 n = normalize(vec3(pn, 1.0));
  vec3 L = normalize(vec3(tilt * 1.2 + vec2(-0.2, 0.3), 1.0));
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float diff = clamp(dot(n, L), 0.0, 1.0);
  float spec = pow(clamp(dot(n, H), 0.0, 1.0), 40.0);

  // Diffraction: hue depends on the angle between the surface and the viewer's tilt.
  float hue = dot(p, vec2(1.0, 0.55)) * 1.9 + dot(pn, tilt) * 0.8 + dot(pn, vec2(0.5, 0.3)) * 0.35 + dot(tex, tilt + vec2(0.3, 0.2)) * 0.06 + t * 0.02;
  vec3 spectrum = 0.5 + 0.5 * cos(TAU * (hue + vec3(0.0, 0.33, 0.67)));
  spectrum = pow(spectrum, vec3(1.5));
  vec3 tint = mix(toLinear(TINT_A), toLinear(TINT_B), smoothstep(0.1, 0.9, spectrum.r));
  vec3 holo = mix(spectrum, tint * (0.4 + 0.6 * spectrum), 0.3);

  // A broad glare band sweeps across as the foil tilts.
  float glare = exp(-pow(dot(p, normalize(vec2(1.0, 0.55))) - tilt.x * 0.8 + tilt.y * 0.35, 2.0) * 4.0);
  float sheen = pow(diff, 6.0) * (0.92 + 0.08 * dot(tex, vec2(0.7, 0.7)));
  vec3 col = toLinear(BASE) * (0.02 + 0.2 * sheen);
  col += holo * (0.35 + 0.8 * glare) * mix(0.15, 1.0, sheen);
  col += vec3(1.0) * spec * 0.5 * (0.3 + glare);

  // Glints: tiny facets that flash at their own angle.
  vec2 g = p * 75.0;
  vec2 id = floor(g);
  float h = hash12(id);
  float flick = pow(max(sin(dot(tilt, hash22(id) - 0.5) * 28.0 + h * 50.0), 0.0), 14.0);
  col += vec3(1.0) * step(1.0 - 0.08 * SPARKLE, h) * flick * smoothstep(0.22, 0.0, length(fract(g) - 0.5)) * 3.0;
  col *= 1.0 - 0.2 * dot(p, p);
  col = filmic(col * 1.6);
  gl_FragColor = vec4(finish(toGamma(col), 0.1), 1.0);
}
`,
  params: (v) => ({
    BASE: r.col(v, "base"),
    TINT_A: r.col(v, "tintA"),
    TINT_B: r.col(v, "tintB"),
    PATTERN: PATTERNS[r.sel(v, "pattern")] ?? 1,
    SCALE: r.num(v, "scale"),
    SPARKLE: r.num(v, "sparkle"),
  }),
  speed: (v) => r.num(v, "speed"),
  interactive: (v) => r.on(v, "pointer"),
  stillTime: 3,
  fallback: (v) =>
    `linear-gradient(125deg, ${r.hex(v, "base")} 0%, ${cssRgba(r.hex(v, "tintA"), 0.9)} 30%, #fff6c7 48%, ${cssRgba(r.hex(v, "tintB"), 0.9)} 66%, ${r.hex(v, "base")} 100%)`,
};

export const entry = glEntry({
  key: "holographic-foil",
  name: "Holographic foil",
  component: "HolographicFoil",
  shader,
  summary: "Iridescent embossed foil that shifts colour and glints as the pointer tilts it, like a rare trading card.",
  description:
    "Holographic foil models a sheet of diffraction foil. An embossed pattern (a diamond lattice, fine diffraction lines or concentric rings) plus a gentle crumple give every point its own surface angle, and the colour you see depends on that angle relative to the viewer's tilt. Move the pointer and bands of spectrum race across the sheet.\n\nA broad glare band sweeps with the tilt, a metallic base shows through between the colours, and thousands of tiny facets flash individually as they catch the light. Two tint colours bias the spectrum, so it can be icy, rose-gold or fully rainbow.\n\nWithout a pointer the foil sways on its own. It is a single WebGL fragment shader with no dependencies, made for collectibles, membership and pricing cards, launch banners and premium checkout moments.",
  controls,
  accessibility: GL_ACCESSIBILITY,
  tags: ["webgl", "shader", "holographic", "foil", "iridescent", "card", "interactive"],
  tier: "premium",
  price: { amountMinor: 1000, currency: "USD" },
  tone: "both",
});
