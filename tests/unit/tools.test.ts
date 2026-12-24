import { describe, expect, it } from "vitest";
import { tools } from "@/tools";
import { toolLoaders } from "@/tools/tool-registry";
import { SHADOW_PRESETS, presetLayers, serializeShadow, serializeShadowLayer, shadowCss } from "@/tools/shadow-generator/generate";
import { colorAt, conicStartAngle, farthestCorner, gradientCss, gradientValue, linearGradientPoints, newStop } from "@/tools/gradient-studio/generate";
import { meshCss, meshLayer, meshLayerGeometry, newPoint, nudge } from "@/tools/mesh-gradient/generate";
import { PATTERN_KINDS, buildPattern, patternCss, patternSvg, type PatternState } from "@/tools/pattern-generator/generate";
import { adjust, asciiText, charFor, gridSize, imageToAscii, makeSampleImage } from "@/tools/ascii-studio/generate";
import {
  DEFAULT_BACKGROUND,
  backgroundOutput,
  createParticles,
  gradientCss as bgGradientCss,
  gridCss,
  meshPoints,
  noiseCss,
  stepParticles,
} from "@/tools/background-studio/generate";
import { DEFAULT_CURSOR, cursorSnippet, magneticOffset, smoothingFactor } from "@/tools/cursor-playground/generate";
import { contrastRatio, hexToHsl, hslToHex, normalizeHex, wcagLevel } from "@/tools/_kit/color";
import { describeSwatch, generatePalette, harmonyOffsets, paletteCssVars, paletteJson, paletteTailwind } from "@/tools/palette-generator/generate";
import { DEFAULT_TYPE, toStyleObject, typeCss, typeDeclarations } from "@/tools/typography-playground/generate";
import { DEFAULT_GLASS, glassCss } from "@/tools/glass-generator/generate";
import { blobFromSeeds, serializeRadius, serializeRadiusLong, shortenQuad } from "@/tools/radius-generator/generate";
import { evaluateBezier, formatBezier, timingFunction, transitionCss } from "@/tools/timing-playground/generate";
import { IDENTITY, transformCss, transformValue } from "@/tools/transform-playground/generate";
import { DEFAULT_BUTTON, buttonContrast, buttonCss, buttonHtml } from "@/tools/button-designer/generate";
import { fitScale, validatePreviewUrl } from "@/tools/layout-previewer/generate";

describe("tool registry", () => {
  it("every tool has a loader and every loader has a tool", () => {
    const slugs = tools.map((t) => t.slug).sort();
    expect(Object.keys(toolLoaders).sort()).toEqual(slugs);
    expect(tools).toHaveLength(16);
  });

  it("slugs are unique and metadata is complete", () => {
    expect(new Set(tools.map((t) => t.slug)).size).toBe(tools.length);
    for (const t of tools) {
      expect(t.slug).toMatch(/^[a-z0-9-]+$/);
      expect(t.name.length).toBeGreaterThan(0);
      expect(t.summary.length).toBeGreaterThan(0);
      expect(t.description.length).toBeGreaterThan(0);
      expect(t.outputs.length).toBeGreaterThan(0);
      expect(t.swatch.length).toBeGreaterThan(0);
    }
  });
});

describe("shadow generator", () => {
  const base = { id: "a", x: 0, y: 8, blur: 24, spread: -4, color: "#141620", alpha: 0.2, inset: false };

  it("serialises a single layer", () => {
    expect(serializeShadowLayer(base)).toBe("0 8px 24px -4px rgba(20, 22, 32, 0.2)");
    expect(serializeShadowLayer({ ...base, inset: true, alpha: 1 })).toBe("inset 0 8px 24px -4px #141620");
  });

  it("joins layers and handles the empty list", () => {
    expect(serializeShadow([])).toBe("none");
    const two = serializeShadow([base, { ...base, id: "b", x: 2 }]);
    expect(two.split(",\n").length).toBe(2);
    expect(shadowCss([base], 12)).toContain("border-radius: 12px;");
    expect(shadowCss([base], 12)).toContain("box-shadow: 0 8px 24px -4px rgba(20, 22, 32, 0.2);");
  });

  it("presets produce layers with unique ids", () => {
    for (const p of SHADOW_PRESETS) {
      const layers = presetLayers(p.layers);
      expect(new Set(layers.map((l) => l.id)).size).toBe(layers.length);
    }
  });
});

describe("gradient-studio", () => {
  const stops = [newStop({ color: "#ff0000", position: 100 }), newStop({ color: "#0000ff", alpha: 0.5, position: 0 })];

  it("serialises linear gradients with sorted stops and rgba alpha", () => {
    expect(gradientValue({ type: "linear", angle: 90, centerX: 50, centerY: 50, stops })).toBe(
      "linear-gradient(90deg, rgba(0, 0, 255, 0.5) 0%, #ff0000 100%)",
    );
  });

  it("serialises radial and conic gradients with a centre", () => {
    expect(gradientValue({ type: "radial", angle: 0, centerX: 25, centerY: 75, stops })).toBe(
      "radial-gradient(circle at 25% 75%, rgba(0, 0, 255, 0.5) 0%, #ff0000 100%)",
    );
    expect(gradientValue({ type: "conic", angle: 45, centerX: 50, centerY: 50, stops })).toBe(
      "conic-gradient(from 45deg at 50% 50%, rgba(0, 0, 255, 0.5) 0%, #ff0000 100%)",
    );
  });

  it("wraps the value in a CSS rule with an opaque fallback colour", () => {
    const css = gradientCss({ type: "linear", angle: 180, centerX: 50, centerY: 50, stops });
    expect(css).toContain("background-color: #0000ff;");
    expect(css).toContain("background-image: linear-gradient(180deg,");
  });

  it("matches CSS gradient-line geometry for the canvas export", () => {
    const p = linearGradientPoints(90, 200, 100);
    expect(p.x0).toBeCloseTo(0);
    expect(p.x1).toBeCloseTo(200);
    expect(p.y0).toBeCloseTo(50);
    const d = linearGradientPoints(45, 100, 100);
    expect(d.length).toBeCloseTo(100 * Math.SQRT2);
    expect(farthestCorner(0, 0, 30, 40)).toBe(50);
    expect(conicStartAngle(90)).toBeCloseTo(0);
  });

  it("interpolates colour between stops", () => {
    const c = colorAt([newStop({ color: "#000000", position: 0 }), newStop({ color: "#ffffff", position: 100 })], 50);
    expect(c.color).toBe("#808080");
  });
});

describe("mesh-gradient", () => {
  it("builds a radial layer that fades to the same colour at alpha 0", () => {
    expect(meshLayer(newPoint({ x: 10, y: 20, color: "#ff0000" }), 50)).toBe(
      "radial-gradient(circle at 10% 20%, #ff0000 0%, rgba(255, 0, 0, 0) 50%)",
    );
  });

  it("emits base colour plus one layer per point", () => {
    const css = meshCss({ base: "#000000", spread: 50, points: [newPoint(), newPoint(), newPoint(), newPoint()] });
    expect(css).toContain("background-color: #000000;");
    expect(css.match(/radial-gradient/g)).toHaveLength(4);
  });

  it("clamps keyboard nudges to the canvas", () => {
    const p = nudge(newPoint({ x: 99, y: 1 }), 10, -10);
    expect(p.x).toBe(100);
    expect(p.y).toBe(0);
    expect(meshLayerGeometry(newPoint({ x: 0, y: 0 }), 100, 30, 40).radius).toBe(50);
  });
});

describe("pattern-generator", () => {
  const base: PatternState = { kind: "dots", size: 20, thickness: 2, angle: 45, fg: "#000000", fgAlpha: 1, bg: "#ffffff" };

  it("generates dot CSS with background-size", () => {
    const css = patternCss(base);
    expect(css).toContain("radial-gradient(circle at center, #000000 2px, transparent 2.5px)");
    expect(css).toContain("background-size: 20px 20px;");
    expect(css).toContain("background-color: #ffffff;");
  });

  it("uses repeating gradients for stripes (no tile size)", () => {
    const css = patternCss({ ...base, kind: "stripes", thickness: 5 });
    expect(css).toContain("repeating-linear-gradient(45deg, #000000 0, #000000 5px, transparent 5px, transparent 20px)");
    expect(css).not.toContain("background-size");
  });

  it("includes background-position only when layers are offset", () => {
    expect(patternCss({ ...base, kind: "zigzag" })).toContain("background-position: -10px 0, -10px 0, 0 0, 0 0;");
    expect(patternCss({ ...base, kind: "checker" })).not.toContain("background-position");
  });

  it("produces a well-formed SVG for every pattern", () => {
    for (const k of PATTERN_KINDS) {
      const svg = patternSvg({ ...base, kind: k.value }, 100, 80);
      expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="80"')).toBe(true);
      expect(svg).toContain('<pattern id="p"');
      expect(svg.endsWith("</svg>")).toBe(true);
      expect(buildPattern({ ...base, kind: k.value }).layers.length).toBeGreaterThan(0);
    }
  });
});

describe("ascii-studio", () => {
  // 2×2 RGBA: black, white / white, black
  const buf = {
    width: 2,
    height: 2,
    data: new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255, 255, 255, 255, 255, 0, 0, 0, 255]),
  };

  it("maps dark pixels to the first char and light to the last", () => {
    const r = imageToAscii(buf, { columns: 2, charset: "#.", contrast: 0, brightness: 0, invert: false, charAspect: 1 });
    expect(r.columns).toBe(2);
    expect(r.rows).toBe(2);
    expect(r.lines).toEqual(["#.", ".#"]);
    expect(asciiText(r)).toBe("#.\n.#");
    expect(Array.from(r.colors.slice(0, 6))).toEqual([0, 0, 0, 255, 255, 255]);
  });

  it("inverts", () => {
    const r = imageToAscii(buf, { columns: 2, charset: "#.", contrast: 0, brightness: 0, invert: true, charAspect: 1 });
    expect(r.lines).toEqual([".#", "#."]);
  });

  it("averages cells when downsampling and corrects for character aspect", () => {
    const r = imageToAscii(buf, { columns: 1, charset: "@+ ", contrast: 0, brightness: 0, invert: false, charAspect: 1 });
    expect(r.lines).toEqual(["+"]); // mid grey
    expect(gridSize(200, 100, 100, 0.5)).toEqual({ cols: 100, rows: 25 });
  });

  it("treats transparent pixels as white", () => {
    const clear = { width: 1, height: 1, data: new Uint8ClampedArray([0, 0, 0, 0]) };
    expect(imageToAscii(clear, { columns: 1, charset: "#.", contrast: 0, brightness: 0, invert: false }).lines).toEqual(["."]);
  });

  it("applies brightness and contrast", () => {
    expect(adjust(128, 0, 0)).toBeCloseTo(128, 0);
    expect(adjust(100, 100, 0)).toBe(255);
    expect(adjust(200, 0, 100)).toBe(255);
    expect(charFor(0, ["a"])).toBe("a");
  });

  it("generates a sample image buffer", () => {
    const img = makeSampleImage(16, 8);
    expect(img.data.length).toBe(16 * 8 * 4);
  });
});

describe("background-studio", () => {
  it("emits animated gradient CSS with a reduced-motion guard", () => {
    const css = bgGradientCss(DEFAULT_BACKGROUND);
    expect(css).toContain("linear-gradient(120deg, #2433ff, #c8166a, #ff9f43, #12b5a5, #2433ff)");
    expect(css).toContain("@keyframes gradient-shift");
    expect(css).toContain("prefers-reduced-motion: reduce");
  });

  it("emits grid and noise CSS", () => {
    expect(gridCss({ ...DEFAULT_BACKGROUND, fade: false })).toContain("background-size: 32px 32px;");
    expect(noiseCss(DEFAULT_BACKGROUND)).toContain('url("data:image/svg+xml,');
  });

  it("uses HTML snippets for canvas modes", () => {
    const out = backgroundOutput({ ...DEFAULT_BACKGROUND, mode: "particles" });
    expect(out.kind).toBe("html");
    expect(out.code).toContain("prefers-reduced-motion");
    expect(out.code).toContain("visibilitychange");
    expect(backgroundOutput({ ...DEFAULT_BACKGROUND, mode: "light" }).kind).toBe("html");
  });

  it("is deterministic for a seed and wraps particles", () => {
    expect(meshPoints(3)).toEqual(meshPoints(3));
    const ps = createParticles(5, 1);
    stepParticles(ps, 100, 1000, 100, 100);
    for (const p of ps) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThan(1);
    }
  });
});

describe("cursor-playground", () => {
  it("easing is frame-rate independent and bounded", () => {
    expect(smoothingFactor(0, 1 / 60)).toBe(1);
    const one = smoothingFactor(0.8, 2 / 60);
    const two = 1 - (1 - smoothingFactor(0.8, 1 / 60)) ** 2;
    expect(one).toBeCloseTo(two, 10);
  });

  it("magnetic pull only inside reach", () => {
    expect(magneticOffset(10, 0, 50, 0.5)).toEqual({ x: 5, y: 0 });
    expect(magneticOffset(100, 0, 50, 0.5)).toEqual({ x: 0, y: 0 });
  });

  it("snippets respect reduced motion", () => {
    for (const effect of ["trail", "ring", "spotlight", "magnetic"] as const) {
      const s = cursorSnippet({ ...DEFAULT_CURSOR, effect });
      expect(s.js).toContain("prefers-reduced-motion: reduce");
      expect(s.html).toContain("cursor-area");
    }
  });
});

describe("colour maths", () => {
  it("computes WCAG contrast ratios", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#fff", "#000")).toBeCloseTo(21, 5);
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
    expect(contrastRatio("#123456", "#123456")).toBeCloseTo(1, 5);
  });
  it("rates contrast levels", () => {
    expect(wcagLevel(21)).toBe("AAA");
    expect(wcagLevel(5)).toBe("AA");
    expect(wcagLevel(3.2)).toBe("AA large");
    expect(wcagLevel(2)).toBe("Fail");
  });
  it("round-trips hex through hsl", () => {
    for (const hex of ["#2433ff", "#c8166a", "#0b7a52", "#ffffff", "#000000", "#808080"]) {
      expect(hslToHex(hexToHsl(hex))).toBe(hex);
    }
    expect(hexToHsl("#ff0000")).toEqual({ h: 0, s: 100, l: 50 });
    expect(normalizeHex("ABC")).toBe("#aabbcc");
    expect(normalizeHex("nope")).toBeNull();
  });
});

describe("palette generator", () => {
  it("uses the expected hue offsets per harmony", () => {
    expect(harmonyOffsets("complementary")).toContain(180);
    expect(harmonyOffsets("triadic")).toEqual(expect.arrayContaining([0, 120, 240]));
    expect(harmonyOffsets("split")).toEqual(expect.arrayContaining([0, 150, 210]));
    expect(harmonyOffsets("tetradic")).toEqual(expect.arrayContaining([0, 90, 180, 270]));
    expect(harmonyOffsets("analogous")).toEqual([-60, -30, 0, 30, 60]);
    expect(new Set(harmonyOffsets("monochrome"))).toEqual(new Set([0]));
  });
  it("generates 5 swatches whose hues follow the harmony", () => {
    const colors = generatePalette("#ff0000", "triadic");
    expect(colors).toHaveLength(5);
    expect(colors[0]).toBe("#ff0000");
    expect(Math.round(hexToHsl(colors[1]).h)).toBe(120);
    expect(Math.round(hexToHsl(colors[2]).h)).toBe(240);
  });
  it("describes contrast for each swatch", () => {
    const info = describeSwatch("#000000");
    expect(info.onWhite.ratio).toBe(21);
    expect(info.onWhite.level).toBe("AAA");
    expect(info.onBlack.level).toBe("Fail");
  });
  it("exports CSS variables, JSON and Tailwind theme", () => {
    const colors = ["#111111", "#222222"];
    expect(paletteCssVars(colors)).toBe(":root {\n  --palette-color-1: #111111;\n  --palette-color-2: #222222;\n}");
    expect(JSON.parse(paletteJson(colors, "analogous")).colors[1].hex).toBe("#222222");
    expect(paletteTailwind(colors)).toContain("@theme {\n  --color-palette-1: #111111;");
  });
});

describe("typography playground", () => {
  it("emits real font family names in CSS", () => {
    const css = typeCss(DEFAULT_TYPE);
    expect(css).toContain('font-family: "Bricolage Grotesque", system-ui, sans-serif;');
    expect(css).toContain("font-size: 72px;");
    expect(css).toContain("letter-spacing: -0.02em;");
  });
  it("adds prefixed background-clip for gradient text", () => {
    const decl = typeDeclarations({ ...DEFAULT_TYPE, effect: "gradient" });
    const props = decl.map(([p]) => p);
    expect(props).toContain("-webkit-background-clip");
    expect(props).toContain("background-clip");
    expect(toStyleObject(decl)).toHaveProperty("WebkitBackgroundClip", "text");
  });
});

describe("glass generator", () => {
  it("includes both backdrop-filter properties", () => {
    const css = glassCss(DEFAULT_GLASS);
    expect(css).toContain("-webkit-backdrop-filter: blur(16px) saturate(160%);");
    expect(css).toContain("\n  backdrop-filter: blur(16px) saturate(160%);");
    expect(css).toContain("background: rgba(255, 255, 255, 0.18);");
    expect(css).toContain("border-radius: 20px;");
  });
});

describe("radius generator", () => {
  it("collapses values using CSS shorthand rules", () => {
    expect(shortenQuad([10, 10, 10, 10])).toEqual([10]);
    expect(shortenQuad([10, 20, 10, 20])).toEqual([10, 20]);
    expect(shortenQuad([10, 20, 30, 20])).toEqual([10, 20, 30]);
    expect(shortenQuad([10, 20, 30, 40])).toEqual([10, 20, 30, 40]);
  });
  it("serialises the shortest valid border-radius", () => {
    expect(serializeRadius({ horizontal: [50, 50, 50, 50], vertical: [50, 50, 50, 50] })).toBe("50%");
    expect(serializeRadius({ horizontal: [30, 70, 70, 30], vertical: [30, 30, 70, 70] })).toBe("30% 70% 70% 30% / 30% 30% 70% 70%");
    expect(serializeRadius({ horizontal: [0, 50, 50, 50], vertical: [0, 50, 50, 50] })).toBe("0 50% 50%");
    expect(serializeRadiusLong({ horizontal: [1, 2, 3, 4], vertical: [5, 6, 7, 8] })).toBe("1% 2% 3% 4% / 5% 6% 7% 8%");
  });
  it("builds blobs whose opposite radii meet", () => {
    const b = blobFromSeeds([0.2, 0.9, 0, 0], [0.5, 0.1, 0, 0]);
    expect(b.horizontal[0] + b.horizontal[1]).toBe(100);
    expect(b.vertical[1] + b.vertical[2]).toBe(100);
  });
});

describe("timing-playground", () => {
  it("formats cubic-bezier with trimmed decimals", () => {
    expect(formatBezier([0.25, 0.1, 0.25, 1])).toBe("cubic-bezier(0.25, 0.1, 0.25, 1)");
    expect(formatBezier([0.123456, 1.5, 0.5, 0])).toBe("cubic-bezier(0.123, 1.5, 0.5, 0)");
  });
  it("clamps x to 0..1", () => {
    expect(formatBezier([-0.2, 0, 1.4, 1])).toBe("cubic-bezier(0, 0, 1, 1)");
  });
  it("maps exact keyword curves", () => {
    expect(timingFunction([0.25, 0.1, 0.25, 1])).toBe("ease");
    expect(timingFunction([0, 0, 1, 1])).toBe("linear");
    expect(timingFunction([0.34, 1.56, 0.64, 1])).toBe("cubic-bezier(0.34, 1.56, 0.64, 1)");
  });
  it("evaluates curves", () => {
    expect(evaluateBezier([0, 0, 1, 1], 0.3)).toBeCloseTo(0.3, 4);
    expect(evaluateBezier([0.42, 0, 0.58, 1], 0.5)).toBeCloseTo(0.5, 4);
  });
  it("writes a transition declaration", () => {
    expect(transitionCss({ bezier: [0.42, 0, 1, 1], duration: 300, delay: 50, property: "opacity", distance: 0 })).toContain(
      "transition: opacity 300ms ease-in 50ms;",
    );
  });
});

describe("transform-playground", () => {
  it("serialises identity as none", () => {
    expect(transformValue(IDENTITY)).toBe("none");
    expect(transformCss(IDENTITY)).toBe(".element {\n  transform: none;\n}");
  });
  it("omits identity functions and keeps order", () => {
    expect(transformValue({ ...IDENTITY, translateX: 10, rotateZ: 45, scaleX: 2, scaleY: 2 })).toBe("translate(10px, 0) rotate(45deg) scale(2)");
  });
  it("adds parent perspective for 3D", () => {
    const css = transformCss({ ...IDENTITY, rotateY: 30, originX: 0, originY: 0 });
    expect(css).toContain("perspective: 800px;");
    expect(css).toContain("transform: rotateY(30deg);");
    expect(css).toContain("transform-origin: left top;");
  });
});

describe("button-designer", () => {
  it("emits state selectors", () => {
    const css = buttonCss(DEFAULT_BUTTON);
    expect(css).toContain(".btn:hover {");
    expect(css).toContain(".btn:focus-visible {");
    expect(css).toContain(".btn:active {");
    expect(css).toContain("outline: 2px solid #2433ff;");
  });
  it("escapes the label in HTML", () => {
    expect(buttonHtml({ ...DEFAULT_BUTTON, label: "<b>Go</b>" })).toBe('<button type="button" class="btn">&lt;b&gt;Go&lt;/b&gt;</button>');
  });
  it("reports contrast", () => {
    const r = buttonContrast({ ...DEFAULT_BUTTON, bg: "#000000", text: "#ffffff", hoverBg: "#000000" });
    expect(r.ratio).toBeCloseTo(21, 5);
    expect(r.level).toBe("AAA");
  });
});

describe("layout-previewer", () => {
  it("accepts http and https", () => {
    expect(validatePreviewUrl("https://example.com")).toEqual({ ok: true, url: "https://example.com/" });
    expect(validatePreviewUrl("http://example.com/a?b=1")).toEqual({ ok: true, url: "http://example.com/a?b=1" });
  });
  it("adds https when the scheme is missing", () => {
    expect(validatePreviewUrl("example.com/page")).toEqual({ ok: true, url: "https://example.com/page" });
    expect(validatePreviewUrl("localhost:3000")).toEqual({ ok: true, url: "https://localhost:3000/" });
  });
  it("rejects unsafe or invalid input", () => {
    for (const bad of ["", "   ", "javascript:alert(1)", "data:text/html,<p>x</p>", "ftp://example.com", "file:///etc/passwd", "not a url", "https://user:pw@example.com"]) {
      expect(validatePreviewUrl(bad).ok).toBe(false);
    }
  });
  it("fits frames without upscaling", () => {
    expect(fitScale(1440, 900, 720, 900)).toBe(0.5);
    expect(fitScale(320, 568, 1000, 1000)).toBe(1);
  });
});
