/**
 * Quire animated icons. Same drawings as the static set, with one micro-animation
 * each. Pure CSS: a scoped stylesheet is hoisted once per icon via React 19's
 * <style href precedence>. Nothing moves at rest.
 *
 * Triggers:
 * - "hover": the icon itself, or any ancestor link/button/summary/label/[data-icon-trigger],
 *   is hovered or keyboard-focused; or an ancestor has data-active="true".
 * - "state": the icon reflects state. It changes while an ancestor has
 *   data-active="true" or aria-expanded="true" (menu → close, chevron flips, loader spins).
 *
 * prefers-reduced-motion: every animation and transition is switched off; state
 * icons still change, instantly.
 */
import { createElement, type ReactNode } from "react";
import { buildChildren, f, serializeNodes, rootAttrs, type IconDef, type Part, type PartSpec } from "./core";
import { renderNodes, type IconProps } from "./icon";
import * as d from "./defs";

export interface AnimatedDef {
  name: string;
  /** What the motion is, shown in the /icons browser. */
  motion: string;
  trigger: "hover" | "state";
  parts: Part[];
  css: string;
}

const SPRING = "cubic-bezier(.34,1.56,.64,1)";
const SPRING_SOFT = "cubic-bezier(.22,1.3,.36,1)";
const OUT = "cubic-bezier(.16,1,.3,1)";

const hover = (n: string) =>
  `:is(.dla-${n}:hover,:is(a,button,summary,label,[role="button"],[data-icon-trigger]):is(:hover,:focus-visible) .dla-${n},[data-active="true"] .dla-${n},.dla-${n}[data-active="true"])`;
const state = (n: string) =>
  `:is([data-active="true"] .dla-${n},.dla-${n}[data-active="true"],[aria-expanded="true"] .dla-${n},[aria-expanded="true"].dla-${n})`;

/** Assign animation groups (and draw-on lengths) to a static definition's parts by index. */
function grouped(def: IconDef, groups: (string | undefined)[], draw: number[] = []): PartSpec[] {
  return def.parts.map((p, i) => {
    const s: PartSpec = typeof p === "string" ? { d: p } : { ...p };
    if (groups[i]) s.g = groups[i];
    if (draw.includes(i)) s.pl = true;
    return s;
  });
}

function anim(name: string, motion: string, trigger: AnimatedDef["trigger"], parts: PartSpec[], css: (n: string) => string): AnimatedDef {
  return { name, motion, trigger, parts, css: css(name) };
}

export const animatedDefs: AnimatedDef[] = [
  anim("bell", "Rings: swings from the crown, the clapper follows a beat later", "hover", grouped(d.bell, ["swing", "swing", "clap"]), (n) => `
@keyframes dla-${n}-swing{0%{transform:rotate(0)}15%{transform:rotate(16deg)}32%{transform:rotate(-12deg)}50%{transform:rotate(8deg)}68%{transform:rotate(-4deg)}84%{transform:rotate(2deg)}100%{transform:rotate(0)}}
@keyframes dla-${n}-clap{0%,10%{transform:translateX(0)}30%{transform:translateX(-2px)}52%{transform:translateX(1.6px)}72%{transform:translateX(-.8px)}100%{transform:translateX(0)}}
.dla-${n} .dla-g-swing{transform-origin:12px 3.5px}
${hover(n)} .dla-g-swing{animation:dla-${n}-swing .9s ${OUT}}
${hover(n)} .dla-g-clap{animation:dla-${n}-clap .9s ${OUT} .06s}`),

  anim("check", "Draws on, left to right", "hover", grouped(d.check, ["tick"], [0]), (n) => `
@keyframes dla-${n}-draw{0%{stroke-dashoffset:1}100%{stroke-dashoffset:0}}
.dla-${n} .dla-g-tick path{stroke-dasharray:1}
${hover(n)} .dla-g-tick path{animation:dla-${n}-draw .5s ${OUT}}`),

  anim("check-circle", "The tick redraws inside the ring", "hover", grouped(d.checkCircle, [undefined, "tick"], [1]), (n) => `
@keyframes dla-${n}-draw{0%{stroke-dashoffset:1}100%{stroke-dashoffset:0}}
@keyframes dla-${n}-ring{0%{transform:scale(1)}40%{transform:scale(.92)}100%{transform:scale(1)}}
.dla-${n} .dla-g-tick path{stroke-dasharray:1}
.dla-${n}>path:first-of-type{transform-origin:12px 12px}
${hover(n)} .dla-g-tick path{animation:dla-${n}-draw .55s ${OUT} .08s backwards}
${hover(n)}>path:first-of-type{animation:dla-${n}-ring .5s ${SPRING}}`),

  anim("trash", "The lid lifts and tilts off the can", "hover", grouped(d.trash, ["lid", "lid"]), (n) => `
.dla-${n} .dla-g-lid{transform-origin:4px 6px;transition:transform .45s ${SPRING}}
${hover(n)} .dla-g-lid{transform:translateY(-1.75px) rotate(-14deg)}`),

  anim("heart", "Beats twice, like a pulse", "hover", grouped(d.heart, ["beat"]), (n) => `
@keyframes dla-${n}-beat{0%{transform:scale(1)}16%{transform:scale(1.18)}30%{transform:scale(.96)}46%{transform:scale(1.1)}64%{transform:scale(.99)}100%{transform:scale(1)}}
.dla-${n} .dla-g-beat{transform-origin:12px 13px}
${hover(n)} .dla-g-beat{animation:dla-${n}-beat .9s ${OUT}}`),

  anim("refresh", "Spins once and overshoots into place", "hover", grouped(d.refresh, ["spin", "spin"]), (n) => `
@keyframes dla-${n}-spin{0%{transform:rotate(0)}75%{transform:rotate(372deg)}100%{transform:rotate(360deg)}}
.dla-${n} .dla-g-spin{transform-origin:12px 13px}
${hover(n)} .dla-g-spin{animation:dla-${n}-spin .8s ${OUT}}`),

  anim("reset", "Winds back once, counter-clockwise", "hover", grouped(d.reset, ["spin", "spin"]), (n) => `
@keyframes dla-${n}-spin{0%{transform:rotate(0)}75%{transform:rotate(-372deg)}100%{transform:rotate(-360deg)}}
.dla-${n} .dla-g-spin{transform-origin:12px 13px}
${hover(n)} .dla-g-spin{animation:dla-${n}-spin .8s ${OUT}}`),

  anim("download", "The arrow drops into the tray and bounces", "hover", grouped(d.download, ["arrow", "arrow"]), (n) => `
@keyframes dla-${n}-drop{0%{transform:translateY(0)}35%{transform:translateY(3px)}60%{transform:translateY(-1px)}80%{transform:translateY(.4px)}100%{transform:translateY(0)}}
${hover(n)} .dla-g-arrow{animation:dla-${n}-drop .7s ${OUT}}`),

  anim("upload", "The arrow lifts out of the tray", "hover", grouped(d.upload, ["arrow", "arrow"]), (n) => `
@keyframes dla-${n}-lift{0%{transform:translateY(0)}35%{transform:translateY(-2.5px)}60%{transform:translateY(1px)}80%{transform:translateY(-.4px)}100%{transform:translateY(0)}}
${hover(n)} .dla-g-arrow{animation:dla-${n}-lift .7s ${OUT}}`),

  anim("menu", "Morphs into a close mark while its menu is open", "state", grouped(d.menu, ["top", "mid", "bot"]), (n) => `
.dla-${n} .dla-g-top{transform-origin:12px 6.5px}
.dla-${n} .dla-g-bot{transform-origin:12px 17.5px}
.dla-${n} .dla-g-mid{transform-origin:12px 12px}
.dla-${n} :is(.dla-g-top,.dla-g-bot,.dla-g-mid){transition:transform .5s ${SPRING_SOFT},opacity .2s linear}
${state(n)} .dla-g-top{transform:translateY(5.5px) rotate(45deg) scaleX(.8)}
${state(n)} .dla-g-bot{transform:translateY(-5.5px) rotate(-45deg) scaleX(.8)}
${state(n)} .dla-g-mid{transform:scaleX(0);opacity:0}`),

  anim("eye", "Blinks once", "hover", grouped(d.eye, ["lid", "lid"]), (n) => `
@keyframes dla-${n}-blink{0%,100%{transform:scaleY(1)}40%{transform:scaleY(.08)}60%{transform:scaleY(.08)}}
.dla-${n} .dla-g-lid{transform-origin:12px 12px}
${hover(n)} .dla-g-lid{animation:dla-${n}-blink .42s ${OUT}}`),

  anim("copy", "The front sheet slides off the one behind it", "hover", grouped(d.copy, ["front"]), (n) => `
.dla-${n} .dla-g-front{transition:transform .45s ${SPRING}}
${hover(n)} .dla-g-front{transform:translate(1px,1px)}`),

  anim("search", "The lens sweeps side to side", "hover", grouped(d.search, ["lens", "lens"]), (n) => `
@keyframes dla-${n}-sweep{0%{transform:rotate(0)}30%{transform:rotate(-14deg)}62%{transform:rotate(8deg)}100%{transform:rotate(0)}}
.dla-${n} .dla-g-lens{transform-origin:17px 17px}
${hover(n)} .dla-g-lens{animation:dla-${n}-sweep .75s ${OUT}}`),

  anim("settings", "The gear turns one tooth around a still hub", "hover", grouped(d.settings, ["cog"]), (n) => `
.dla-${n} .dla-g-cog{transform-origin:12px 12px;transition:transform .7s ${SPRING_SOFT}}
${hover(n)} .dla-g-cog{transform:rotate(45deg)}`),

  anim("star", "Pops and turns one point", "hover", grouped(d.star, ["pop"]), (n) => `
@keyframes dla-${n}-pop{0%{transform:scale(1) rotate(0)}40%{transform:scale(1.2) rotate(36deg)}70%{transform:scale(.96) rotate(76deg)}100%{transform:scale(1) rotate(72deg)}}
.dla-${n} .dla-g-pop{transform-origin:12px 12.6px}
${hover(n)} .dla-g-pop{animation:dla-${n}-pop .7s ${OUT}}`),

  anim("bookmark", "Drops in and settles", "hover", grouped(d.bookmark, ["tab"]), (n) => `
@keyframes dla-${n}-drop{0%{transform:translateY(0)}30%{transform:translateY(-2.5px)}65%{transform:translateY(.8px)}100%{transform:translateY(0)}}
${hover(n)} .dla-g-tab{animation:dla-${n}-drop .6s ${OUT}}`),

  anim("send", "Flies off the corner and arrives back", "hover", grouped(d.send, ["plane", "plane"]), (n) => `
@keyframes dla-${n}-fly{0%{transform:translate(0,0);opacity:1}40%{transform:translate(7px,-7px);opacity:0}41%{transform:translate(-7px,7px);opacity:0}100%{transform:translate(0,0);opacity:1}}
${hover(n)} .dla-g-plane{animation:dla-${n}-fly .8s ${OUT}}`),

  anim("lock", "The shackle lifts", "hover", grouped(d.lock, [undefined, "shackle"]), (n) => `
.dla-${n} .dla-g-shackle{transition:transform .5s ${SPRING}}
${hover(n)} .dla-g-shackle{transform:translateY(-2px)}`),

  anim("sparkle", "Twinkles", "hover", grouped(d.sparkle, ["star"]), (n) => `
@keyframes dla-${n}-tw{0%{transform:scale(1) rotate(0)}35%{transform:scale(.7) rotate(-20deg)}70%{transform:scale(1.12) rotate(8deg)}100%{transform:scale(1) rotate(0)}}
.dla-${n} .dla-g-star{transform-origin:12px 12px}
${hover(n)} .dla-g-star{animation:dla-${n}-tw .7s ${OUT}}`),

  anim("arrow-right", "Nudges forward", "hover", grouped(d.arrowRight, ["arrow", "arrow"]), (n) => `
.dla-${n} .dla-g-arrow{transition:transform .45s ${SPRING}}
${hover(n)} .dla-g-arrow{transform:translateX(2.5px)}`),

  anim("external-link", "The arrow leans out of the box", "hover", grouped(d.externalLink, [undefined, "arrow", "arrow"]), (n) => `
.dla-${n} .dla-g-arrow{transition:transform .45s ${SPRING}}
${hover(n)} .dla-g-arrow{transform:translate(1.5px,-1.5px)}`),

  anim("zap", "Strikes: a quick flash and kick", "hover", grouped(d.zap, ["bolt"]), (n) => `
@keyframes dla-${n}-strike{0%{transform:translateY(0) scale(1);opacity:1}20%{transform:translateY(-1.5px) scale(1.06);opacity:.35}40%{opacity:1}55%{transform:translateY(.8px) scale(.98)}100%{transform:none;opacity:1}}
.dla-${n} .dla-g-bolt{transform-origin:12px 12px}
${hover(n)} .dla-g-bolt{animation:dla-${n}-strike .55s ${OUT}}`),

  anim("sun", "The rays turn an eighth around a breathing core", "hover", grouped(d.sun, ["core", "rays", "rays", "rays", "rays", "rays", "rays", "rays", "rays"]), (n) => `
.dla-${n} :is(.dla-g-rays,.dla-g-core){transform-origin:12px 12px}
.dla-${n} .dla-g-rays{transition:transform .8s ${SPRING_SOFT}}
.dla-${n} .dla-g-core{transition:transform .5s ${SPRING}}
${hover(n)} .dla-g-rays{transform:rotate(45deg)}
${hover(n)} .dla-g-core{transform:scale(.85)}`),

  anim("moon", "Rocks like a cradle", "hover", grouped(d.moon, ["moon"]), (n) => `
@keyframes dla-${n}-rock{0%{transform:rotate(0)}30%{transform:rotate(-18deg)}62%{transform:rotate(7deg)}100%{transform:rotate(0)}}
.dla-${n} .dla-g-moon{transform-origin:12px 12px}
${hover(n)} .dla-g-moon{animation:dla-${n}-rock .8s ${OUT}}`),

  anim("chevron-down", "Flips while its panel is open", "state", grouped(d.chevronDown, ["chev"]), (n) => `
.dla-${n} .dla-g-chev{transform-origin:12px 12.5px;transition:transform .45s ${SPRING}}
${state(n)} .dla-g-chev{transform:rotate(180deg)}`),

  anim("plus", "Turns a quarter, ready to add", "hover", grouped(d.plus, ["cross", "cross"]), (n) => `
.dla-${n} .dla-g-cross{transform-origin:12px 12px;transition:transform .5s ${SPRING}}
${hover(n)} .dla-g-cross{transform:rotate(90deg)}`),

  anim("loader", "Spins while active, rests as an open ring", "state", grouped(d.loader, ["ring"]), (n) => `
@keyframes dla-${n}-spin{to{transform:rotate(360deg)}}
.dla-${n} .dla-g-ring{transform-origin:12px 12px}
${state(n)} .dla-g-ring{animation:dla-${n}-spin .9s linear infinite}`),
];

export const ANIMATED_BASE_CSS = `.dla g{transform-box:view-box}
@media (prefers-reduced-motion:reduce){.dla,.dla *{animation:none!important;transition-duration:0s!important}}`;

function animatedNodes(def: AnimatedDef, sw: number) {
  return buildChildren({ parts: def.parts }, "outline", sw, "");
}

export function AnimatedIcon({
  def,
  size = 24,
  strokeWidth = 1.5,
  className,
  "aria-label": label,
  ...rest
}: Omit<IconProps, "variant"> & { def: AnimatedDef }): ReactNode {
  return (
    <>
      {createElement("style", { href: "quire-anim-base", precedence: "quire" }, ANIMATED_BASE_CSS)}
      {createElement("style", { href: `quire-anim-${def.name}`, precedence: "quire" }, def.css)}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={f(strokeWidth)}
        strokeLinecap="round"
        strokeLinejoin="round"
        focusable="false"
        data-icon={def.name}
        className={`quire dla dla-${def.name}${className ? ` ${className}` : ""}`}
        {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
        {...rest}
      >
        {renderNodes(animatedNodes(def, strokeWidth))}
      </svg>
    </>
  );
}

/** Standalone animated SVG file: the stylesheet is embedded, it animates when hovered inline in HTML. */
export function animatedToSvg(def: AnimatedDef, opts: { size?: number; strokeWidth?: number } = {}): string {
  const sw = opts.strokeWidth ?? 1.5;
  const attrs = Object.entries({ ...rootAttrs(opts.size ?? 24, sw), class: `dla dla-${def.name}` })
    .map(([k, v]) => ` ${k}="${v}"`)
    .join("");
  return `<svg${attrs}>\n  <style>${ANIMATED_BASE_CSS}${def.css}\n  </style>\n${serializeNodes(animatedNodes(def, sw))}\n</svg>\n`;
}

export function getAnimatedDef(name: string): AnimatedDef | undefined {
  return animatedDefs.find((a) => a.name === name);
}
