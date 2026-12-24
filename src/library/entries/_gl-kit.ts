/**
 * Shared pieces for the WebGL shader backgrounds (server-safe, no React).
 *
 * A shader entry is described once as a `GlShader`: a GLSL body plus pure
 * functions that turn control values into shader parameters. The live preview
 * (src/library/previews/_gl.ts) feeds those parameters in as uniforms, so
 * controls update without recompiling. The generated React / HTML code bakes
 * the same parameters into the shader as `const` values, so the copied
 * component is fully self-contained.
 */
import type { ControlDef, ControlValues, GeneratedCode, LibraryEntry } from "@/types/catalog";
import { bool, color, defaultsOf, n, num, str } from "./_shared";

export type Vec3 = readonly [number, number, number];
export type GlValue = number | Vec3;

export interface GlShader {
  /** GLSL ES 1.00 code defining `void main()`. Parameters are UPPER_CASE identifiers. */
  body: string;
  /** Control values -> shader parameters (UPPER_CASE name -> float or vec3). */
  params: (values: ControlValues) => Record<string, GlValue>;
  /** Time multiplier applied on the JS side (so speed changes never jump). */
  speed: (values: ControlValues) => number;
  /** Whether the pointer bends the effect. */
  interactive: (values: ControlValues) => boolean;
  /** Shader time used for the first frame and the reduced-motion still. */
  stillTime: number;
  /** CSS background shown before the first frame and when WebGL is unavailable. */
  fallback: (values: ControlValues) => string;
  /** Upper bound on rendered pixels for costlier shaders. Default 2.4M. */
  pixelBudget?: number;
}

/* ------------------------------------------------------------ values */

/** "#rrggbb" / "#rgb" -> [0..1, 0..1, 0..1]. Input is already validated by `color()`. */
export function rgb(hex: string): Vec3 {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const v = parseInt(h, 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

/** Value readers that fall back to each control's own default. */
export function readers(controls: ControlDef[]) {
  const d = defaultsOf(controls);
  return {
    hex: (v: ControlValues, name: string) => color(v, name, d[name] as string),
    col: (v: ControlValues, name: string) => rgb(color(v, name, d[name] as string)),
    num: (v: ControlValues, name: string) => num(v, name, d[name] as number),
    on: (v: ControlValues, name: string) => bool(v, name, d[name] as boolean),
    sel: (v: ControlValues, name: string) => str(v, name, d[name] as string),
  };
}

/** CSS rgba() from a validated hex colour, for fallback gradients. */
export function cssRgba(hex: string, alpha: number): string {
  const [r, g, b] = rgb(hex);
  return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${n(alpha, 2)})`;
}

/** A GLSL float literal: always carries a decimal point. */
export function glFloat(value: number, digits = 4): string {
  const s = n(value, digits);
  return /[.e]/.test(s) ? s : `${s}.0`;
}

function glValue(v: GlValue): string {
  return typeof v === "number" ? glFloat(v) : `vec3(${glFloat(v[0], 3)}, ${glFloat(v[1], 3)}, ${glFloat(v[2], 3)})`;
}

/* ------------------------------------------------------------ GLSL */

export const GL_VERTEX = "attribute vec2 a_pos;\nvoid main() { gl_Position = vec4(a_pos, 0.0, 1.0); }";

/** Helpers every shader can use. Unused functions are dropped by the GLSL compiler. */
export const GLSL_COMMON = `uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_hover;

const float PI = 3.14159265;
const float TAU = 6.28318531;

vec2 centered(vec2 fc) { return (fc - 0.5 * u_resolution) / u_resolution.y; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

// Gradient noise, roughly -0.7..0.7
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec2 g00 = hash22(i) * 2.0 - 1.0;
  vec2 g10 = hash22(i + vec2(1.0, 0.0)) * 2.0 - 1.0;
  vec2 g01 = hash22(i + vec2(0.0, 1.0)) * 2.0 - 1.0;
  vec2 g11 = hash22(i + vec2(1.0, 1.0)) * 2.0 - 1.0;
  float a = dot(g00, f);
  float b = dot(g10, f - vec2(1.0, 0.0));
  float c = dot(g01, f - vec2(0.0, 1.0));
  float d = dot(g11, f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    s += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return s;
}

float fbm3(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 3; i++) {
    s += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return s;
}

vec3 toLinear(vec3 c) { return c * c; }
vec3 toGamma(vec3 c) { return sqrt(max(c, 0.0)); }

// Filmic curve (ACES fit) for HDR-ish light accumulation.
vec3 filmic(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

// Film grain plus a 1/255 dither that removes gradient banding.
vec3 finish(vec3 col, float grainAmount) {
  vec2 fc = gl_FragCoord.xy;
  float g = hash12(fc + fract(u_time * 0.731) * vec2(113.1, 71.7)) - 0.5;
  float d = hash12(fc * 1.37 + 17.0) - 0.5;
  col += g * grainAmount * 0.16;
  col += d / 255.0;
  return clamp(col, 0.0, 1.0);
}
`;

/** Full fragment source. "uniform" for the live preview, "const" for generated code. */
export function fragmentSource(shader: GlShader, values: ControlValues, mode: "uniform" | "const"): string {
  const params = shader.params(values);
  const decls = Object.entries(params)
    .map(([name, v]) => {
      const type = typeof v === "number" ? "float" : "vec3";
      return mode === "uniform" ? `uniform ${type} ${name};` : `const ${type} ${name} = ${glValue(v)};`;
    })
    .join("\n");
  return `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

${decls}

${GLSL_COMMON}
${shader.body.trim()}
`;
}

/* ------------------------------------------------------------ generated runtime */

/**
 * The runtime that ships inside generated code. Type annotations are written as
 * comment markers: `/*: T *\/` becomes `: T` and `/*as T*\/` becomes ` as T`
 * in TypeScript, and both disappear in the plain-JS HTML version.
 */
const RUNTIME = `function mountShader(host/*: HTMLElement*/, fragment/*: string*/, opts/*: ShaderOptions*/)/*: () => void*/ {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;z-index:0;display:block;width:100%;height:100%";
  const attrs/*: WebGLContextAttributes*/ = { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" };
  const gl = (canvas.getContext("webgl2", attrs) || canvas.getContext("webgl", attrs))/*as WebGLRenderingContext | null*/;
  // No WebGL: the host's CSS gradient stays visible.
  if (!gl) return () => {};
  host.prepend(canvas);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let program/*: WebGLProgram | null*/ = null;
  let buffer/*: WebGLBuffer | null*/ = null;
  let uTime/*: WebGLUniformLocation | null*/ = null;
  let uRes/*: WebGLUniformLocation | null*/ = null;
  let uPointer/*: WebGLUniformLocation | null*/ = null;
  let uHover/*: WebGLUniformLocation | null*/ = null;
  let lost = false;

  const compile = (type/*: number*/, source/*: string*/) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };
  const init = () => {
    const vs = compile(gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl.FRAGMENT_SHADER, fragment);
    const p = gl.createProgram();
    if (!vs || !fs || !p) return false;
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.warn(gl.getProgramInfoLog(p));
      gl.deleteProgram(p);
      return false;
    }
    program = p;
    gl.useProgram(p);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(p, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    uTime = gl.getUniformLocation(p, "u_time");
    uRes = gl.getUniformLocation(p, "u_resolution");
    uPointer = gl.getUniformLocation(p, "u_pointer");
    uHover = gl.getUniformLocation(p, "u_hover");
    return true;
  };
  if (!init()) {
    canvas.remove();
    return () => {};
  }

  let time = opts.stillTime;
  let last = 0;
  let raf = 0;
  let onScreen = true;
  const target = { x: 0, y: 0, on: 0 };
  const pointer = { x: 0, y: 0, on: 0 };

  const draw = () => {
    if (lost || !program) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(uTime, time);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform2f(uPointer, pointer.x, pointer.y);
    gl.uniform1f(uHover, pointer.on);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const tick = (now/*: number*/) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    time += dt * opts.speed;
    const k = 1 - Math.exp(-dt * 5);
    pointer.x += (target.x - pointer.x) * k;
    pointer.y += (target.y - pointer.y) * k;
    pointer.on += (target.on - pointer.on) * k;
    draw();
    raf = requestAnimationFrame(tick);
  };
  const play = () => {
    if (reduced || raf || lost || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  };
  const pause = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const resize = () => {
    const r = host.getBoundingClientRect();
    const w = Math.max(1, r.width);
    const h = Math.max(1, r.height);
    // DPR capped at 2, and at a pixel budget so huge screens stay smooth.
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(opts.pixelBudget / (w * h)));
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    draw();
  };
  const onMove = (e/*: PointerEvent*/) => {
    const r = host.getBoundingClientRect();
    target.x = (e.clientX - r.left - r.width / 2) / r.height;
    target.y = (r.height / 2 - (e.clientY - r.top)) / r.height;
    target.on = 1;
  };
  const onLeave = () => {
    target.on = 0;
  };
  const onLost = (e/*: Event*/) => {
    e.preventDefault();
    lost = true;
    pause();
  };
  const onRestored = () => {
    lost = false;
    if (init()) {
      resize();
      play();
    }
  };
  const onVisibility = () => (document.hidden ? pause() : play());

  const ro = new ResizeObserver(resize);
  ro.observe(host);
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(host);
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  if (opts.interactive && !reduced) {
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerdown", onMove);
    host.addEventListener("pointerleave", onLeave);
  }
  resize();
  play();

  return () => {
    pause();
    ro.disconnect();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("webglcontextlost", onLost);
    canvas.removeEventListener("webglcontextrestored", onRestored);
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerdown", onMove);
    host.removeEventListener("pointerleave", onLeave);
    if (!lost) {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    }
    // Free the GPU context right away instead of waiting for garbage collection.
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.remove();
  };
}`;

function runtime(ts: boolean): string {
  return RUNTIME.replace(/\/\*:\s*([^*]+?)\s*\*\//g, (_m, t: string) => (ts ? `: ${t}` : "")).replace(
    /\/\*as\s+([^*]+?)\s*\*\//g,
    (_m, t: string) => (ts ? ` as ${t}` : ""),
  );
}

/* ------------------------------------------------------------ generate */

export interface GlGenerateSpec {
  key: string;
  component: string;
  title: string;
  shader: GlShader;
}

export function glGenerate(spec: GlGenerateSpec, values: ControlValues): GeneratedCode {
  const { shader } = spec;
  const fragment = fragmentSource(shader, values, "const");
  const speed = n(shader.speed(values));
  const interactive = shader.interactive(values);
  const fallback = shader.fallback(values);
  const budget = shader.pixelBudget ?? 2_400_000;
  const stillTime = n(shader.stillTime);

  const react = `"use client";

import { useEffect, useRef, type ReactNode } from "react";

/*
 * ${spec.title}: a single full-screen WebGL fragment shader, no dependencies.
 * Colours and tuning are baked into the shader constants below; edit them freely.
 */

const VERTEX = ${JSON.stringify(GL_VERTEX)};

const FRAGMENT = \`${fragment}\`;

interface ShaderOptions {
  speed: number;
  interactive: boolean;
  stillTime: number;
  pixelBudget: number;
}

export interface ${spec.component}Props {
  className?: string;
  /** Animation speed multiplier. 0 freezes the motion. */
  speed?: number;
  /** Let the pointer bend the effect. */
  interactive?: boolean;
  /** Content rendered above the background. */
  children?: ReactNode;
}

export function ${spec.component}({ className, speed = ${speed}, interactive = ${interactive}, children }: ${spec.component}Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    return mountShader(host, FRAGMENT, { speed, interactive, stillTime: ${stillTime}, pixelBudget: ${budget} });
  }, [speed, interactive]);

  return (
    <div ref={ref} className={className} style={{ position: "relative", overflow: "hidden", isolation: "isolate", background: ${JSON.stringify(fallback)} }}>
      {children ? <div style={{ position: "relative", zIndex: 1, height: "100%" }}>{children}</div> : null}
    </div>
  );
}

${runtime(true)}
`;

  const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${spec.title}</title>
<style>
  html, body { margin: 0; height: 100%; }
  .dl-${spec.key} { position: relative; height: 100%; overflow: hidden; isolation: isolate; background: ${fallback}; }
</style>
</head>
<body>
<div class="dl-${spec.key}"></div>
<script>
(() => {
  const VERTEX = ${JSON.stringify(GL_VERTEX)};
  const FRAGMENT = \`${fragment}\`;
  ${runtime(false).replace(/\n/g, "\n  ")}
  mountShader(document.querySelector(".dl-${spec.key}"), FRAGMENT, { speed: ${speed}, interactive: ${interactive}, stillTime: ${stillTime}, pixelBudget: ${budget} });
})();
</script>
</body>
</html>
`;
  return { react, html: htmlOut };
}

/* ------------------------------------------------------------ entry factory */

export type GlEntrySpec = Omit<LibraryEntry, "generate" | "group" | "dependencies" | "install" | "usage" | "browserNotes"> & {
  component: string;
  shader: GlShader;
  usage?: string;
};

export function glEntry(spec: GlEntrySpec): LibraryEntry {
  const { component, shader, usage, ...meta } = spec;
  // Sanity: defaults must produce a full parameter set.
  shader.params(defaultsOf(meta.controls as ControlDef[]));
  return {
    ...meta,
    group: "background",
    generate: (values) => glGenerate({ key: meta.key, component, title: meta.name, shader }, values),
    dependencies: [],
    install: [
      `Copy ${meta.key}.tsx into your components folder.`,
      `Render <${component} /> on a positioned element with a height, and put your content inside it as children.`,
    ],
    usage:
      usage ??
      `<${component} className="h-screen w-full">\n  <YourHeroContent />\n</${component}>`,
    browserNotes:
      "Single-pass WebGL fragment shader (WebGL2 with WebGL1 fallback). DPR is capped at 2 with a pixel budget, rendering pauses off screen and in hidden tabs, and a CSS gradient shows if WebGL is unavailable.",
  };
}

/** Shared accessibility note for shader backgrounds. */
export const GL_ACCESSIBILITY =
  "The canvas is decorative (aria-hidden) and sits behind your content. With prefers-reduced-motion the shader renders a single composed still frame and ignores the pointer. Keep text on top at WCAG contrast; a scrim or frosted panel helps over bright areas.";
