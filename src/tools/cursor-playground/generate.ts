import { rgba } from "../_kit/color";

export type CursorEffect = "trail" | "ring" | "spotlight" | "magnetic";

export interface CursorState {
  effect: CursorEffect;
  color: string;
  size: number; // dot diameter px
  smoothing: number; // 0 = instant, 0.95 = very lazy
  trailLength: number; // dots in the trail
  ringSize: number; // ring diameter px
  spotlightRadius: number; // px
  dim: number; // 0-1 darkness outside the spotlight
  strength: number; // 0-1 magnetic pull
  magnetRadius: number; // px from the button edge where the pull starts
  hideCursor: boolean;
}

export const DEFAULT_CURSOR: CursorState = {
  effect: "ring",
  color: "#2433ff",
  size: 10,
  smoothing: 0.82,
  trailLength: 8,
  ringSize: 40,
  spotlightRadius: 160,
  dim: 0.72,
  strength: 0.35,
  magnetRadius: 80,
  hideCursor: true,
};

export const CURSOR_PRESETS: ReadonlyArray<{ name: string; value: Partial<CursorState> }> = [
  { name: "Comet trail", value: { effect: "trail", color: "#c8166a", size: 14, trailLength: 12, smoothing: 0.7 } },
  { name: "Lazy ring", value: { effect: "ring", color: "#2433ff", size: 8, ringSize: 44, smoothing: 0.88 } },
  { name: "Tight ring", value: { effect: "ring", color: "#141620", size: 6, ringSize: 28, smoothing: 0.6 } },
  { name: "Torch", value: { effect: "spotlight", color: "#0d0f1e", spotlightRadius: 140, dim: 0.85, smoothing: 0.8 } },
  { name: "Strong magnet", value: { effect: "magnetic", strength: 0.55, magnetRadius: 110, smoothing: 0.75 } },
];

/** Frame-rate independent easing factor: fraction of the remaining distance to cover this frame. */
export function smoothingFactor(smoothing: number, dt: number): number {
  const s = Math.min(0.99, Math.max(0, smoothing));
  return 1 - Math.pow(s, dt * 60);
}

/**
 * Magnetic pull for a pointer at (dx, dy) from the element's centre.
 * Inside `reach` px the element moves `strength` of the way towards the pointer.
 */
export function magneticOffset(dx: number, dy: number, reach: number, strength: number): { x: number; y: number } {
  if (Math.hypot(dx, dy) > reach) return { x: 0, y: 0 };
  return { x: dx * strength, y: dy * strength };
}

export function spotlightBackground(x: number, y: number, radius: number, color: string, dim: number): string {
  return `radial-gradient(circle ${radius}px at ${Math.round(x)}px ${Math.round(y)}px, transparent 0%, ${rgba(color, dim)} 100%)`;
}

export interface CursorSnippet {
  html: string;
  css: string;
  js: string;
}

const AREA_CSS = (hide: boolean) => `.cursor-area {
  position: relative;
  overflow: hidden;${hide ? "\n  cursor: none;" : ""}
}`;

const JS_HEAD = (smoothing: number) => `(() => {
  const area = document.querySelector(".cursor-area");
  if (!area) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const SMOOTHING = ${smoothing};
  let tx = 0, ty = 0, raf = 0, last = 0;
  const ease = (dt) => (reduce.matches ? 1 : 1 - Math.pow(SMOOTHING, dt * 60));
  function start() {
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }`;

const JS_POINTER = `
  area.addEventListener("pointermove", (e) => {
    const r = area.getBoundingClientRect();
    tx = e.clientX - r.left; ty = e.clientY - r.top;
    area.classList.add("is-active");
    start();
  });
  area.addEventListener("pointerleave", () => area.classList.remove("is-active"));`;

export function cursorSnippet(s: CursorState): CursorSnippet {
  const half = s.size / 2;
  const dotCss = `.cursor-dot {
  position: absolute;
  left: 0;
  top: 0;
  width: ${s.size}px;
  height: ${s.size}px;
  margin: -${half}px 0 0 -${half}px;
  border-radius: 50%;
  background: ${s.color};
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s;
  will-change: transform;
}
.cursor-area.is-active .cursor-dot,
.cursor-area.is-active .cursor-ring { opacity: 1; }`;

  switch (s.effect) {
    case "trail":
      return {
        html: `<div class="cursor-area">\n  <!-- your content -->\n</div>`,
        css: `${AREA_CSS(s.hideCursor)}\n\n${dotCss}`,
        js: `${JS_HEAD(s.smoothing)}
  const COUNT = reduce.matches ? 1 : ${s.trailLength};
  const dots = Array.from({ length: COUNT }, (_, i) => {
    const d = document.createElement("span");
    d.className = "cursor-dot";
    d.setAttribute("aria-hidden", "true");
    d.style.scale = String(1 - (i / COUNT) * 0.7);
    area.append(d);
    return { el: d, x: 0, y: 0 };
  });
  function tick(t) {
    const k = ease(Math.min(0.1, (t - last) / 1000)); last = t;
    let moving = false;
    dots.forEach((d, i) => {
      const lead = i === 0 ? { x: tx, y: ty } : dots[i - 1];
      d.x += (lead.x - d.x) * k; d.y += (lead.y - d.y) * k;
      if (Math.abs(lead.x - d.x) + Math.abs(lead.y - d.y) > 0.1) moving = true;
      d.el.style.transform = "translate(" + d.x + "px," + d.y + "px)";
    });
    raf = moving ? requestAnimationFrame(tick) : 0;
  }${JS_POINTER}
})();`,
      };
    case "ring": {
      const rh = s.ringSize / 2;
      return {
        html: `<div class="cursor-area">\n  <!-- your content -->\n  <span class="cursor-dot" aria-hidden="true"></span>\n  <span class="cursor-ring" aria-hidden="true"></span>\n</div>`,
        css: `${AREA_CSS(s.hideCursor)}

${dotCss}
.cursor-ring {
  position: absolute;
  left: 0;
  top: 0;
  width: ${s.ringSize}px;
  height: ${s.ringSize}px;
  margin: -${rh}px 0 0 -${rh}px;
  border: 2px solid ${s.color};
  border-radius: 50%;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s;
  will-change: transform;
}`,
        js: `${JS_HEAD(s.smoothing)}
  const dot = area.querySelector(".cursor-dot");
  const ring = area.querySelector(".cursor-ring");
  let rx = 0, ry = 0;
  function tick(t) {
    const k = ease(Math.min(0.1, (t - last) / 1000)); last = t;
    rx += (tx - rx) * k; ry += (ty - ry) * k;
    dot.style.transform = "translate(" + tx + "px," + ty + "px)";
    ring.style.transform = "translate(" + rx + "px," + ry + "px)";
    raf = Math.abs(tx - rx) + Math.abs(ty - ry) > 0.1 ? requestAnimationFrame(tick) : 0;
  }${JS_POINTER}
})();`,
      };
    }
    case "spotlight":
      return {
        html: `<div class="cursor-area">\n  <!-- your content -->\n  <div class="cursor-spotlight" aria-hidden="true"></div>\n</div>`,
        css: `${AREA_CSS(false)}

.cursor-spotlight {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: ${spotlightBackground(0, 0, s.spotlightRadius, s.color, s.dim).replace("at 0px 0px", "at var(--x, 50%) var(--y, 50%)")};
}`,
        js: `${JS_HEAD(s.smoothing)}
  const spot = area.querySelector(".cursor-spotlight");
  let x = area.clientWidth / 2, y = area.clientHeight / 2;
  function tick(t) {
    const k = ease(Math.min(0.1, (t - last) / 1000)); last = t;
    x += (tx - x) * k; y += (ty - y) * k;
    spot.style.setProperty("--x", x + "px");
    spot.style.setProperty("--y", y + "px");
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(tick) : 0;
  }${JS_POINTER}
})();`,
      };
    case "magnetic":
      return {
        html: `<div class="cursor-area">\n  <button type="button" class="magnetic">Hover me</button>\n</div>`,
        css: `${AREA_CSS(false)}

.magnetic {
  will-change: transform;
}`,
        js: `${JS_HEAD(s.smoothing)}
  const STRENGTH = ${s.strength}, REACH = ${s.magnetRadius};
  const btn = area.querySelector(".magnetic");
  let mx = 0, my = 0, gx = 0, gy = 0;
  function tick(t) {
    const k = ease(Math.min(0.1, (t - last) / 1000)); last = t;
    mx += (gx - mx) * k; my += (gy - my) * k;
    btn.style.transform = "translate(" + mx + "px," + my + "px)";
    raf = Math.abs(gx - mx) + Math.abs(gy - my) > 0.1 ? requestAnimationFrame(tick) : 0;
  }
  area.addEventListener("pointermove", (e) => {
    const b = btn.getBoundingClientRect();
    const dx = e.clientX - (b.left + b.width / 2 - mx), dy = e.clientY - (b.top + b.height / 2 - my);
    const near = Math.hypot(dx, dy) < REACH + Math.max(b.width, b.height) / 2;
    gx = near ? dx * STRENGTH : 0; gy = near ? dy * STRENGTH : 0;
    start();
  });
  area.addEventListener("pointerleave", () => { gx = 0; gy = 0; start(); });
})();`,
      };
  }
}
