/**
 * Source-text helpers for canvas entries whose generated code shares one
 * framework-free "mount" engine between the React and the HTML outputs.
 *
 * Engines are written as JavaScript with TypeScript annotations hidden in
 * comments, e.g. `function f(t/*: number*\/)`. `toTs` turns those into real
 * annotations for the .tsx file; `toJs` strips them for the HTML file.
 */

const ANNOTATION = /\/\*:\s*([\s\S]*?)\s*\*\//g;

export function toTs(src: string): string {
  return src.replace(ANNOTATION, ": $1");
}

export function toJs(src: string): string {
  return src.replace(ANNOTATION, "");
}

/** Declarations every engine body starts with. Requires `canvas` and `ctx` in scope. */
export const ENGINE_HEAD = `  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: 0, y: 0, active: false };
  let w = 1;
  let h = 1;`;

/**
 * Loop, sizing, visibility and pointer plumbing. Requires the engine to declare
 * `setup()` (called after every resize), `step(t, dt)` and `draw(t)`.
 * Ends the mount function with a cleanup return.
 */
export function engineTail(maxDpr: number, stillTime: number): string {
  return `  let raf = 0;
  let last = 0;
  let time = ${stillTime};
  let onScreen = true;
  function frame(dt/*: number*/) {
    step(time, dt);
    draw(time);
  }
  function tick(now/*: number*/) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    frame(dt);
    raf = requestAnimationFrame(tick);
  }
  function play() {
    if (reduced || raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  }
  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, ${maxDpr});
    w = Math.max(1, Math.round(r.width));
    h = Math.max(1, Math.round(r.height));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    setup();
    frame(0);
  }
  function move(e/*: PointerEvent*/) {
    const r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    pointer.active = true;
  }
  function leave() {
    pointer.active = false;
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(canvas);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerdown", move);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("pointercancel", leave);
  resize();
  play();
  return () => {
    pause();
    ro.disconnect();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerdown", move);
    canvas.removeEventListener("pointerleave", leave);
    canvas.removeEventListener("pointercancel", leave);
  };`;
}

/** Opening of a mount function: grabs a 2D context or returns a no-op cleanup. */
export function engineOpen(fnName: string, optionsType: string): string {
  return `function ${fnName}(canvas/*: HTMLCanvasElement*/, o/*: ${optionsType}*/)/*: () => void*/ {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;
${ENGINE_HEAD}`;
}

/** Plain JS helper that turns #rgb/#rrggbb into [r, g, b]. */
export const RGB_HELPER = `function hexRgb(hex/*: string*/)/*: [number, number, number]*/ {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}`;

/** Standard HTML page wrapper for a full-bleed canvas background. */
export function canvasPage(title: string, bg: string, extraCss: string, body: string, script: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<style>
  html, body { margin: 0; height: 100%; background: ${bg}; }
${extraCss}
</style>
</head>
<body>
${body}
<script>
(() => {
${script}
})();
</script>
</body>
</html>
`;
}
