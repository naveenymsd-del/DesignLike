import type { Frame, MotionPack, MotionPreset, TargetRole } from "@/content/motion/types";
import { getMotionPack } from "@/content/motion/packs";
import { presetsInPack } from "@/content/motion/presets";
import { round } from "@/lib/motion/spring";
import { compilePreset, withOffsets, type CompiledPreset, type CompiledTrack } from "./compile";

/**
 * Turns a compiled preset into the three export formats: CSS (@keyframes +
 * classes), a Web Animations API module and a React hook. Pure functions.
 *
 * Premium code is only ever produced on the server after an entitlement check
 * (see ./actions.ts and the download route). Don't import this from a client component.
 */

export interface MotionCode {
  css: string;
  waapi: string;
  react: string;
  html: string;
}

const CSS_PROPS: Array<[keyof Frame, string]> = [
  ["transform", "transform"],
  ["opacity", "opacity"],
  ["filter", "filter"],
  ["clipPath", "clip-path"],
  ["letterSpacing", "letter-spacing"],
];

const camel = (id: string) =>
  id
    .split("-")
    .map((w, i) => (i === 0 ? w : w[0].toUpperCase() + w.slice(1)))
    .join("");
const pascal = (id: string) => {
  const c = camel(id);
  return c[0].toUpperCase() + c.slice(1);
};

const base = (p: MotionPreset) => `dl-${p.id}`;
const part = (p: MotionPreset, t: TargetRole) => `${base(p)}__${t}`;

function declarations(f: Frame, indent: string): string {
  return CSS_PROPS.filter(([k]) => f[k] !== undefined)
    .map(([k, css]) => `${indent}${css}: ${f[k]};`)
    .join("\n");
}

function keyframesCss(name: string, frames: Frame[]): string {
  const body = withOffsets(frames)
    .map((f) => {
      const lines = [declarations(f, "    ")];
      if (f.easing) lines.push(`    animation-timing-function: ${f.easing};`);
      return `  ${round((f.offset ?? 0) * 100, 2)}% {\n${lines.filter(Boolean).join("\n")}\n  }`;
    })
    .join("\n");
  return `@keyframes ${name} {\n${body}\n}`;
}

function header(c: CompiledPreset, pack: MotionPack): string {
  const s = c.settings;
  const timing =
    c.preset.kind === "scroll"
      ? `Scroll-linked, range ${s.rangeStart}% to ${s.rangeEnd}%.`
      : c.preset.timing.kind === "spring" || c.preset.kind === "interaction"
        ? `Spring: stiffness ${round(s.spring.stiffness, 1)}, damping ${round(s.spring.damping, 1)}, mass ${round(s.spring.mass, 2)}.`
        : `Curve: ${c.preset.timing.kind === "curve" ? c.preset.timing.curve : ""}, ${s.duration} ms.`;
  return `${c.preset.name}, from the ${pack.name} pack (DesignLike motion lab). ${timing}`;
}

const trackName = (p: MotionPreset, t: CompiledTrack, i: number, even = false) => `${base(p)}-${t.target}${i > 0 ? `-${i}` : ""}${even ? "-even" : ""}`;

function delayExpr(t: CompiledTrack): string {
  if (!t.stagger) return `${t.delay}ms`;
  return `calc(var(--i, 0) * ${t.stagger}ms + ${t.delay}ms)`;
}

function cssPlay(c: CompiledPreset): string {
  const p = c.preset;
  const blocks: string[] = [];
  const selectors: string[] = [];
  c.tracks.forEach((t, i) => {
    const name = trackName(p, t, i);
    blocks.push(keyframesCss(name, t.keyframes));
    if (t.evenKeyframes) blocks.push(keyframesCss(trackName(p, t, i, true), t.evenKeyframes));
    const sel = `.${part(p, t.target)}`;
    selectors.push(sel);
    const lines = [`  animation: ${name} ${t.duration}ms ${t.easing} ${delayExpr(t)} both;`];
    if (t.origin) lines.push(`  transform-origin: ${t.origin};`);
    blocks.push(`${sel} {\n${lines.join("\n")}\n}`);
    if (t.evenKeyframes) blocks.push(`${sel}:nth-child(even) {\n  animation-name: ${trackName(p, t, i, true)};\n}`);
  });
  if (p.pack === "scene-changes") {
    const out = c.tracks.findIndex((t) => t.target === "outgoing");
    const inc = c.tracks.findIndex((t) => t.target === "incoming");
    const vt = (idx: number, pseudo: string) => {
      const t = c.tracks[idx];
      if (!t) return "";
      return `${pseudo} {\n  animation: ${trackName(p, t, idx)} ${t.duration}ms ${t.easing} ${t.delay}ms both;${t.origin ? `\n  transform-origin: ${t.origin};` : ""}\n}`;
    };
    blocks.push(
      `/* Same choreography for route changes with the View Transitions API.\n   Opt in with @view-transition { navigation: auto; } or document.startViewTransition(). */\n${vt(out, "::view-transition-old(root)")}\n${vt(inc, "::view-transition-new(root)")}`,
    );
  }
  const uniq = Array.from(new Set(selectors));
  blocks.push(
    `/* Reduced motion: skip straight to the end state. */\n@media (prefers-reduced-motion: reduce) {\n  ${uniq.join(",\n  ")}${p.pack === "scene-changes" ? ",\n  ::view-transition-old(root),\n  ::view-transition-new(root)" : ""} {\n    animation-duration: 1ms !important;\n    animation-delay: 0ms !important;\n  }\n}`,
  );
  return blocks.join("\n\n");
}

function interactionTargets(p: MotionPreset): TargetRole[] {
  const s = p.states ?? {};
  const set = new Set<TargetRole>(["subject"]);
  for (const k of Object.keys({ ...s.hover, ...s.press }) as TargetRole[]) set.add(k);
  return Array.from(set);
}

function cssInteraction(c: CompiledPreset): string {
  const p = c.preset;
  const { easing, duration } = c.transition;
  const targets = interactionTargets(p);
  const sels = targets.map((t) => `.${part(p, t)}`);
  const blocks: string[] = [
    `${sels.join(",\n")} {\n  transition:\n    transform ${duration}ms ${easing},\n    opacity ${duration}ms ${easing},\n    filter ${duration}ms ${easing};\n}`,
  ];
  const hover = p.states?.hover ?? {};
  const press = p.states?.press ?? {};
  const hoverRules = targets
    .filter((t) => hover[t])
    .map((t) => `  .${base(p)}:hover .${part(p, t)},\n  .${base(p)}:focus-visible .${part(p, t)} {\n${declarations(hover[t]!, "    ")}\n  }`);
  if (hoverRules.length) blocks.push(`@media (hover: hover) {\n${hoverRules.join("\n")}\n}`);
  const focusOnly = targets.filter((t) => hover[t]).map((t) => `.${base(p)}:focus-visible .${part(p, t)} {\n${declarations(hover[t]!, "  ")}\n}`);
  if (focusOnly.length) blocks.push(`/* Keyboard focus gets the hover pose on touch devices too. */\n${focusOnly.join("\n")}`);
  const pressRules = targets
    .filter((t) => press[t] || hover[t])
    .map((t) => {
      const f: Frame = { transform: "none", opacity: 1, filter: "none", ...hover[t], ...press[t] };
      return `.${base(p)}:active .${part(p, t)} {\n${declarations(f, "  ")}\n}`;
    });
  blocks.push(pressRules.join("\n"));
  blocks.push(`@media (prefers-reduced-motion: reduce) {\n  ${sels.join(",\n  ")} {\n    transition-duration: 1ms;\n  }\n}`);
  return blocks.join("\n\n");
}

function cssScroll(c: CompiledPreset): string {
  const p = c.preset;
  const spec = p.scroll!;
  const s = c.settings;
  const blocks: string[] = [];
  const rules: string[] = [];
  const sels: string[] = [];
  c.tracks.forEach((t, i) => {
    const name = trackName(p, t, i);
    blocks.push(keyframesCss(name, t.keyframes));
    const sel = `.${part(p, t.target)}`;
    sels.push(sel);
    const timeline = spec.timeline === "view" ? "view()" : "scroll(nearest block)";
    const range = spec.timeline === "view" ? `cover ${s.rangeStart}% cover ${s.rangeEnd}%` : `${s.rangeStart}% ${s.rangeEnd}%`;
    rules.push(
      `  ${sel} {\n    animation: ${name} linear both;\n    animation-timing-function: ${t.easing};\n    animation-timeline: ${timeline};\n    animation-range: ${range};${t.origin ? `\n    transform-origin: ${t.origin};` : ""}\n  }`,
    );
  });
  blocks.push(`/* Browsers without scroll-driven animations keep the finished layout. */\n@supports (animation-timeline: view()) {\n${rules.join("\n")}\n}`);
  blocks.push(`@media (prefers-reduced-motion: reduce) {\n  ${Array.from(new Set(sels)).join(",\n  ")} {\n    animation: none !important;\n  }\n}`);
  return blocks.join("\n\n");
}

/* ------------------------------------------------------------------ JS */

function jsFrames(frames: Frame[], indent: string): string {
  const items = withOffsets(frames).map((f) => {
    const entries = Object.entries(f).filter(([, v]) => v !== undefined);
    return `${indent}  { ${entries.map(([k, v]) => `${k}: ${typeof v === "string" ? JSON.stringify(v) : v}`).join(", ")} }`;
  });
  return `[\n${items.join(",\n")}\n${indent}]`;
}

function tracksJs(c: CompiledPreset, ts: boolean): string {
  const p = c.preset;
  const items = c.tracks.map((t) => {
    const lines = [
      `    part: ${JSON.stringify(t.target)},`,
      t.origin ? `    origin: ${JSON.stringify(t.origin)},` : "",
      `    keyframes: ${jsFrames(t.keyframes, "    ")},`,
      t.evenKeyframes ? `    even: ${jsFrames(t.evenKeyframes, "    ")},` : "",
      `    duration: ${t.duration},`,
      `    easing: ${JSON.stringify(t.easing)},`,
      `    delay: ${t.delay},`,
      `    stagger: ${t.stagger},`,
      `    from: ${JSON.stringify(t.staggerFrom)},`,
    ].filter(Boolean);
    return `  {\n${lines.join("\n")}\n  }`;
  });
  const type = ts
    ? `interface Track {\n  part: string;\n  origin?: string;\n  keyframes: Keyframe[];\n  even?: Keyframe[];\n  duration: number;\n  easing: string;\n  delay: number;\n  stagger: number;\n  from: "start" | "center" | "end";\n}\n\n`
    : "";
  return `${type}const ${p.id.replace(/-/g, "_").toUpperCase()}_TRACKS${ts ? ": Track[]" : ""} = [\n${items.join(",\n")}\n];`;
}

const ORDER_FN = (ts: boolean) =>
  `function order(i${ts ? ": number" : ""}, n${ts ? ": number" : ""}, from${ts ? ': "start" | "center" | "end"' : ""}) {\n  if (from === "end") return n - 1 - i;\n  if (from === "center") return Math.round(Math.abs(i - (n - 1) / 2) * 2) / 2;\n  return i;\n}`;

function playFn(c: CompiledPreset, ts: boolean): string {
  const p = c.preset;
  const T = `${p.id.replace(/-/g, "_").toUpperCase()}_TRACKS`;
  return `${tracksJs(c, ts)}

${ORDER_FN(ts)}

/** Play ${p.name} on a .${base(p)} element. Returns the running animations. */
export function play${pascal(p.id)}(root${ts ? ": HTMLElement" : ""})${ts ? ": Animation[]" : ""} {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const running${ts ? ": Animation[]" : ""} = [];
  for (const t of ${T}) {
    const els = Array.from(root.querySelectorAll${ts ? "<HTMLElement>" : ""}(".${base(p)}__" + t.part));
    els.forEach((el, i) => {
      for (const a of el.getAnimations()) a.cancel();
      if (t.origin) el.style.transformOrigin = t.origin;
      const frames = t.even && i % 2 === 1 ? t.even : t.keyframes;
      running.push(
        el.animate(
          frames,
          reduce
            ? { duration: 1, fill: "both" }
            : { duration: t.duration, easing: t.easing, delay: t.delay + t.stagger * order(i, els.length, t.from), fill: "both" },
        ),
      );
    });
  }
  return running;
}`;
}

function interactionFn(c: CompiledPreset, ts: boolean): string {
  const p = c.preset;
  const targets = interactionTargets(p);
  const hover = p.states?.hover ?? {};
  const press = p.states?.press ?? {};
  const pose = (f: Frame | undefined) => JSON.stringify({ transform: f?.transform ?? "none", opacity: f?.opacity ?? 1, filter: f?.filter ?? "none" });
  const states = targets
    .map((t) => `  ${JSON.stringify(t)}: {\n    rest: ${pose(undefined)},\n    hover: ${pose(hover[t])},\n    press: ${pose({ ...hover[t], ...press[t] })},\n  }`)
    .join(",\n");
  const State = ts ? `type Pose = { transform: string; opacity: number; filter: string };\ntype State = "rest" | "hover" | "press";\n\n` : "";
  return `${State}const SPRING = { duration: ${c.transition.duration}, easing: ${JSON.stringify(c.transition.easing)} };

const POSES${ts ? ": Record<string, Record<State, Pose>>" : ""} = {
${states}
};

/**
 * Wire ${p.name} to a .${base(p)} element. Each change starts from the current
 * position, so quick taps retarget instead of jumping. Returns a cleanup function.
 */
export function bind${pascal(p.id)}(root${ts ? ": HTMLElement" : ""})${ts ? ": () => void" : ""} {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let hovered = false;
  const go = (state${ts ? ": State" : ""}) => {
    for (const [partName, poses] of Object.entries(POSES)) {
      for (const el of Array.from(root.querySelectorAll${ts ? "<HTMLElement>" : ""}(".${base(p)}__" + partName))) {
        const cs = getComputedStyle(el);
        const from = { transform: cs.transform, opacity: cs.opacity, filter: cs.filter };
        for (const a of el.getAnimations()) a.cancel();
        el.animate([from, poses[state]], { duration: reduce.matches ? 1 : SPRING.duration, easing: SPRING.easing, fill: "forwards" });
      }
    }
  };
  const on${ts ? "" : ""} = [
    ["pointerenter", () => { hovered = true; go("hover"); }],
    ["pointerleave", () => { hovered = false; go("rest"); }],
    ["pointerdown", () => go("press")],
    ["pointerup", () => go(hovered ? "hover" : "rest")],
    ["focus", () => go("hover")],
    ["blur", () => go("rest")],
    ["keydown", (e${ts ? ": Event" : ""}) => { const k = (e${ts ? " as KeyboardEvent" : ""}).key; if (k === " " || k === "Enter") go("press"); }],
    ["keyup", () => go("hover")],
  ]${ts ? " as const" : ""};
  for (const [type, fn] of on) root.addEventListener(type, fn${ts ? " as EventListener" : ""});
  return () => {
    for (const [type, fn] of on) root.removeEventListener(type, fn${ts ? " as EventListener" : ""});
  };
}`;
}

function scrollFn(c: CompiledPreset, ts: boolean): string {
  const p = c.preset;
  const spec = p.scroll!;
  const s = c.settings;
  const T = `${p.id.replace(/-/g, "_").toUpperCase()}_TRACKS`;
  const W = ts ? "(window as unknown as { ViewTimeline?: new (o: { subject: Element }) => AnimationTimeline; ScrollTimeline?: new (o: { source: Element }) => AnimationTimeline })" : "window";
  return `${tracksJs(c, ts)}

const RANGE = [${s.rangeStart / 100}, ${s.rangeEnd / 100}];

/**
 * Bind ${p.name}. Uses native ${spec.timeline === "view" ? "ViewTimeline" : "ScrollTimeline"} where available,
 * otherwise drives paused animations from a passive scroll listener. Returns a cleanup function.
 * \`scroller\` is the scrolling element (defaults to the page).
 */
export function bind${pascal(p.id)}(root${ts ? ": HTMLElement" : ""}, scroller${ts ? ": HTMLElement" : ""} = document.documentElement)${ts ? ": () => void" : ""} {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const native = ${W}.${spec.timeline === "view" ? "ViewTimeline" : "ScrollTimeline"};
  const anims${ts ? ": Array<{ el: HTMLElement; anim: Animation }>" : ""} = [];
  for (const t of ${T}) {
    for (const el of Array.from(root.querySelectorAll${ts ? "<HTMLElement>" : ""}(".${base(p)}__" + t.part))) {
      if (t.origin) el.style.transformOrigin = t.origin;
      if (native) {
        el.animate(t.keyframes, {
          easing: t.easing,
          fill: "both",
          timeline: new native(${spec.timeline === "view" ? "{ subject: el }" : "{ source: scroller }"}),
          rangeStart: ${JSON.stringify(spec.timeline === "view" ? `cover ${s.rangeStart}%` : `${s.rangeStart}%`)},
          rangeEnd: ${JSON.stringify(spec.timeline === "view" ? `cover ${s.rangeEnd}%` : `${s.rangeEnd}%`)},
        }${ts ? " as KeyframeAnimationOptions" : ""});
        continue;
      }
      const anim = el.animate(t.keyframes, { duration: 1000, easing: t.easing, fill: "both" });
      anim.pause();
      anims.push({ el, anim });
    }
  }
  if (native) return () => {};
  const target = scroller === document.documentElement ? window : scroller;
  const update = () => {
    const box = scroller === document.documentElement ? { top: 0, bottom: innerHeight, height: innerHeight } : scroller.getBoundingClientRect();
    const max = scroller.scrollHeight - scroller.clientHeight;
    for (const { el, anim } of anims) {
      let p${ts ? ": number" : ""};
      ${
        spec.timeline === "view"
          ? "const r = el.getBoundingClientRect();\n      p = (box.bottom - r.top) / (box.height + r.height);"
          : "p = max > 0 ? scroller.scrollTop / max : 1;"
      }
      const local = Math.min(1, Math.max(0, (p - RANGE[0]) / (RANGE[1] - RANGE[0])));
      anim.currentTime = local * 999.9;
    }
  };
  let raf = 0;
  const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
  update();
  target.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    cancelAnimationFrame(raf);
    target.removeEventListener("scroll", onScroll);
    for (const { anim } of anims) anim.cancel();
  };
}`;
}

function waapiFor(c: CompiledPreset, ts: boolean): string {
  if (c.preset.kind === "interaction") return interactionFn(c, ts);
  if (c.preset.kind === "scroll") return scrollFn(c, ts);
  return playFn(c, ts);
}

/* ---------------------------------------------------------------- HTML */

function htmlFor(c: CompiledPreset): string {
  const p = c.preset;
  const b = base(p);
  const used = new Set(c.tracks.map((t) => t.target));
  const el = (t: TargetRole, inner = "", tag = "div") => `<${tag} class="${b}__${t}">${inner}</${tag}>`;
  switch (p.pack) {
    case "arrivals":
    case "departures":
      return `<div class="${b}">\n  ${el("shadow", "", "div")}\n  ${el("subject", "\n    <!-- your card -->\n  ")}\n</div>`;
    case "nudges":
      return `<div class="${b}">\n${used.has("ring") ? `  ${el("ring", "", "span")}\n` : ""}  <button class="${b}__subject" aria-label="Notifications, 3 unread">…</button>\n</div>`;
    case "inkset": {
      const letters = "Inkwell"
        .split("")
        .map((ch, i) => {
          const span = `<span class="${b}__item" style="--i: ${i}">${ch}</span>`;
          return p.maskItems ? `<span class="${b}__mask" style="display: inline-block; overflow: hidden">${span}</span>` : span;
        })
        .join("");
      return `<h1 class="${b}">\n  <span class="${b}__subject" aria-label="Inkwell"><span aria-hidden="true">${letters}</span></span>\n  <span class="${b}__accent" aria-hidden="true"></span>\n</h1>\n<!-- Letters must be inline-block: .${b}__item { display: inline-block; } -->`;
    }
    case "scene-changes":
      return `<div class="${b}" style="position: relative; overflow: hidden">\n  <section class="${b}__outgoing" style="position: absolute; inset: 0">…</section>\n  <section class="${b}__incoming" style="position: absolute; inset: 0">…</section>\n</div>`;
    case "cascades":
      return `<ul class="${b}">\n${[0, 1, 2, 3, 4].map((i) => `  <li class="${b}__item" style="--i: ${i}">…</li>`).join("\n")}\n</ul>\n<!-- Set --i to each item's index${p.staggerFrom === "center" ? " distance from the middle: Math.abs(i - (n - 1) / 2)" : ""}. -->`;
    case "touch":
      return `<button class="${b}" type="button">\n  <span class="${b}__shadow" aria-hidden="true"></span>\n  <span class="${b}__subject">Stamp it</span>\n</button>`;
    case "scroll-lines": {
      const lines: string[] = [`<article class="${b}">`];
      if (used.has("progress")) lines.push(`  <div class="${b}__progress" aria-hidden="true"></div>`);
      if (used.has("header")) lines.push(`  <header class="${b}__header">The lamp room</header>`);
      if (used.has("subject")) lines.push(`  <figure class="${b}__subject"><img src="…" alt="…" /></figure>`);
      if (used.has("back") || used.has("front")) lines.push(`  <figure style="overflow: hidden">\n    <div class="${b}__back">…</div>\n    <div class="${b}__front">…</div>\n  </figure>`);
      if (used.has("item")) lines.push(`  <div class="${b}__item">…</div>\n  <div class="${b}__item">…</div>`);
      lines.push("</article>");
      return lines.join("\n");
    }
  }
}

/* ------------------------------------------------------------- public */

export function generateMotionCode(c: CompiledPreset): MotionCode {
  const pack = getMotionPack(c.preset.pack)!;
  const p = c.preset;
  const head = header(c, pack);
  const css = `/* ${head} */\n\n${p.kind === "interaction" ? cssInteraction(c) : p.kind === "scroll" ? cssScroll(c) : cssPlay(c)}\n`;
  const html = htmlFor(c);
  const waapi = `// ${head}\n// Markup:\n${html
    .split("\n")
    .map((l) => `//   ${l}`)
    .join("\n")}\n\n${waapiFor(c, false)}\n`;

  const name = pascal(p.id);
  const hook =
    p.kind === "play"
      ? `/** Plays ${p.name} on mount (unless playOnMount is false) and returns play() to replay it. */
export function use${name}<T extends HTMLElement>({ playOnMount = true }: { playOnMount?: boolean } = {}) {
  const ref = useRef<T>(null);
  const running = useRef<Animation[]>([]);
  const play = useCallback(() => {
    if (!ref.current) return;
    for (const a of running.current) a.cancel();
    running.current = play${name}(ref.current);
  }, []);
  useEffect(() => {
    if (playOnMount) play();
    return () => {
      for (const a of running.current) a.cancel();
    };
  }, [play, playOnMount]);
  return { ref, play };
}`
      : p.kind === "interaction"
        ? `/** Wires ${p.name} to the element the returned ref is attached to. */
export function use${name}<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => (ref.current ? bind${name}(ref.current) : undefined), []);
  return ref;
}`
        : `/** Binds ${p.name} while mounted. Pass the scrolling element if it isn't the page. */
export function use${name}<T extends HTMLElement>(scroller?: () => HTMLElement | null) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!ref.current) return;
    return bind${name}(ref.current, scroller?.() ?? document.documentElement);
  }, [scroller]);
  return ref;
}`;
  const jsx = html.replace(/class="/g, 'className="').replace(/style="--i: (\d+)"/g, "style={{ \"--i\": $1 } as React.CSSProperties}").replace(/style="([^"]*)"/g, "/* $1 */");
  const usage =
    p.kind === "play"
      ? `// Usage\n// const { ref, play } = use${name}<HTMLDivElement>();\n// return (\n${jsx
          .replace(`className="${base(p)}"`, `ref={ref} className="${base(p)}" onClick={play}`)
          .split("\n")
          .map((l) => `//   ${l}`)
          .join("\n")}\n// );`
      : `// Usage\n// const ref = use${name}<HTMLElement>();\n// return (\n${jsx
          .replace(`className="${base(p)}"`, `ref={ref} className="${base(p)}"`)
          .split("\n")
          .map((l) => `//   ${l}`)
          .join("\n")}\n// );`;
  const react = `"use client";\n\n// ${head}\n// Pair with the CSS export for resting styles, or use this hook on its own.\n\nimport { ${p.kind === "play" ? "useCallback, useEffect, useRef" : "useEffect, useRef"} } from "react";\n\n${waapiFor(c, true)}\n\n${hook}\n\n${usage}\n`;
  return { css, waapi, react, html };
}

/** Every preset in a pack at its default settings: the downloadable stylesheet. */
export function packStylesheet(packId: string): string | null {
  const pack = getMotionPack(packId);
  if (!pack) return null;
  const parts = presetsInPack(pack.id).map((p) => generateMotionCode(compilePreset(p)).css);
  return `/*\n * ${pack.name}: ${pack.kind.toLowerCase()} from the DesignLike motion lab.\n * ${pack.summary}\n * Tune any preset at https://designlike.app/animations\n */\n\n${parts.join("\n\n")}`;
}

/** Every preset in a pack as one Web Animations API module. */
export function packModule(packId: string): string | null {
  const pack = getMotionPack(packId);
  if (!pack) return null;
  const parts = presetsInPack(pack.id).map((p) => waapiFor(compilePreset(p), false));
  // Each preset defines its own order() helper; keep only the first.
  let seen = false;
  const merged = parts.map((src) =>
    src.replace(/function order\([^]*?\n}\n/, (m) => {
      if (seen) return "";
      seen = true;
      return m;
    }),
  );
  return `// ${pack.name}: ${pack.kind.toLowerCase()} from the DesignLike motion lab (Web Animations API).\n// ${pack.summary}\n\n${merged.join("\n\n")}\n`;
}
