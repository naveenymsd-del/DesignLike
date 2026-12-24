/**
 * WebGL runtime for shader-background previews (dependency-free).
 * Not a component module: previews import `useShaderBackground` from their own
 * "use client" files.
 *
 * - WebGL2 first, WebGL1 fallback; one full-screen triangle, one fragment shader.
 * - The canvas is created inside the effect, so every mount (including React
 *   Strict Mode's double mount) gets a fresh context, and the context is lost
 *   explicitly on unmount (WEBGL_lose_context) to free the GPU slot right away.
 * - The host element carries a CSS gradient: it shows before the first frame and
 *   whenever WebGL is unavailable, so the preview is never a blank box.
 * - DPR capped (1.25 on cards, 2 on stage) plus a pixel budget; paused off
 *   screen and in hidden tabs; prefers-reduced-motion renders one still frame.
 */
import { useEffect, useMemo, useRef } from "react";
import type { ControlValues } from "@/types/catalog";
import { fragmentSource, GL_VERTEX, type GlShader, type GlValue } from "../entries/_gl-kit";
import { useReducedMotion } from "./_runtime";

interface Live {
  params: Record<string, GlValue>;
  speed: number;
  interactive: boolean;
}

interface Handle {
  redraw: () => void;
}

/** Mounts `shader` into the returned ref's element. Give that element a size and `fallback` background. */
export function useShaderBackground(shader: GlShader, values: ControlValues, mode: "card" | "stage") {
  const hostRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const live = useRef<Live>({ params: {}, speed: 1, interactive: false });
  const handle = useRef<Handle | null>(null);
  // The uniform declarations depend only on the shader, never on the values.
  const fragment = useMemo(() => fragmentSource(shader, {}, "uniform"), [shader]);

  const params = shader.params(values);
  const speed = shader.speed(values);
  const interactive = shader.interactive(values) && mode === "stage";

  // Control changes update uniforms in place: no recompiles, no restarts.
  useEffect(() => {
    live.current = { params, speed, interactive };
    handle.current?.redraw();
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const cleanup = mountPreview(host, fragment, live, {
      maxDpr: mode === "card" ? 1.25 : 2,
      pixelBudget: Math.min(shader.pixelBudget ?? 2_400_000, mode === "card" ? 600_000 : 2_400_000),
      stillTime: shader.stillTime,
      reduced,
    });
    handle.current = cleanup.handle;
    return () => {
      handle.current = null;
      cleanup.stop();
    };
  }, [fragment, mode, reduced, shader]);

  return hostRef;
}

interface MountOptions {
  maxDpr: number;
  pixelBudget: number;
  stillTime: number;
  reduced: boolean;
}

function mountPreview(host: HTMLElement, fragment: string, live: { current: Live }, opts: MountOptions): { handle: Handle; stop: () => void } {
  const noop = { handle: { redraw: () => {} }, stop: () => {} };
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;display:block;width:100%;height:100%";
  const attrs: WebGLContextAttributes = { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" };
  const gl = (canvas.getContext("webgl2", attrs) ?? canvas.getContext("webgl", attrs)) as WebGLRenderingContext | null;
  if (!gl) return noop;
  host.prepend(canvas);

  let program: WebGLProgram | null = null;
  let buffer: WebGLBuffer | null = null;
  let locations = new Map<string, WebGLUniformLocation | null>();
  let lost = false;

  const compile = (type: number, source: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn("[shader]", gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };
  const init = () => {
    const vs = compile(gl.VERTEX_SHADER, GL_VERTEX);
    const fs = compile(gl.FRAGMENT_SHADER, fragment);
    const p = gl.createProgram();
    if (!vs || !fs || !p) return false;
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.warn("[shader]", gl.getProgramInfoLog(p));
      gl.deleteProgram(p);
      return false;
    }
    program = p;
    locations = new Map();
    gl.useProgram(p);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(p, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    return true;
  };
  if (!init()) {
    canvas.remove();
    return noop;
  }

  const uniform = (name: string) => {
    if (!locations.has(name)) locations.set(name, program ? gl.getUniformLocation(program, name) : null);
    return locations.get(name) ?? null;
  };

  let time = opts.stillTime;
  let last = 0;
  let raf = 0;
  let onScreen = true;
  const target = { x: 0, y: 0, on: 0 };
  const pointer = { x: 0, y: 0, on: 0 };

  const draw = () => {
    if (lost || !program) return;
    const { params, interactive } = live.current;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(uniform("u_time"), time);
    gl.uniform2f(uniform("u_resolution"), canvas.width, canvas.height);
    gl.uniform2f(uniform("u_pointer"), pointer.x, pointer.y);
    gl.uniform1f(uniform("u_hover"), interactive ? pointer.on : 0);
    for (const name in params) {
      const v = params[name];
      if (typeof v === "number") gl.uniform1f(uniform(name), v);
      else gl.uniform3f(uniform(name), v[0], v[1], v[2]);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    time += dt * live.current.speed;
    const k = 1 - Math.exp(-dt * 5);
    pointer.x += (target.x - pointer.x) * k;
    pointer.y += (target.y - pointer.y) * k;
    pointer.on += (target.on - pointer.on) * k;
    draw();
    raf = requestAnimationFrame(tick);
  };
  const play = () => {
    if (opts.reduced || raf || lost || !onScreen || document.hidden) return;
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
    const dpr = Math.min(window.devicePixelRatio || 1, opts.maxDpr, Math.sqrt(opts.pixelBudget / (w * h)));
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    draw();
  };
  const onMove = (e: PointerEvent) => {
    if (opts.reduced) return;
    const r = host.getBoundingClientRect();
    target.x = (e.clientX - r.left - r.width / 2) / r.height;
    target.y = (r.height / 2 - (e.clientY - r.top)) / r.height;
    target.on = 1;
  };
  const onLeave = () => {
    target.on = 0;
  };
  const onLost = (e: Event) => {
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
  host.addEventListener("pointermove", onMove);
  host.addEventListener("pointerdown", onMove);
  host.addEventListener("pointerleave", onLeave);
  resize();
  play();

  return {
    handle: {
      redraw: () => {
        if (!raf) draw();
      },
    },
    stop: () => {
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
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    },
  };
}
