import type { ControlDef } from "@/types/catalog";
import { cssRgba, GL_ACCESSIBILITY, glEntry, readers, type GlShader } from "./_gl-kit";

const controls: ControlDef[] = [
  { name: "low", label: "Lower curtain colour", type: "color", default: "#2dffa8" },
  { name: "high", label: "Upper curtain colour", type: "color", default: "#8b5cff" },
  { name: "sky", label: "Night sky colour", type: "color", default: "#0a1a3a" },
  { name: "intensity", label: "Intensity", type: "range", min: 0.2, max: 2, step: 0.05, default: 1 },
  { name: "scale", label: "Curtain scale", type: "range", min: 0.5, max: 2, step: 0.05, default: 1 },
  { name: "stars", label: "Stars", type: "range", min: 0, max: 1, step: 0.05, default: 0.6 },
  { name: "speed", label: "Speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.7 },
  { name: "grain", label: "Film grain", type: "range", min: 0, max: 1, step: 0.05, default: 0.2 },
];

const r = readers(controls);

export const shader: GlShader = {
  body: `
// One curtain: a bright, folded lower edge, light streaming upward in vertical rays.
vec3 curtain(vec2 p, float t, float seed, float base, float amp, float reach) {
  float x = p.x * SCALE;
  float fold = fbm3(vec2(x * 1.5 + seed, t * 0.05 + seed * 3.0));
  float edge = base + fold * amp + 0.05 * sin(x * 1.7 + t * 0.15 + seed) + 0.025 * noise(vec2(x * 7.0 + t * 0.2, seed));
  float d = p.y - edge;
  // Rays follow the folds so the curtain looks like a draped sheet.
  float rx = x * 26.0 + fold * 18.0 + seed * 40.0;
  float rays = 0.25 + 0.75 * pow(0.5 + 0.5 * noise(vec2(rx, t * 0.25 + seed)), 2.2);
  rays *= 0.55 + 0.45 * smoothstep(-0.3, 0.4, noise(vec2(x * 3.0 - t * 0.12, seed * 7.0)));
  float body = exp(-max(d, 0.0) / reach) * smoothstep(-0.015, 0.006, d);
  float rim = exp(-abs(d) * 140.0);
  vec3 c = mix(toLinear(LOW), toLinear(HIGH), smoothstep(0.02, reach * 1.6, d));
  // Curtains come and go along the sky instead of spanning it edge to edge.
  float span = smoothstep(-0.25, 0.3, noise(vec2(x * 0.55 + seed * 2.0, t * 0.03 + seed)));
  return c * (body * rays + rim * rays * 0.7) * span;
}

void main() {
  vec2 p = centered(gl_FragCoord.xy);
  float t = u_time;
  float horizon = -0.26;
  vec3 sky = toLinear(SKY);
  vec3 lo = toLinear(LOW);

  float up = max(p.y - horizon, 0.0);
  vec3 col = mix(sky * 0.55, sky * 0.08, smoothstep(0.0, 0.9, up));

  // Stars, fading toward the hazy horizon.
  vec2 g = p * 150.0;
  vec2 id = floor(g);
  float sh = hash12(id);
  vec2 so = hash22(id) - 0.5;
  float star = smoothstep(0.22, 0.0, length(fract(g) - 0.5 - so * 0.5));
  star *= step(1.0 - STARS * 0.03, sh) * (0.55 + 0.45 * sin(u_time * 2.0 + sh * 90.0));
  col += vec3(0.85, 0.9, 1.0) * star * smoothstep(0.02, 0.25, up);

  // Three curtains at different depths: far ones are higher, thinner and dimmer.
  vec3 aur = curtain(p, t, 1.0, 0.02, 0.32, 0.22);
  aur += curtain(p, t * 0.8, 4.0, 0.2, 0.3, 0.14) * 0.6;
  aur += curtain(p, t * 1.2, 9.0, -0.04, 0.2, 0.28) * 0.6;
  aur *= smoothstep(horizon, horizon + 0.12, p.y);
  col += aur * INTENSITY * 0.85;
  // Glow the curtains throw into the air, strongest near the horizon.
  col += lo * 0.05 * INTENSITY * exp(-up * 5.0);

  // Two ranges of mountains: a hazy far range and a jagged near silhouette.
  float far = horizon + 0.03 + 0.1 * pow(1.0 - abs(noise(vec2(p.x * 1.6 + 5.0, 1.0))), 3.0) + 0.02 * fbm3(vec2(p.x * 7.0, 4.0));
  float near = horizon - 0.06 + 0.2 * pow(1.0 - abs(noise(vec2(p.x * 1.1 + 1.0, 2.0))), 4.0) + 0.03 * fbm(vec2(p.x * 5.0, 3.0));
  float aaM = 2.0 / u_resolution.y;
  vec3 farCol = sky * 0.16 + lo * 0.025 * INTENSITY * smoothstep(far - 0.15, far, p.y);
  col = mix(col, farCol, smoothstep(far + aaM, far - aaM, p.y));
  vec3 nearCol = sky * 0.02;
  col = mix(col, nearCol, smoothstep(near + aaM, near - aaM, p.y));

  col = filmic(col * 1.4);
  gl_FragColor = vec4(finish(toGamma(col), GRAIN), 1.0);
}
`,
  params: (v) => ({
    LOW: r.col(v, "low"),
    HIGH: r.col(v, "high"),
    SKY: r.col(v, "sky"),
    INTENSITY: r.num(v, "intensity"),
    SCALE: r.num(v, "scale"),
    STARS: r.num(v, "stars"),
    GRAIN: r.num(v, "grain"),
  }),
  speed: (v) => r.num(v, "speed"),
  interactive: () => false,
  stillTime: 21,
  fallback: (v) =>
    `radial-gradient(90% 60% at 50% 35%, ${cssRgba(r.hex(v, "low"), 0.33)} 0%, transparent 60%), linear-gradient(180deg, #02040a 0%, ${r.hex(v, "sky")} 70%, #010205 100%)`,
  };

export const entry = glEntry({
  key: "volumetric-aurora",
  name: "Volumetric aurora",
  component: "VolumetricAurora",
  shader,
  summary: "Layered curtains of northern light over a mountain silhouette, with real depth and twinkling stars.",
  description:
    "Volumetric aurora layers three curtains of light at different depths. Each one has a bright, folded lower edge and streams upward in vertical rays that follow its folds, shifting from your lower colour to your upper colour as it rises and fading into the sky. Far curtains sit higher, thinner and dimmer, so the sky reads with real depth.\n\nUnder the sky sit two mountain ranges, a hazy far ridge and a near silhouette whose edge catches the glow, plus a field of stars that fade toward the horizon. The whole scene is one WebGL fragment shader with no dependencies.\n\nUse it for night-mode heroes, launch pages, travel or climate stories, or anywhere you want calm, cinematic motion. Keep headings in the upper sky where contrast is highest.",
  controls,
  accessibility: GL_ACCESSIBILITY,
  tags: ["webgl", "shader", "aurora", "night", "volumetric", "stars", "hero"],
  tier: "premium",
  price: { amountMinor: 900, currency: "USD" },
  tone: "dark",
});
