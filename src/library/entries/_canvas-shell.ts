/**
 * Code generator for self-contained Canvas 2D components (server-safe, no React).
 *
 * `setup` and `helpers` are written once in a JS/TS subset and emitted twice:
 * type annotations are written as comment markers like `t/*:number*\/`, which
 * become `t: number` in the React (.tsx) output and disappear in the HTML (.js).
 * `setup` runs inside the effect / IIFE with `canvas`, `ctx`, `w`, `h`,
 * `reduced` (and `pointer` when enabled) in scope, and must define
 * `function draw(t)`. It may define `function onResize()`.
 */

export interface ShellProp {
  name: string;
  /** TypeScript type, e.g. "number" or "string". */
  type: string;
  /** Code literal for the default value. */
  value: string;
  doc?: string;
}

export interface CanvasShellSpec {
  component: string;
  title: string;
  /** CSS class used by the HTML version. */
  cssClass: string;
  props: ShellProp[];
  helpers?: string;
  setup: string;
  hasResize?: boolean;
  pointer?: boolean;
  /** Time (s) used for the reduced-motion still frame and the first frame. */
  stillTime: number;
  background: string;
}

function types(code: string, keep: boolean): string {
  return code.replace(/\/\*:\s*([^*]+?)\s*\*\//g, (_m, t: string) => (keep ? `: ${t}` : ""));
}

function indent(code: string, spaces: number): string {
  const pad = " ".repeat(spaces);
  const lines = code.replace(/^\n+|\s+$/g, "").split("\n");
  const min = Math.min(...lines.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length));
  return lines.map((l) => (l.trim() ? pad + l.slice(min) : "")).join("\n");
}

function loopCore(spec: CanvasShellSpec, ts: boolean, pad: number): string {
  const p = " ".repeat(pad);
  const n = ts ? ": number" : "";
  const pe = ts ? ": PointerEvent" : "";
  const lines = [
    `let raf = 0;`,
    `let time = ${spec.stillTime};`,
    `let last = 0;`,
    `let onScreen = true;`,
    `const tick = (now${n}) => {`,
    `  time += last ? Math.min(0.05, (now - last) / 1000) : 0;`,
    `  last = now;`,
    `  draw(time);`,
    `  raf = requestAnimationFrame(tick);`,
    `};`,
    `const play = () => {`,
    `  if (reduced || raf || !onScreen || document.hidden) return;`,
    `  last = 0;`,
    `  raf = requestAnimationFrame(tick);`,
    `};`,
    `const pause = () => {`,
    `  cancelAnimationFrame(raf);`,
    `  raf = 0;`,
    `};`,
    `const resize = () => {`,
    `  const rect = canvas.getBoundingClientRect();`,
    `  const dpr = Math.min(window.devicePixelRatio || 1, 2);`,
    `  w = Math.max(1, rect.width);`,
    `  h = Math.max(1, rect.height);`,
    `  canvas.width = Math.round(w * dpr);`,
    `  canvas.height = Math.round(h * dpr);`,
    `  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);`,
    ...(spec.hasResize ? [`  onResize();`] : []),
    `  draw(time);`,
    `};`,
    ...(spec.pointer
      ? [
          `const onMove = (e${pe}) => {`,
          `  const r = canvas.getBoundingClientRect();`,
          `  pointer.x = e.clientX - r.left;`,
          `  pointer.y = e.clientY - r.top;`,
          `  pointer.active = true;`,
          `  if (!raf) draw(time);`,
          `};`,
          `const onLeave = () => {`,
          `  pointer.active = false;`,
          `  if (!raf) draw(time);`,
          `};`,
          `canvas.addEventListener("pointermove", onMove);`,
          `canvas.addEventListener("pointerdown", onMove);`,
          `canvas.addEventListener("pointerleave", onLeave);`,
          `canvas.addEventListener("pointercancel", onLeave);`,
        ]
      : []),
    `const ro = new ResizeObserver(resize);`,
    `ro.observe(canvas);`,
    `const io = new IntersectionObserver(([e]) => {`,
    `  onScreen = e.isIntersecting;`,
    `  if (onScreen) play();`,
    `  else pause();`,
    `});`,
    `io.observe(canvas);`,
    `const onVisibility = () => (document.hidden ? pause() : play());`,
    `document.addEventListener("visibilitychange", onVisibility);`,
    `resize();`,
    `play();`,
  ];
  return lines.map((l) => p + l).join("\n");
}

export function canvasReact(spec: CanvasShellSpec): string {
  const propNames = spec.props.map((x) => x.name);
  const iface = spec.props.map((x) => `${x.doc ? `  /** ${x.doc} */\n` : ""}  ${x.name}?: ${x.type};`).join("\n");
  const defaults = spec.props.map((x) => `  ${x.name} = ${x.value},`).join("\n");
  const helpers = spec.helpers ? `\n${types(spec.helpers.trim(), true)}\n` : "";
  return `"use client";

import { useEffect, useRef } from "react";
${helpers}
export interface ${spec.component}Props {
${iface}
  className?: string;
}

export function ${spec.component}({
${defaults}
  className,
}: ${spec.component}Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = ref.current;
    const context = el?.getContext("2d");
    if (!el || !context) return;
    // Typed, non-null aliases so hoisted function declarations below see them narrowed.
    const canvas: HTMLCanvasElement = el;
    const ctx: CanvasRenderingContext2D = context;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 1;
    let h = 1;
${spec.pointer ? "    const pointer = { x: 0, y: 0, active: false };\n" : ""}
${indent(types(spec.setup, true), 4)}

${loopCore(spec, true, 4)}
    return () => {
      pause();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);${
        spec.pointer
          ? `
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointercancel", onLeave);`
          : ""
      }
    };
  }, [${propNames.join(", ")}]);

  return (
    <div className={className} style={{ position: "relative", overflow: "hidden", background: "${spec.background}" }}>
      <canvas
        ref={ref}
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block"${spec.pointer ? ', touchAction: "pan-y"' : ""} }}
      />
    </div>
  );
}
`;
}

export function canvasHtml(spec: CanvasShellSpec): string {
  const consts = spec.props.map((x) => `  const ${x.name} = ${x.value};`).join("\n");
  const helpers = spec.helpers ? indent(types(spec.helpers, false), 2) + "\n" : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${spec.title}</title>
<style>
  html, body { margin: 0; height: 100%; background: ${spec.background}; }
  .${spec.cssClass} { position: relative; height: 100%; overflow: hidden; background: ${spec.background}; }
  .${spec.cssClass} canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block;${spec.pointer ? " touch-action: pan-y;" : ""} }
</style>
</head>
<body>
<div class="${spec.cssClass}"><canvas aria-hidden="true"></canvas></div>
<script>
(() => {
${consts}
  const canvas = document.querySelector(".${spec.cssClass} canvas");
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 1, h = 1;
${spec.pointer ? "  const pointer = { x: 0, y: 0, active: false };\n" : ""}${helpers}
${indent(types(spec.setup, false), 2)}

${loopCore(spec, false, 2)}
})();
</script>
</body>
</html>
`;
}
