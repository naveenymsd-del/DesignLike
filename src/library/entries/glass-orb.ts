import type { ControlDef } from "@/types/catalog";
import { GL_ACCESSIBILITY, glEntry, readers, type GlShader } from "./_gl-kit";

const controls: ControlDef[] = [
  { name: "space", label: "Space colour", type: "color", default: "#0b0a24" },
  { name: "filmA", label: "Film colour one", type: "color", default: "#5ad1ff" },
  { name: "filmB", label: "Film colour two", type: "color", default: "#ff5fc8" },
  { name: "size", label: "Orb size", type: "range", min: 0.2, max: 0.48, step: 0.01, default: 0.34 },
  { name: "iridescence", label: "Iridescence", type: "range", min: 0, max: 1, step: 0.05, default: 0.75 },
  { name: "speed", label: "Rotation speed", type: "range", min: 0, max: 2, step: 0.05, default: 0.5 },
  { name: "grain", label: "Film grain", type: "range", min: 0, max: 1, step: 0.05, default: 0.2 },
  { name: "pointer", label: "Pointer moves the light", type: "toggle", default: true },
];

const r = readers(controls);

export const shader: GlShader = {
  body: `
vec3 backdrop(vec2 q) {
  float d = length(q);
  vec3 col = toLinear(SPACE) * (1.15 - 0.7 * d);
  float neb = fbm(q * 1.4 + vec2(u_time * 0.015, 3.0));
  col += toLinear(FILM_A) * 0.16 * smoothstep(-0.1, 0.6, neb) * exp(-d * 0.9);
  col += toLinear(FILM_B) * 0.12 * smoothstep(0.05, 0.7, fbm3(q * 2.1 + 7.0)) * exp(-d * 1.1);
  vec2 g = q * 55.0;
  vec2 id = floor(g);
  float h = hash12(id);
  vec2 o = hash22(id) - 0.5;
  float s = smoothstep(0.16, 0.0, length(fract(g) - 0.5 - o * 0.6));
  col += vec3(0.9, 0.95, 1.0) * s * step(0.982, h) * (h - 0.982) * 70.0;
  return col;
}

void main() {
  vec2 p = centered(gl_FragCoord.xy);
  float t = u_time;
  vec2 c = vec2(0.0, 0.012 * sin(t * 0.7));
  float R = SIZE;
  vec3 L = normalize(vec3(-0.6 + u_pointer.x * u_hover * 1.4, 0.65 + u_pointer.y * u_hover * 1.4, 0.75));
  vec2 ld = normalize(L.xy);
  vec2 d = p - c;
  float rr = length(d);
  vec3 fa = toLinear(FILM_A);
  vec3 fb = toLinear(FILM_B);

  vec3 col = backdrop(p);
  // Soft coloured halo and a caustic crescent thrown on the side away from the light.
  float out1 = max(rr - R, 0.0);
  col += mix(fa, fb, 0.5 + 0.5 * dot(normalize(d), ld)) * 0.22 * exp(-out1 * 7.0);
  float ring = exp(-pow((rr - R * 1.05) / (R * 0.06), 2.0));
  col += mix(fa, vec3(1.0), 0.3) * ring * pow(max(dot(normalize(d), -ld), 0.0), 3.0) * 0.9;

  float aa = 2.5 / u_resolution.y;
  if (rr < R + aa) {
    float z = sqrt(max(R * R - rr * rr, 0.0));
    vec3 n = normalize(vec3(d, z));
    float cv = n.z;
    float fres = 0.04 + 0.96 * pow(1.0 - cv, 5.0);

    // Refraction: the sphere flips and magnifies the scene behind it, with a little dispersion.
    vec2 b = c - d * 1.3;
    vec3 refr;
    refr.r = backdrop(b + n.xy * 0.1).r;
    refr.g = backdrop(b + n.xy * 0.11).g;
    refr.b = backdrop(b + n.xy * 0.12).b;

    // Thin-film interference that rotates with the orb.
    vec3 sp = n;
    sp.xz = rot(t * 0.35) * sp.xz;
    sp.yz = rot(0.5) * sp.yz;
    // Like a soap bubble, the film drains into soft bands that swirl as it turns.
    float thick = sp.y * 1.1 + 0.55 * fbm3(sp.xy * 1.4 + sp.z * 0.9 + 2.0) + 0.2 * fbm3(sp.zy * 3.0 - t * 0.05);
    float phase = thick * 1.6 + (1.0 - cv) * 1.2;
    vec3 rainbow = 0.5 + 0.5 * cos(TAU * (phase + vec3(0.0, 0.33, 0.67)));
    vec3 film = mix(fa, fb, 0.5 + 0.5 * sin(phase * TAU)) * 0.8 + rainbow * rainbow * 0.25;

    // Studio reflection: one key light and a coloured fill.
    vec3 rf = reflect(vec3(0.0, 0.0, -1.0), n);
    float k = max(dot(rf, L), 0.0);
    vec3 refl = vec3(1.0) * (pow(k, 180.0) * 7.0 + pow(k, 14.0) * 0.35);
    refl += fb * pow(max(dot(rf, normalize(vec3(0.75, -0.55, 0.4))), 0.0), 40.0) * 0.5;

    // Inner caustic: light concentrates on the far inner wall.
    float inner = pow(max(dot(normalize(n.xy + 1e-4), -ld), 0.0), 6.0) * smoothstep(0.72, 0.99, rr / R);
    vec3 glass = refr * 0.8 + inner * mix(fa, vec3(1.0), 0.4) * 0.9;
    float iri = IRIDESCENCE * pow(1.0 - cv, 3.0) * 1.6;
    vec3 orb = glass * (1.0 - 0.4 * iri) + film * iri;
    orb += film * IRIDESCENCE * pow(1.0 - cv, 5.0) * 1.2 + vec3(0.9, 0.95, 1.0) * fres * 0.6 + refl;
    col = mix(col, orb, smoothstep(R + aa, R - aa, rr));
  }
  col = filmic(col * 1.25);
  gl_FragColor = vec4(finish(toGamma(col), GRAIN), 1.0);
}
`,
  params: (v) => ({
    SPACE: r.col(v, "space"),
    FILM_A: r.col(v, "filmA"),
    FILM_B: r.col(v, "filmB"),
    SIZE: r.num(v, "size"),
    IRIDESCENCE: r.num(v, "iridescence"),
    GRAIN: r.num(v, "grain"),
  }),
  speed: (v) => r.num(v, "speed"),
  interactive: (v) => r.on(v, "pointer"),
  stillTime: 9,
  fallback: (v) =>
    `radial-gradient(circle at 50% 50%, ${r.hex(v, "filmA")} 0%, ${r.hex(v, "filmB")} 22%, transparent 36%), radial-gradient(circle at 50% 50%, ${r.hex(v, "space")} 0%, #030308 80%)`,
  pixelBudget: 1_600_000,
};

export const entry = glEntry({
  key: "glass-orb",
  name: "Glass orb",
  component: "GlassOrb",
  shader,
  summary: "A refractive glass sphere with thin-film colour and a caustic rim, turning slowly in deep space.",
  description:
    "Glass orb renders a single sphere of glass analytically, so the edge stays razor sharp at any size. Behind it sits a quiet field of nebula and stars; through it, that field is flipped, magnified and split into a faint rainbow by dispersion, exactly as a real glass ball would show it.\n\nA thin film of interference colour drifts across the surface as the orb rotates, strongest at grazing angles, and a key light leaves a crisp specular point with a soft coloured fill opposite. Light focused through the glass lands as a bright crescent on the far side of the orb and on the inner wall.\n\nThe two film colours steer the whole palette. On the stage, the pointer moves the key light so the highlights and caustics follow your cursor. Use it as the centrepiece of an AI, crypto or product launch hero.",
  controls,
  accessibility: GL_ACCESSIBILITY,
  tags: ["webgl", "shader", "glass", "orb", "iridescent", "space", "hero"],
  tier: "premium",
  price: { amountMinor: 1500, currency: "USD" },
  tone: "dark",
  featured: true,
});
