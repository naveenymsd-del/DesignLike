import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import type { SpringParams } from "@/lib/motion";
import { evaluatePoints, sampleSpring, settleTime, simplify, solveSpring, springEasing, springFromFeel, overshoot } from "@/lib/motion";
import { motionCss, SPRING_TOKENS } from "@/lib/motion/tokens";
import { motionPacks } from "@/content/motion/packs";
import { motionPresets, presetsInPack } from "@/content/motion/presets";
import { compilePreset, defaultSettings, impulseKeyframes, sanitizeSettings, staggerIndex, withOffsets } from "@/features/motion-lab/compile";
import { generateMotionCode, packModule, packStylesheet } from "@/features/motion-lab/export";
import { springFromPeak, springPeak } from "@/features/motion-lab/spring-graph";
import { motionResources } from "@/content/resources-motion";
import { motionPosters } from "@/posters/registry-motion";
import type { Price, Tier } from "@/types/catalog";

const priceMatchesTier = (tier: Tier, price: Price | undefined) => (tier === "premium" ? Boolean(price && price.amountMinor > 0) : price === undefined);

const bouncy = { stiffness: 300, damping: 10, mass: 1 };
const critical = { stiffness: 100, damping: 20, mass: 1 };
const over = { stiffness: 100, damping: 60, mass: 1 };

describe("spring solver", () => {
  it("starts at 0 with the given velocity and ends at 1", () => {
    const cases: SpringParams[] = [bouncy, critical, over, { ...bouncy, velocity: 8 }];
    for (const p of cases) {
      const s = solveSpring(p);
      expect(s.position(0)).toBe(0);
      expect(s.velocity(0)).toBe(p.velocity ?? 0);
      expect(Math.abs(s.position(settleTime(s)) - 1)).toBeLessThan(0.001);
    }
  });

  it("matches a numeric integration of the same ODE", () => {
    const { stiffness: k, damping: c, mass: m } = bouncy;
    let x = 0;
    let v = 0;
    const dt = 1e-5;
    const s = solveSpring(bouncy);
    for (let i = 1; i <= 40000; i++) {
      const a = (-k * (x - 1) - c * v) / m;
      v += a * dt;
      x += v * dt;
      if (i % 10000 === 0) expect(Math.abs(s.position(i * dt) - x)).toBeLessThan(2e-3);
    }
  });

  it("settles: stays within the rest band after settleTime", () => {
    const s = solveSpring(bouncy);
    const end = settleTime(s);
    for (let t = end; t < end + 2; t += 0.01) expect(Math.abs(s.position(t) - 1)).toBeLessThan(0.0011);
    expect(end).toBeGreaterThan(0.3);
    expect(end).toBeLessThan(3);
  });

  it("is monotonic when critically damped or overdamped from rest", () => {
    for (const p of [critical, over]) {
      const pts = sampleSpring(p, 300);
      for (let i = 1; i < pts.length; i++) expect(pts[i][1]).toBeGreaterThanOrEqual(pts[i - 1][1] - 1e-12);
      expect(overshoot(p)).toBe(0);
    }
  });

  it("overshoots when underdamped, more with less damping", () => {
    expect(overshoot(bouncy)).toBeGreaterThan(0.1);
    expect(overshoot({ ...bouncy, damping: 5 })).toBeGreaterThan(overshoot(bouncy));
  });

  it("clamps nonsense input instead of producing NaN", () => {
    const s = solveSpring({ stiffness: Number.NaN, damping: -4, mass: 0 });
    expect(Number.isFinite(s.position(0.5))).toBe(true);
  });

  it("springFromFeel produces roughly the requested settle duration", () => {
    const p = springFromFeel(0.6, 0.2);
    expect(settleTime(p)).toBeGreaterThan(0.4);
    expect(settleTime(p)).toBeLessThan(0.9);
  });
});

describe("linear() easing", () => {
  it("is deterministic", () => {
    expect(springEasing(bouncy).easing).toBe(springEasing({ ...bouncy }).easing);
    expect(springEasing(bouncy).duration).toBe(springEasing(bouncy).duration);
  });

  it("is a valid linear() string from 0 to 1 with increasing percentages", () => {
    const { easing, points } = springEasing(bouncy);
    expect(easing.startsWith("linear(0, ")).toBe(true);
    expect(easing.endsWith(", 1)")).toBe(true);
    const pcts = [...easing.matchAll(/ (\d+(?:\.\d+)?)%/g)].map((m) => Number(m[1]));
    for (let i = 1; i < pcts.length; i++) expect(pcts[i]).toBeGreaterThan(pcts[i - 1]);
    expect(points.length).toBeLessThan(120);
  });

  it("stays within tolerance of the true curve", () => {
    const s = solveSpring(bouncy);
    const { points, duration } = springEasing(bouncy);
    const end = duration / 1000;
    for (let p = 0; p <= 1; p += 0.01) expect(Math.abs(evaluatePoints(points, p) - s.position(p * end))).toBeLessThan(0.02);
  });

  it("simplify keeps endpoints and drops collinear points", () => {
    const line: Array<[number, number]> = Array.from({ length: 11 }, (_, i) => [i / 10, i / 10]);
    expect(simplify(line, 0.001)).toEqual([
      [0, 0],
      [1, 1],
    ]);
  });
});

describe("motion tokens", () => {
  it("src/styles/motion.css matches the tokens (regenerate with motionCss())", () => {
    const file = readFileSync("src/styles/motion.css", "utf8").replace(/\r\n/g, "\n");
    expect(file).toBe(motionCss());
  });

  it("has a reduced-motion fallback for every spring", () => {
    const css = motionCss();
    for (const k of Object.keys(SPRING_TOKENS)) expect(css).toContain(`--dur-spring-${k}: 1ms;`);
  });
});

describe("spring graph inverse", () => {
  it("springFromPeak round-trips through springPeak", () => {
    const s = springFromPeak(0.25, 0.15, 1);
    const pk = springPeak(s)!;
    expect(pk.t).toBeCloseTo(0.25, 1);
    expect(pk.x - 1).toBeCloseTo(0.15, 1);
  });
});

describe("motion presets", () => {
  it("has 48 presets in 8 packs of 6 with unique ids", () => {
    expect(motionPresets).toHaveLength(48);
    expect(new Set(motionPresets.map((p) => p.id)).size).toBe(48);
    expect(motionPacks).toHaveLength(8);
    for (const pack of motionPacks) expect(presetsInPack(pack.id)).toHaveLength(6);
  });

  it("each pack has its own palette", () => {
    expect(new Set(motionPacks.map((p) => p.palette[0])).size).toBe(motionPacks.length);
  });

  it("every preset compiles and exports CSS, WAAPI and React", () => {
    for (const p of motionPresets) {
      const code = generateMotionCode(compilePreset(p));
      expect(code.css, p.id).toContain(`.dl-${p.id}`);
      expect(code.css, p.id).toContain("prefers-reduced-motion");
      if (p.kind !== "interaction") expect(code.css, p.id).toContain("@keyframes");
      expect(code.waapi, p.id).toContain("export function");
      expect(code.react, p.id).toContain(`use${p.id.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("")}`);
      expect(code.css).not.toMatch(/undefined|NaN/);
      expect(code.waapi).not.toMatch(/undefined|NaN/);
    }
  });

  it("export is deterministic", () => {
    const p = motionPresets[0];
    expect(generateMotionCode(compilePreset(p)).css).toBe(generateMotionCode(compilePreset(p)).css);
  });

  it("scroll presets use scroll-driven animations behind @supports", () => {
    for (const p of motionPresets.filter((x) => x.kind === "scroll")) {
      const css = generateMotionCode(compilePreset(p)).css;
      expect(css).toContain("@supports (animation-timeline: view())");
      expect(css).toContain("animation-range");
    }
  });

  it("settings are sanitised into legal ranges", () => {
    const p = motionPresets.find((x) => x.id === "ripple")!;
    const s = sanitizeSettings(p, { delay: -50, stagger: 9999, duration: Number.NaN, rangeStart: 90, rangeEnd: 10 });
    expect(s.delay).toBe(0);
    expect(s.stagger).toBe(200);
    expect(s.duration).toBe(defaultSettings(p).duration);
    expect(s.rangeEnd).toBeGreaterThan(s.rangeStart);
  });

  it("impulses start and end at rest", () => {
    const { frames, duration } = impulseKeyframes({ stiffness: 700, damping: 11, mass: 1 }, "translateX", 11);
    expect(frames[0].transform).toBe("translateX(0px)");
    expect(frames[frames.length - 1].transform).toBe("translateX(0px)");
    expect(duration).toBeGreaterThan(100);
  });

  it("stagger order and keyframe offsets", () => {
    expect([0, 1, 2, 3, 4].map((i) => staggerIndex(i, 5, "center"))).toEqual([2, 1, 0, 1, 2]);
    expect(withOffsets([{}, { offset: 0.5 }, {}, {}]).map((f) => f.offset)).toEqual([0, 0.5, 0.75, 1]);
  });
});

describe("motion catalogue", () => {
  it("one animation resource per pack, priced by tier, with a registered poster", () => {
    expect(motionResources).toHaveLength(motionPacks.length);
    for (const r of motionResources) {
      expect(r.type).toBe("animation");
      expect(r.category).toBe("animations");
      expect(priceMatchesTier(r.tier, r.price), r.slug).toBe(true);
      expect(r.license).toBe(r.tier === "premium" ? "dl-standard" : "dl-free");
      expect(motionPosters[r.preview.key], r.slug).toBeDefined();
    }
  });

  it("pack downloads generate", () => {
    for (const p of motionPacks) {
      expect(packStylesheet(p.id)).toContain(p.id === "touch" ? "transition:" : "@keyframes");
      const js = packModule(p.id)!;
      expect(js.match(/function order\(/g)?.length ?? 0).toBeLessThanOrEqual(1);
    }
  });
});
