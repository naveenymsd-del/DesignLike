/**
 * Small DOM, media and motion helpers shared by the glass 3D hero engines.
 *
 * Every top-level declaration here is copied verbatim into the generated code
 * of the engines that import it (see ../sync-sources.mjs), so keep each one
 * self-contained, framework-free and safe to import on the server (no DOM
 * access at module scope).
 */

/** Escapes text for HTML element content and attribute values. */
export function esc(value: string): string {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Accepts http(s), root-relative, relative and data:image URLs only; anything else becomes "". */
export function safeUrl(value: string): string {
  const v = String(value || "").trim();
  if (!v) return "";
  if (/^(https?:\/\/|\/|\.\.?\/|data:image\/(png|jpe?g|webp|avif|gif);)/i.test(v) && !/[\s"'<>`]/.test(v)) return v;
  return "";
}

/** Parses #rgb or #rrggbb into [r, g, b] (0-255). */
export function hexRgb(hex: string): [number, number, number] {
  let h = String(hex).replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const v = parseInt(h, 16) || 0;
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

/** rgba() string from a hex colour. */
export function alpha(hex: string, a: number): string {
  const [r, g, b] = hexRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

/** Mixes two hex colours (t = 0 gives a) and returns #rrggbb. */
export function mixHex(a: string, b: string, t: number): string {
  const pa = hexRgb(a);
  const pb = hexRgb(b);
  return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

/** Deterministic pseudo-random numbers in [0, 1) from a seed (mulberry32). */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A damped spring towards `target`. Call step(dt) each frame. */
export interface Spring {
  x: number;
  v: number;
  target: number;
  step: (dt: number) => number;
}
export function spring(initial: number, stiffness: number, damping: number): Spring {
  const s: Spring = {
    x: initial,
    v: 0,
    target: initial,
    step(dt: number) {
      const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        const a = (s.target - s.x) * stiffness - s.v * damping;
        s.v += a * h;
        s.x += s.v * h;
      }
      return s.x;
    },
  };
  return s;
}

/** true when the visitor asked the OS for reduced motion. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Runs frame(time, dt) on requestAnimationFrame while `target` is on screen and
 * the tab is visible. With `still` it draws one frame at `stillTime` and stops;
 * `wake()` draws a single frame even while paused (useful after input).
 */
export interface FrameLoop {
  stop: () => void;
  wake: () => void;
}
export function frameLoop(target: Element, frame: (time: number, dt: number) => void, still: boolean, stillTime: number): FrameLoop {
  let raf = 0;
  let last = 0;
  let time = still ? stillTime : 0;
  let onScreen = true;
  let stopped = false;
  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    frame(time, dt);
    raf = requestAnimationFrame(tick);
  };
  const play = () => {
    if (stopped || still || raf || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  };
  const pause = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) play();
    else pause();
  });
  io.observe(target);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  frame(time, 0);
  play();
  return {
    stop() {
      stopped = true;
      pause();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    },
    wake() {
      if (!raf && !stopped) frame(time, 0);
    },
  };
}

/**
 * Ratio between the element's on-screen size and its layout size. It is below 1
 * when an ancestor is scaled down with a CSS transform (gallery thumbnails), so
 * canvases can render fewer pixels there.
 */
export function screenScale(el: HTMLElement): number {
  const w = el.offsetWidth;
  return w ? Math.min(1, el.getBoundingClientRect().width / w) || 1 : 1;
}

/** Sizes a 2D canvas to its CSS box with a capped pixel ratio; returns layout size and the scale to draw with. */
export function sizeCanvas(canvas: HTMLCanvasElement, maxDpr: number): { w: number; h: number; k: number } {
  const w = Math.max(1, canvas.offsetWidth);
  const h = Math.max(1, canvas.offsetHeight);
  const k = Math.min(window.devicePixelRatio || 1, maxDpr) * screenScale(canvas);
  const W = Math.max(1, Math.round(w * k));
  const H = Math.max(1, Math.round(h * k));
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  return { w, h, k };
}

/** A tiling film-grain image (data URL) at the given strength (0-1). */
export function grainImage(strength: number, seed: number): string {
  const c = document.createElement("canvas");
  c.width = c.height = 160;
  const g = c.getContext("2d");
  if (!g) return "none";
  const img = g.createImageData(160, 160);
  let a = seed >>> 0;
  for (let i = 0; i < img.data.length; i += 4) {
    a = (Math.imul(a ^ (a >>> 15), 2246822507) + 0x9e3779b9) >>> 0;
    const v = a & 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = Math.round(255 * strength * 0.35);
  }
  g.putImageData(img, 0, 0);
  return `url(${c.toDataURL()})`;
}

/** Adds the film-grain overlay to a scene element (a pointer-transparent child). */
export function addGrain(parent: HTMLElement, strength: number, seed: number): HTMLElement {
  const d = document.createElement("div");
  d.setAttribute("aria-hidden", "true");
  d.style.cssText = `position:absolute;inset:0;pointer-events:none;z-index:40;mix-blend-mode:overlay;opacity:.9;background-image:${grainImage(strength, seed)};background-size:160px 160px;`;
  parent.appendChild(d);
  return d;
}

/** Listener bookkeeping: on() adds a listener and returns nothing; off() removes everything added. */
export function listeners(): { on: (el: EventTarget, type: string, fn: (e: never) => void, opt?: AddEventListenerOptions) => void; off: () => void } {
  const list: [EventTarget, string, EventListener, AddEventListenerOptions | undefined][] = [];
  return {
    on(el, type, fn, opt) {
      el.addEventListener(type, fn as EventListener, opt);
      list.push([el, type, fn as EventListener, opt]);
    },
    off() {
      for (const [el, type, fn, opt] of list) el.removeEventListener(type, fn, opt);
      list.length = 0;
    },
  };
}

/** Joins a validated asset base (e.g. "/media/abstract" or an https CDN folder) and a file name; "" if the base is unsafe. */
export function assetUrl(base: string, file: string): string {
  const b = safeUrl(base).replace(/\/+$/, "");
  return b ? `${b}/${file}` : "";
}

/**
 * Wires the background media inside `root`:
 * - muted looping videos play only while on screen and the tab is visible, and never when `still`;
 * - a video or `img[data-media]` whose file fails to load is hidden and its nearest `[data-fb]`
 *   ancestor gets `is-fb`, so the painted CSS fallback beneath shows instead of a broken frame.
 * Returns a cleanup function.
 */
export function wireMedia(root: HTMLElement, still: boolean): () => void {
  const offs: (() => void)[] = [];
  const fail = (el: HTMLElement) => {
    el.style.visibility = "hidden";
    el.closest("[data-fb]")?.classList.add("is-fb");
  };
  for (const img of Array.from(root.querySelectorAll<HTMLImageElement>("img[data-media]"))) {
    const bad = () => fail(img);
    if (img.complete && img.naturalWidth === 0) bad();
    img.addEventListener("error", bad);
    offs.push(() => img.removeEventListener("error", bad));
  }
  const vids = Array.from(root.querySelectorAll<HTMLVideoElement>("video"));
  let onScreen = true;
  const sync = () => {
    for (const v of vids) {
      if (v.dataset.failed) continue;
      if (!still && onScreen && !document.hidden && !root.classList.contains("is-paused")) void v.play().catch(() => {});
      else v.pause();
    }
  };
  for (const v of vids) {
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    const sources = v.querySelectorAll("source");
    const last = sources[sources.length - 1];
    const bad = () => {
      v.dataset.failed = "1";
      fail(v);
    };
    // A freshly inserted video reports NETWORK_NO_SOURCE (3) while source selection starts, so
    // only treat 3 as failure once selection has had time to run (covers sources that failed before mount).
    const late = window.setTimeout(() => {
      if (v.networkState === 3 && !v.currentSrc) bad();
    }, 1500);
    last?.addEventListener("error", bad);
    v.addEventListener("error", bad);
    offs.push(() => {
      window.clearTimeout(late);
      last?.removeEventListener("error", bad);
      v.removeEventListener("error", bad);
      v.pause();
    });
  }
  if (vids.length) {
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    });
    io.observe(root);
    document.addEventListener("visibilitychange", sync);
    offs.push(() => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    });
    sync();
  }
  return () => offs.forEach((f) => f());
}

/** A <video> background: optional portrait sources for narrow screens, then webm and mp4, with a poster. */
export function videoTag(base: string, name: string, portrait: boolean, cls: string, label: string): string {
  const u = (f: string) => esc(assetUrl(base, f));
  const p = portrait
    ? `<source src="${u(`${name}-portrait.webm`)}" type="video/webm" media="(max-width: 640px) and (orientation: portrait)"><source src="${u(`${name}-portrait.mp4`)}" type="video/mp4" media="(max-width: 640px) and (orientation: portrait)">`
    : "";
  return `<video class="${cls}" muted loop playsinline preload="metadata" poster="${u(`${name}.jpg`)}"${label ? ` aria-label="${esc(label)}"` : ` aria-hidden="true"`}>${p}<source src="${u(`${name}.webm`)}" type="video/webm"><source src="${u(`${name}.mp4`)}" type="video/mp4"></video>`;
}

/** Relative luminance (WCAG) of a hex colour. */
export function luminance(hex: string): number {
  const c = hexRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

/** Ink (near-black or near-white) that reads on the given fill. */
export function onColor(hex: string): string {
  return luminance(hex) > 0.36 ? "#14110f" : "#fffaf5";
}

/** Font stacks. Google Fonts named first (see the import in the component); local look-alikes follow. */
export const FONTS = {
  display: `"Inter Tight", var(--font-geist, "Helvetica Neue"), "Segoe UI Variable Display", system-ui, sans-serif`,
  sans: `"Inter Tight", var(--font-geist, "Helvetica Neue"), "Segoe UI", system-ui, sans-serif`,
  serif: `"Instrument Serif", "Iowan Old Style", "Palatino Linotype", Georgia, serif`,
  poster: `"Anton", "Bebas Neue", "Bahnschrift Condensed", "Impact", "Arial Narrow", sans-serif`,
  mono: `"Geist Mono", var(--font-geist-mono, "JetBrains Mono"), ui-monospace, "SFMono-Regular", Menlo, monospace`,
};

/**
 * Pointer parallax: each layer drifts towards the pointer by `depth` px (springy, with
 * overshoot) and tilts by `tilt` degrees. Runs only while something is still moving.
 * In card mode the pointer is replaced by a slow figure-eight so thumbnails stay alive.
 */
export interface ParallaxLayer {
  el: HTMLElement;
  depth: number;
  tilt?: number;
}
export function pointerParallax(root: HTMLElement, layers: ParallaxLayer[], strength: number, demo: boolean): () => void {
  const sx = spring(0, 70, 13);
  const sy = spring(0, 70, 13);
  let raf = 0;
  let last = 0;
  let t0 = 0;
  const apply = () => {
    for (const l of layers) {
      const tx = sx.x * l.depth * strength;
      const ty = sy.x * l.depth * strength;
      const tl = (l.tilt ?? 0) * strength;
      // translate/rotate (not transform) so entrance transitions on transform never smooth the parallax.
      l.el.style.translate = `${tx.toFixed(2)}px ${ty.toFixed(2)}px`;
      if (tl) l.el.style.rotate = `${(-sy.x).toFixed(4)} ${sx.x.toFixed(4)} 0 ${(Math.hypot(sx.x, sy.x) * tl).toFixed(3)}deg`;
    }
  };
  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    if (demo) {
      t0 += dt;
      sx.target = Math.sin(t0 * 0.45) * 0.6;
      sy.target = Math.sin(t0 * 0.9) * 0.35;
    }
    sx.step(dt);
    sy.step(dt);
    apply();
    const moving = demo || Math.abs(sx.v) + Math.abs(sy.v) + Math.abs(sx.target - sx.x) + Math.abs(sy.target - sy.x) > 0.0005;
    raf = moving && !document.hidden ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => {
    if (!raf) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  };
  const move = (e: PointerEvent) => {
    const r = root.getBoundingClientRect();
    sx.target = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    sy.target = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    kick();
  };
  const leave = () => {
    sx.target = 0;
    sy.target = 0;
    kick();
  };
  const onVis = () => {
    if (!document.hidden && demo) kick();
  };
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerleave", leave);
  document.addEventListener("visibilitychange", onVis);
  if (demo) kick();
  return () => {
    cancelAnimationFrame(raf);
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerleave", leave);
    document.removeEventListener("visibilitychange", onVis);
  };
}

/** Magnetic hover: the element leans towards the pointer (fine pointers only) and springs back. */
export function magnetic(el: HTMLElement, pull: number): () => void {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
    const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
    el.style.transition = "transform .18s ease-out";
    el.style.transform = `translate(${(dx * pull).toFixed(2)}px,${(dy * pull * 0.8).toFixed(2)}px)`;
    el.style.setProperty("--mx", `${((dx + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${((dy + 0.5) * 100).toFixed(1)}%`);
  };
  const leave = () => {
    el.style.transition = "transform .7s cubic-bezier(.2,1.6,.35,1)";
    el.style.transform = "";
  };
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", leave);
  return () => {
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", leave);
  };
}

/**
 * Wires a pause/play button for the background loop (WCAG 2.2.2). Pausing stops the
 * video(s) and adds `is-paused` to `root` so CSS and canvas motion can rest too.
 * Returns a cleanup function. The button must carry `data-motion` and contain a
 * `[data-label]` element whose text is swapped.
 */
export function motionToggle(root: HTMLElement, onChange: (paused: boolean) => void): () => void {
  const btn = root.querySelector<HTMLButtonElement>("[data-motion]");
  if (!btn) return () => {};
  const label = btn.querySelector<HTMLElement>("[data-label]");
  const click = () => {
    const paused = !root.classList.contains("is-paused");
    root.classList.toggle("is-paused", paused);
    btn.setAttribute("aria-pressed", String(paused));
    if (label) label.textContent = paused ? "Play motion" : "Pause motion";
    for (const v of Array.from(root.querySelectorAll<HTMLVideoElement>("video"))) {
      if (paused) v.pause();
      else if (!v.dataset.failed) void v.play().catch(() => {});
    }
    onChange(paused);
  };
  btn.addEventListener("click", click);
  return () => btn.removeEventListener("click", click);
}

/** Markup for the pause/play button used by motionToggle (an icon plus a visible label). */
export function motionButton(cls: string): string {
  return `<button type="button" class="${cls}" data-motion aria-pressed="false"><svg viewBox="0 0 16 16" aria-hidden="true"><path class="i-pause" d="M5 3.5v9M11 3.5v9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/><path class="i-play" d="M5.5 3.6v8.8L12.4 8z" fill="currentColor"/></svg><span data-label>Pause motion</span></button>`;
}

/** Splits text into word spans with staggered delays (for a masked rise-in). */
export function riseWords(text: string, base: number, step: number): string {
  return String(text)
    .split(/\s+/)
    .filter(Boolean)
    .map((w, i) => `<span class="w"><span style="--d:${(base + i * step).toFixed(2)}s">${esc(w)}</span></span>`)
    .join(" ");
}

/**
 * Shared base styles for a glass hero rooted at selector R: full-bleed media with a
 * painted fallback, scrim slot, entrance fades, masked word rise, pill buttons with a
 * light sweep, the motion toggle and focus rings. Each engine adds its own layout.
 * Colours come from CSS variables set on the root: --bg, --ink, --mute, --acc, --onAcc,
 * --line, --glass, --glassLine.
 */
export function baseCss(R: string, objectPosition: string, mobilePosition: string): string {
  return `
${R}{position:absolute;inset:0;overflow:hidden;container-type:size;color:var(--ink);font-family:${FONTS.sans};background:var(--bg);-webkit-font-smoothing:antialiased;isolation:isolate}
${R} *{box-sizing:border-box}
${R} a{color:inherit;text-decoration:none}
${R} .x-fb{position:absolute;inset:0;z-index:0;background:var(--paint)}
${R} .x-stage{position:absolute;inset:-3%;z-index:1;will-change:transform;transform-style:preserve-3d}
${R} .x-stage video{width:100%;height:100%;object-fit:cover;object-position:${objectPosition};display:block}
${R} .x-scrim{position:absolute;inset:0;z-index:2;pointer-events:none;background:var(--scrim)}
${R} .x-fade{opacity:0;transform:translateY(10px);transition:opacity 1s ease,transform 1.2s cubic-bezier(.16,1,.3,1);transition-delay:var(--d,0s)}
${R}.is-in .x-fade{opacity:1;transform:none}
${R} .w{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em}
${R} .w>span{display:inline-block;transform:translateY(105%);transition:transform 1.1s cubic-bezier(.16,1,.3,1);transition-delay:var(--d)}
${R}.is-in .w>span{transform:none}
${R}.still .x-fade,${R}.still .w>span{transition:none;opacity:1;transform:none}
${R} .x-btn{position:relative;display:inline-flex;align-items:center;gap:12px;min-height:48px;padding:0 22px;border-radius:999px;font:600 15px/1 ${FONTS.sans};letter-spacing:-.005em;overflow:hidden;isolation:isolate;cursor:pointer}
${R} .x-btn svg{width:16px;height:16px;flex:none;transition:transform .5s cubic-bezier(.2,1.6,.35,1)}
${R} .x-btn:hover svg{transform:translateX(3px)}
${R} .x-pri{background:var(--acc);color:var(--onAcc);box-shadow:0 18px 44px -18px var(--accG),inset 0 1px 0 rgba(255,255,255,.35)}
${R} .x-pri::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(120px 80px at var(--mx,50%) var(--my,50%),rgba(255,255,255,.45),transparent 70%);opacity:0;transition:opacity .3s}
${R} .x-pri:hover::before{opacity:1}
${R} .x-pri::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:40%;z-index:-1;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-18deg);transition:left .9s cubic-bezier(.2,.8,.2,1)}
${R} .x-pri:hover::after{left:120%}
${R} .x-sec{background:var(--glass);color:var(--ink);border:1px solid var(--glassLine);backdrop-filter:blur(14px) saturate(140%);-webkit-backdrop-filter:blur(14px) saturate(140%);transition:background .3s,border-color .3s}
${R} .x-sec:hover{border-color:var(--ink)}
${R} .x-motion{position:absolute;z-index:8;right:clamp(16px,3cqi,40px);bottom:clamp(14px,3cqh,32px);display:inline-flex;align-items:center;gap:8px;min-height:36px;padding:0 14px 0 12px;border-radius:999px;border:1px solid var(--glassLine);background:var(--glass);color:var(--ink);font:500 12.5px/1 ${FONTS.sans};backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);cursor:pointer;transition:border-color .3s}
${R} .x-motion:hover{border-color:var(--ink)}
${R} .x-motion svg{width:14px;height:14px}
${R} .x-motion .i-play{display:none}
${R}.is-paused .x-motion .i-play{display:inline}${R}.is-paused .x-motion .i-pause{display:none}
${R}.still .x-motion{display:none}
${R} :focus-visible{outline:2px solid var(--focus,var(--acc));outline-offset:3px;border-radius:10px}
${R} .x-btn:focus-visible,${R} .x-motion:focus-visible{border-radius:999px}
@container (max-width:760px){
  ${R} .x-stage,${R} .x-fb{inset:0 0 auto;height:var(--mh,64%);-webkit-mask-image:linear-gradient(180deg,#000 70%,transparent);mask-image:linear-gradient(180deg,#000 70%,transparent)}
  ${R} .x-stage video{object-position:${mobilePosition}}
}
@media (prefers-reduced-motion: reduce){${R} *{transition-duration:.01ms !important;animation:none !important}}
`;
}

/** Arrow icon used in buttons. */
export const ARROW = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9.5M8.5 3.8 12.7 8l-4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
