/**
 * DOM, motion and cursor helpers shared by the website template engines.
 *
 * Every top-level declaration here is copied verbatim into the generated code
 * of the engines that import it (see ../sync-sources.mjs), so keep each one
 * self-contained, framework-free and safe to import on the server (no DOM
 * access at module scope).
 */

/** Options every template engine receives besides its own controls. */
export interface BaseOpts {
  /** Show the template's custom cursor (pointer-fine devices only, never with reduced motion). */
  cursor: boolean;
  /** Gallery thumbnail: no cursor, no hover work. */
  card: boolean;
  /** The page scrolls inside its own box (live preview) instead of the window. */
  embedded: boolean;
  /** Local folder that mirrors the photos and fonts ("" = Pexels and Google Fonts). */
  media: string;
}

/** Escapes text for HTML element content and attribute values. */
export function esc(value: string): string {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** A Pexels photo (pexels.com/license) by id, or its local mirror when `media` is set. */
export function px(o: BaseOpts, id: string, w: number): string {
  const base = String(o.media || "").replace(/\/+$/, "");
  return base ? `${base}/${id}.jpg` : `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
}

/** Escaped text with *starred* words wrapped in <em>. */
export function emph(text: string): string {
  return esc(text).replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

/** Text without the *star* markers. */
export function plain(text: string): string {
  return String(text).replace(/\*/g, "");
}

/**
 * Splits a headline into masked words for an entrance: each word is
 * <span class="w"><span class="wi" style="--i:n">word</span></span>. Starred
 * words (*like this*) also get the class "em".
 */
export function split(text: string, start: number): string {
  let i = start;
  let inEm = false;
  return String(text)
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      if (word.startsWith("*")) inEm = true;
      const out = `<span class="w"><span class="wi${inEm ? " em" : ""}" style="--i:${i++}">${esc(word.replace(/\*/g, ""))}</span></span>`;
      if (word.replace(/[.,!?;:]+$/, "").endsWith("*")) inEm = false;
      return out;
    })
    .join(" ");
}

/** A label that rolls up to a copy of itself on hover and keyboard focus. */
export function roll(label: string): string {
  const t = esc(label);
  return `<span class="roll"><span>${t}</span><span aria-hidden="true">${t}</span></span>`;
}

/** An endless strip: two copies of `inner`, the second hidden from screen readers. Runs only on screen. */
export function marquee(inner: string, cls: string, seconds: number): string {
  return `<div class="mq ${cls}" data-run style="--mqs:${seconds}s"><div>${inner}</div><div aria-hidden="true">${inner}</div></div>`;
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

/** Relative luminance (WCAG) of a hex colour. */
export function luminance(hex: string): number {
  const c = hexRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

/** WCAG contrast ratio between two hex colours. */
export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Ink (the dark or light colour given) that reads best on the fill. */
export function inkOn(fill: string, dark: string, light: string): string {
  return contrast(fill, dark) >= contrast(fill, light) ? dark : light;
}

/**
 * Darkens (or lightens) `color` until it reaches `ratio` contrast on `bg`,
 * so a buyer's accent colour stays readable as text.
 */
export function readable(color: string, bg: string, ratio: number): string {
  const toward = luminance(bg) > 0.4 ? "#000000" : "#ffffff";
  let c = color;
  for (let i = 1; i <= 20 && contrast(c, bg) < ratio; i++) c = mixHex(color, toward, i * 0.05);
  return c;
}

/** true when the visitor asked the OS for reduced motion. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** true on devices with a mouse or trackpad (custom cursors and hover work only run there). */
export function finePointer(): boolean {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/** Listener bookkeeping: on() adds a listener; off() removes everything added. */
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

/**
 * Base stylesheet for a template root: page box (window scroll, or its own
 * scroll box when embedded), cursor layer, word masks, label roll, focus ring.
 */
export function baseCss(R: string): string {
  return `
${R}{position:relative;isolation:isolate;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
${R}.emb{position:absolute;inset:0;overflow:hidden}
${R} .wt-page{position:relative;container-type:inline-size;overflow-x:clip}
${R}.emb .wt-page{position:absolute;inset:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;scroll-behavior:smooth}
${R}.still .wt-page{scroll-behavior:auto}
${R} *,${R} *::before,${R} *::after{box-sizing:border-box}
${R} img{display:block;max-width:100%}
${R} a{color:inherit;text-decoration:none}
${R} button{font:inherit;color:inherit;cursor:pointer;background:none;border:0;padding:0}
${R} h1,${R} h2,${R} h3,${R} p,${R} figure,${R} blockquote,${R} ul,${R} ol,${R} dl,${R} dd{margin:0}
${R} ul,${R} ol{padding:0;list-style:none}
${R} input,${R} select,${R} textarea{font:inherit;color:inherit}
${R} .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${R} :focus-visible{outline:2px solid var(--focus,#3d4bff);outline-offset:3px}
${R} .w{display:inline-block;overflow:hidden;vertical-align:top;padding:0 .04em .14em;margin:0 -.04em -.14em}
${R} .wi{display:inline-block}
${R} .roll{display:inline-grid;flex:none;overflow:hidden;line-height:1.25;height:1.25em;vertical-align:middle}
${R} .roll>span{grid-area:1/1;white-space:nowrap;transition:transform .55s cubic-bezier(.2,.8,.2,1)}
${R} .roll>span+span{transform:translateY(105%)}
${R} :is(a,button):is(:hover,:focus-visible) .roll>span:first-child{transform:translateY(-105%)}
${R} :is(a,button):is(:hover,:focus-visible) .roll>span+span{transform:none}
${R} .wt-cur{position:fixed;inset:0;z-index:90;pointer-events:none;overflow:hidden;opacity:0;transition:opacity .25s}
${R}.emb .wt-cur{position:absolute}
${R}.cur-on .wt-cur.show{opacity:1}
${R}.cur-on,${R}.cur-on *{cursor:none}
${R}.cur-on :is(input,textarea,select,[contenteditable]){cursor:text}
${R}.cur-on select{cursor:default}
${R} .wt-cur>*{position:absolute;left:0;top:0;will-change:transform}
${R} .mq{overflow:hidden;display:flex}
${R} .mq>div{display:flex;flex:none;animation:wt-mq var(--mqs,40s) linear infinite;animation-play-state:paused}
${R} .mq.run>div{animation-play-state:running}
@keyframes wt-mq{to{transform:translateX(-100%)}}
${R}.still *{transition-duration:.01ms!important;animation:none!important}
`;
}

/** Wraps a template's sections in its root, style, local font sheet and cursor layer. */
export function shell(o: BaseOpts, cls: string, vars: string, css: string, fontFile: string, body: string, cursorMarkup: string): string {
  const base = String(o.media || "").replace(/\/+$/, "");
  const font = base && fontFile ? `<link rel="stylesheet" href="${esc(`${base}/fonts/${fontFile}`)}">` : "";
  return `<div class="wt ${cls}${o.embedded ? " emb" : ""}" style="${vars}">${font}<style>${css}</style><div class="wt-page">${body}</div><div class="wt-cur" aria-hidden="true">${cursorMarkup}</div></div>`;
}

/** Parses the first number in a label such as "1,200+" or "4.8 stars". */
export function parseCount(text: string): { pre: string; n: number; dec: number; comma: boolean; post: string } | null {
  const m = /\d[\d,]*(\.\d+)?/.exec(text);
  if (!m) return null;
  return { pre: text.slice(0, m.index), n: parseFloat(m[0].replace(/,/g, "")), dec: m[1] ? m[1].length - 1 : 0, comma: m[0].includes(","), post: text.slice(m.index + m[0].length) };
}

/** Formats a count back into its label. */
export function formatCount(p: { pre: string; dec: number; comma: boolean; post: string }, v: number): string {
  const s = p.dec ? v.toFixed(p.dec) : p.comma ? Math.round(v).toLocaleString("en-IN") : String(Math.round(v));
  return `${p.pre}${s}${p.post}`;
}

/** What boot() hands back to an engine. */
export interface Ctx {
  el: HTMLElement;
  page: HTMLElement;
  reduced: boolean;
  /** Hover-only work (tilt, magnet, cursor) is allowed: fine pointer, motion allowed, not a thumbnail. */
  hover: boolean;
  on: (el: EventTarget, type: string, fn: (e: never) => void, opt?: AddEventListenerOptions) => void;
  later: (fn: () => void, ms: number) => void;
  frame: (fn: FrameRequestCallback) => void;
  add: (fn: () => void) => void;
  done: () => void;
}

/**
 * Wires the behaviour every template shares and returns a context:
 * - `.anim` on the root unless motion is reduced (entrance styles hang off it), `.is-in` two frames later;
 * - `--vh` = the scroll box height when embedded, so the hero fills the preview;
 * - same-page links scroll inside the page; `href="#"` demo links do nothing; demo forms never submit
 *   and say so in their `[data-note]` live region;
 * - `[data-in]` gains `.in` once on screen; `[data-count]` counts up to its label;
 * - `[data-magnet]` buttons lean towards the pointer.
 */
export function boot(root: HTMLElement, o: BaseOpts): Ctx | null {
  const el = root.querySelector<HTMLElement>(".wt");
  const page = el?.querySelector<HTMLElement>(".wt-page");
  if (!el || !page) return null;
  const reduced = prefersReducedMotion();
  const hover = !reduced && !o.card && finePointer();
  const L = listeners();
  const timers: number[] = [];
  const rafs = new Set<number>();
  const extra: (() => void)[] = [];
  const later = (fn: () => void, ms: number) => {
    timers.push(window.setTimeout(fn, ms));
  };
  const frame = (fn: FrameRequestCallback) => {
    const id = requestAnimationFrame((t) => {
      rafs.delete(id);
      fn(t);
    });
    rafs.add(id);
  };
  el.classList.add("js");
  if (reduced) el.classList.add("still");
  else el.classList.add("anim");

  const size = () => {
    if (o.embedded) el.style.setProperty("--vh", `${page.clientHeight}px`);
  };
  const ro = new ResizeObserver(size);
  ro.observe(page);
  size();
  frame(() => frame(() => el.classList.add("is-in")));

  L.on(el, "click", (e: MouseEvent) => {
    const a = (e.target as Element).closest?.("a[href^='#']");
    if (!a) return;
    e.preventDefault();
    const id = (a.getAttribute("href") || "").slice(1);
    const target = id ? page.querySelector<HTMLElement>(`[id="${id.replace(/"/g, "")}"]`) : null;
    if (!target) return;
    const top = target.getBoundingClientRect().top - (o.embedded ? page.getBoundingClientRect().top : 0);
    const scroller: { scrollBy: (opts: ScrollToOptions) => void } = o.embedded ? page : window;
    scroller.scrollBy({ top, behavior: reduced ? "auto" : "smooth" });
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });
  for (const form of Array.from(el.querySelectorAll<HTMLFormElement>("form"))) {
    L.on(form, "submit", (e: SubmitEvent) => {
      e.preventDefault();
      const note = form.querySelector<HTMLElement>("[data-note]");
      if (note) note.textContent = "Sample form: nothing was sent. Connect it to your own booking or email service.";
    });
  }

  const ins = Array.from(el.querySelectorAll<HTMLElement>("[data-in]"));
  const counts = Array.from(el.querySelectorAll<HTMLElement>("[data-count]"));
  const parsed = new Map<HTMLElement, NonNullable<ReturnType<typeof parseCount>>>();
  if (!reduced) {
    for (const c of counts) {
      const p = parseCount(c.textContent || "");
      if (!p) continue;
      parsed.set(c, p);
      c.setAttribute("aria-label", c.textContent || "");
      c.textContent = formatCount(p, 0);
    }
  }
  const run = (c: HTMLElement) => {
    const p = parsed.get(c);
    if (!p) return;
    parsed.delete(c);
    const delay = parseFloat(c.dataset.count || "0") || 0;
    const t0 = performance.now() + delay;
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - t0) / 1500));
      c.textContent = formatCount(p, p.n * (1 - Math.pow(1 - t, 4)));
      if (t < 1) frame(step);
    };
    frame(step);
  };
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const t = e.target as HTMLElement;
        t.classList.add("in");
        if (t.hasAttribute("data-count")) run(t);
        io.unobserve(t);
      }
    },
    // Threshold 0: clip-path reveals report a zero-size intersection until they open.
    { threshold: 0, rootMargin: "0px 0px -10% 0px" },
  );
  if (reduced) ins.forEach((n) => n.classList.add("in"));
  else {
    ins.forEach((n) => io.observe(n));
    counts.forEach((n) => io.observe(n));
    // Safety net for fast flings and anchor jumps: once scrolling settles, open anything
    // already above the fold line that the observer has not caught.
    let settle = 0;
    const sweep = () => {
      const limit = Math.min(window.innerHeight, el.getBoundingClientRect().bottom);
      for (const n of ins) {
        if (n.classList.contains("in") || n.getBoundingClientRect().top >= limit * 0.92) continue;
        n.classList.add("in");
        io.unobserve(n);
      }
    };
    const onScroll = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(sweep, 180);
    };
    L.on(page, "scroll", onScroll, { passive: true });
    L.on(window, "scroll", onScroll, { passive: true });
    extra.push(() => window.clearTimeout(settle));
  }
  // Loops (marquees, drifting art) run only while on screen and the tab is visible.
  const runs = Array.from(el.querySelectorAll<HTMLElement>("[data-run]"));
  const seen = new Set<Element>();
  const sync = () => runs.forEach((n) => n.classList.toggle("run", !reduced && !document.hidden && seen.has(n)));
  const io2 = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) seen.add(e.target);
      else seen.delete(e.target);
    }
    sync();
  });
  runs.forEach((n) => io2.observe(n));
  L.on(document, "visibilitychange", sync);
  extra.push(() => io2.disconnect());

  if (hover) {
    for (const b of Array.from(el.querySelectorAll<HTMLElement>("[data-magnet]"))) {
      const k = parseFloat(b.dataset.magnet || "") || 0.28;
      L.on(b, "pointermove", (e: PointerEvent) => {
        const r = b.getBoundingClientRect();
        const s = b.offsetWidth ? r.width / b.offsetWidth : 1;
        b.style.setProperty("--mx", `${((e.clientX - r.left - r.width / 2) * k) / s}px`);
        b.style.setProperty("--my", `${((e.clientY - r.top - r.height / 2) * k) / s}px`);
      });
      L.on(b, "pointerleave", () => {
        b.style.setProperty("--mx", "0px");
        b.style.setProperty("--my", "0px");
      });
    }
  }

  return {
    el,
    page,
    reduced,
    hover,
    on: L.on,
    later,
    frame,
    add: (fn) => extra.push(fn),
    done() {
      timers.forEach((t) => window.clearTimeout(t));
      rafs.forEach((r) => cancelAnimationFrame(r));
      io.disconnect();
      ro.disconnect();
      L.off();
      extra.forEach((fn) => fn());
    },
  };
}

/** Pointer state handed to a cursor's draw() every frame. */
export interface CursorState {
  /** Pointer position in the layer's own pixels. */
  x: number;
  y: number;
  /** Velocity in px/s (smoothed). */
  vx: number;
  vy: number;
  /** The nearest `[data-cur]` element under the pointer, and its value. */
  target: HTMLElement | null;
  kind: string;
  down: boolean;
  /** Seconds since the cursor started. */
  time: number;
  /** Converts a client rect into layer coordinates. */
  box: (r: DOMRect) => { x: number; y: number; w: number; h: number };
}

/**
 * Runs a custom cursor inside `.wt-cur`. Only with a fine pointer, motion allowed,
 * the option on and not in a thumbnail; otherwise the native cursor stays and this
 * returns a no-op. The native cursor comes back over text fields (caret) and when the
 * pointer leaves. The rAF loop runs only while the pointer is over the page.
 */
export function cursor(ctx: Ctx, o: BaseOpts, draw: (s: CursorState, dt: number) => void, onTarget?: (s: CursorState) => void): () => void {
  const layer = ctx.el.querySelector<HTMLElement>(".wt-cur");
  if (!layer || !o.cursor || !ctx.hover) return () => {};
  ctx.el.classList.add("cur-on");
  const L = listeners();
  let cx = -100;
  let cy = -100;
  let raf = 0;
  let last = 0;
  let inside = false;
  let lastTarget: HTMLElement | null = null;
  const s: CursorState = {
    x: -100,
    y: -100,
    vx: 0,
    vy: 0,
    target: null,
    kind: "",
    down: false,
    time: 0,
    box(r) {
      const lr = layer.getBoundingClientRect();
      const k = layer.offsetWidth ? lr.width / layer.offsetWidth : 1;
      return { x: (r.left - lr.left) / k, y: (r.top - lr.top) / k, w: r.width / k, h: r.height / k };
    },
  };
  const local = () => {
    const lr = layer.getBoundingClientRect();
    const k = layer.offsetWidth ? lr.width / layer.offsetWidth : 1;
    return { x: (cx - lr.left) / k, y: (cy - lr.top) / k };
  };
  const pick = (node: Element | null) => {
    const field = node?.closest("input,textarea,select,[contenteditable]");
    layer.classList.toggle("show", inside && !field);
    const t = (node?.closest("[data-cur]") as HTMLElement | null) ?? null;
    s.target = t;
    s.kind = t?.dataset.cur ?? "";
    if (t !== lastTarget) {
      lastTarget = t;
      onTarget?.(s);
    }
  };
  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    s.time += dt;
    const p = local();
    const vx = (p.x - s.x) / dt;
    const vy = (p.y - s.y) / dt;
    s.vx += (vx - s.vx) * Math.min(1, dt * 14);
    s.vy += (vy - s.vy) * Math.min(1, dt * 14);
    s.x = p.x;
    s.y = p.y;
    draw(s, dt);
    raf = inside && !document.hidden ? requestAnimationFrame(tick) : 0;
  };
  const start = () => {
    if (!raf && inside) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  };
  L.on(ctx.el, "pointermove", (e: PointerEvent) => {
    if (e.pointerType !== "mouse") {
      inside = false;
      layer.classList.remove("show");
      return;
    }
    const first = !inside;
    cx = e.clientX;
    cy = e.clientY;
    inside = true;
    if (first) {
      const p = local();
      s.x = p.x;
      s.y = p.y;
    }
    pick(e.target as Element);
    start();
  });
  L.on(ctx.el, "pointerleave", () => {
    inside = false;
    layer.classList.remove("show");
  });
  L.on(ctx.el, "pointerdown", () => (s.down = true));
  L.on(window, "pointerup", () => (s.down = false));
  L.on(
    ctx.page,
    "scroll",
    () => {
      if (inside) pick(document.elementFromPoint(cx, cy));
    },
    { passive: true },
  );
  L.on(document, "visibilitychange", () => (document.hidden ? undefined : start()));
  return () => {
    cancelAnimationFrame(raf);
    L.off();
    ctx.el.classList.remove("cur-on");
    layer.classList.remove("show");
  };
}

/**
 * Pointer tilt for cards: sets --rx/--ry (degrees) and --gx/--gy (0-100 %, for
 * a sheen) on each element while hovered, and eases back on leave.
 */
export function tilt(ctx: Ctx, els: HTMLElement[], max: number): void {
  if (!ctx.hover) return;
  for (const c of els) {
    ctx.on(c, "pointermove", (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--ry", `${((x - 0.5) * 2 * max).toFixed(2)}deg`);
      c.style.setProperty("--rx", `${((0.5 - y) * 2 * max).toFixed(2)}deg`);
      c.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
      c.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
    });
    ctx.on(c, "pointerleave", () => {
      c.style.setProperty("--rx", "0deg");
      c.style.setProperty("--ry", "0deg");
    });
  }
}

/** Font stacks: Google Fonts named first (loaded by the component), local look-alikes after. */
export const STACK = {
  sans: `"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif`,
  serif: `"Iowan Old Style", "Palatino Linotype", Georgia, serif`,
  condensed: `"Bahnschrift Condensed", "Arial Narrow", Impact, sans-serif`,
  mono: `ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace`,
};
