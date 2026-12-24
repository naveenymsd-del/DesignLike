import type { ControlDef } from "@/types/catalog";
import { GL_ACCESSIBILITY, glEntry, readers, type GlShader } from "./_gl-kit";

const controls: ControlDef[] = [
  { name: "sky", label: "Sky colour", type: "color", default: "#2b2a6b" },
  { name: "sun", label: "Sunset colour", type: "color", default: "#ff9a5a" },
  { name: "sand", label: "Sunlit sand", type: "color", default: "#f2b27a" },
  { name: "shadow", label: "Shadow sand", type: "color", default: "#6b3552" },
  { name: "sunHeight", label: "Sun height", type: "range", min: -0.05, max: 0.4, step: 0.01, default: 0.08 },
  { name: "shimmer", label: "Heat shimmer", type: "range", min: 0, max: 1, step: 0.05, default: 0.5 },
  { name: "speed", label: "Speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.5 },
  { name: "pointer", label: "Pointer pans the dunes", type: "toggle", default: true },
];

const r = readers(controls);

export const shader: GlShader = {
  body: `
float dune(float x, float seed) {
  float u = x + 0.5 * sin(x * 0.41 + seed * 3.0) + 0.35 * noise(vec2(x * 0.3, seed));
  float f = fract(u + seed);
  // Long windward slope, sharp crest, short steep slip face.
  float crest = f < 0.66 ? 1.0 - pow(1.0 - f / 0.66, 1.7) : pow((1.0 - f) / 0.34, 1.5);
  float tall = 0.6 + 0.4 * fract(sin(floor(u + seed) * 12.9898 + seed) * 43758.5453);
  return crest * tall;
}

void main() {
  vec2 p = centered(gl_FragCoord.xy);
  float t = u_time;
  float hz = -0.04;
  float pan = u_pointer.x * u_hover;

  // Heat shimmer: a fine, rising wobble concentrated around the horizon.
  float band = SHIMMER * smoothstep(0.22, 0.0, abs(p.y - hz + 0.04));
  p.x += band * 0.006 * noise(vec2(p.y * 70.0 - t * 2.5, p.x * 3.0));
  p.y += band * 0.004 * noise(vec2(p.x * 25.0, p.y * 60.0 - t * 3.5));

  vec3 sky = toLinear(SKY);
  vec3 sun = toLinear(SUN);
  vec2 sunPos = vec2(0.32 - pan * 0.15, hz + SUN_HEIGHT);
  float sy = p.y - hz;
  vec3 col = mix(sun * 1.1, sky, smoothstep(-0.02, 0.45, sy));
  col = mix(col, sky * 0.45, smoothstep(0.3, 0.9, sy));
  float sd = length(p - sunPos);
  col += sun * 0.55 * exp(-sd * 5.0) + sun * 0.25 * exp(-abs(sy) * 9.0);
  col = mix(col, vec3(1.0, 0.93, 0.8) * 1.4, smoothstep(0.062, 0.056, sd));
  // Thin, wind-drawn cloud streaks catching the light.
  float cl = smoothstep(0.15, 0.6, fbm3(vec2(p.x * 1.2 + t * 0.01, sy * 10.0)));
  col += mix(sun, vec3(1.0), 0.3) * cl * 0.15 * smoothstep(0.04, 0.2, sy) * smoothstep(0.6, 0.2, sy);

  vec3 hazeCol = mix(sun, sky, 0.3) * 1.05;
  float side = 1.0;
  for (int i = 0; i < 5; i++) {
    float fi = float(i) / 4.0;
    float base = hz - 0.006 - pow(fi, 1.5) * 0.38;
    float amp = mix(0.012, 0.1, fi);
    float freq = mix(5.0, 0.95, fi);
    float x = p.x * freq + float(i) * 3.7 + t * 0.012 * (1.0 + fi * 2.0) - pan * (0.2 + fi * 0.9);
    float seed = float(i) * 1.7;
    float y = base + amp * dune(x, seed);
    if (p.y < y) {
      // Shade from the profile a little further along, so light and shadow
      // edges fall diagonally from each crest like a real ridge line.
      float below = y - p.y;
      float xs = x + pow(below / amp, 1.5) * 0.3;
      float e = 0.015;
      float slope = (dune(xs + e, seed) - dune(xs - e, seed)) / (2.0 * e);
      float lit = smoothstep(-0.2, 0.2, -slope * side);
      float mottled = 0.92 + 0.16 * fbm3(vec2(p.x * 6.0, p.y * 14.0) + seed);
      vec3 sand = mix(toLinear(SHADOW), toLinear(SAND), lit) * mottled;
      sand *= 0.78 + 0.22 * exp(-below / amp * 1.2);
      sand += sun * 0.5 * exp(-below * 300.0) * (0.3 + 0.7 * lit);
      sand *= 1.0 + 0.05 * fi * sin(p.x * 140.0 + p.y * 380.0 + 4.0 * noise(p * 18.0));
      col = mix(sand, hazeCol, pow(1.0 - fi, 1.6) * 0.78);
    }
  }
  col *= 1.0 - 0.2 * dot(p, p);
  col = toGamma(col);
  gl_FragColor = vec4(finish(col, 0.35), 1.0);
}
`,
  params: (v) => ({
    SKY: r.col(v, "sky"),
    SUN: r.col(v, "sun"),
    SAND: r.col(v, "sand"),
    SHADOW: r.col(v, "shadow"),
    SUN_HEIGHT: r.num(v, "sunHeight"),
    SHIMMER: r.num(v, "shimmer"),
  }),
  speed: (v) => r.num(v, "speed"),
  interactive: (v) => r.on(v, "pointer"),
  stillTime: 10,
  fallback: (v) =>
    `linear-gradient(180deg, ${r.hex(v, "sky")} 0%, ${r.hex(v, "sun")} 52%, ${r.hex(v, "sand")} 60%, ${r.hex(v, "shadow")} 100%)`,
};

export const entry = glEntry({
  key: "dune-horizon",
  name: "Dune horizon",
  component: "DuneHorizon",
  shader,
  summary: "A painterly desert at sunset: layered dunes, a low sun and heat shimmer on the horizon.",
  description:
    "Dune horizon paints five ranges of dunes, from small, hazy ridges at the horizon to broad, sculpted dunes in the foreground. Each dune has a long windward slope and a steep slip face; faces turned toward the sun take the sunlit sand colour and faces turned away fall into a cool shadow tone, with a bright rim of light on every crest.\n\nDistance is handled like a landscape painter would: far dunes melt into the glow of the sky. Above them, a low sun warms the horizon, thin cloud streaks catch its light, and a fine heat shimmer wobbles everything near the ground.\n\nFour colours set the mood from golden hour to violet dusk. On the stage the pointer pans the view with parallax, near dunes moving more than far ones. Use it for travel, wellness, editorial and outdoor brands.",
  controls,
  accessibility: GL_ACCESSIBILITY,
  tags: ["webgl", "shader", "desert", "sunset", "landscape", "painterly", "hero"],
  tier: "premium",
  price: { amountMinor: 900, currency: "USD" },
  tone: "dark",
});
