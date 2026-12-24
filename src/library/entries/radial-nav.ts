import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, num } from "./_shared";

const ITEMS: { label: string; icon: string }[] = [
  { label: "Home", icon: "M4 11 12 4l8 7M6 9.5V20h12V9.5" },
  { label: "Search", icon: "M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0ZM15.5 15.5 20 20" },
  { label: "Library", icon: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" },
  { label: "Likes", icon: "M12 20c-7-5-9-9-7-12.5C7 4.5 10.5 5 12 8c1.5-3 5-3.5 7-.5 2 3.5 0 7.5-7 12.5Z" },
  { label: "Messages", icon: "M4 5h16v11H9l-5 4z" },
  { label: "Settings", icon: "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" },
  { label: "Profile", icon: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" },
  { label: "Share", icon: "M4 13v7h16v-7M12 3v12M7 8l5-5 5 5" },
];

function rgbOf(hex: string): [number, number, number] {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

/** Second gradient tone: the accent with its hue rotated 24 degrees, a warmer highlight for the enamel. */
export function rnSecond(accent: string): string {
  const [r, g, b] = rgbOf(accent);
  const rad = (24 * Math.PI) / 180;
  const c = Math.cos(rad);
  const sn = Math.sin(rad);
  const m = [
    0.213 + c * 0.787 - sn * 0.213, 0.715 - c * 0.715 - sn * 0.715, 0.072 - c * 0.072 + sn * 0.928,
    0.213 - c * 0.213 + sn * 0.143, 0.715 + c * 0.285 + sn * 0.14, 0.072 - c * 0.072 - sn * 0.283,
    0.213 - c * 0.213 - sn * 0.787, 0.715 - c * 0.715 + sn * 0.715, 0.072 + c * 0.928 + sn * 0.072,
  ];
  const cl = (v: number) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0");
  return "#" + cl(m[0] * r + m[1] * g + m[2] * b) + cl(m[3] * r + m[4] * g + m[5] * b) + cl(m[6] * r + m[7] * g + m[8] * b);
}

export function rnGlow(accent: string): string {
  const [r, g, b] = rgbOf(accent);
  return `rgba(${r},${g},${b},0.22)`;
}

/** Static styles shared by the preview and both outputs. Colours come from --rn-accent, --rn-accent-2 and --rn-glow. */
export const RN_CSS = `.rn { position: relative; width: 0; height: 0; }
.rn ul { margin: 0; padding: 0; list-style: none; }
.rn-ring { position: absolute; left: 0; top: 0; width: calc(var(--rn-r) * 2); height: calc(var(--rn-r) * 2); margin: calc(var(--rn-r) * -1) 0 0 calc(var(--rn-r) * -1); border-radius: 50%; border: 1.5px dashed rgba(38,52,44,.22); background: radial-gradient(closest-side, transparent 62%, rgba(255,255,255,.35)); transform: scale(.3) rotate(-40deg); opacity: 0; transition: transform 900ms linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1), opacity 300ms; pointer-events: none; }
.rn.is-open .rn-ring { transform: scale(1) rotate(0deg); opacity: 1; }
.rn-item { position: absolute; margin: -31px 0 0 -31px; width: 62px; height: 62px; display: grid; place-items: center; border: 0; border-radius: 50%; color: #26342d; cursor: pointer; background: radial-gradient(circle at 34% 26%, #fffdf7, #f3ecdc 48%, #ddd3bf); box-shadow: inset 0 0 0 3px rgba(255,255,255,.5), inset 0 -6px 10px rgba(120,100,70,.22), 0 1px 1px rgba(40,50,40,.3), 0 8px 14px -6px rgba(40,50,40,.45), 0 22px 30px -18px rgba(40,50,40,.5); }
.rn-item::before { content: ""; position: absolute; inset: 4px 9px 55% 9px; border-radius: 50% 50% 40% 40%; background: linear-gradient(rgba(255,255,255,.85), rgba(255,255,255,0)); pointer-events: none; }
.rn-item svg { position: relative; width: 24px; height: 24px; }
.rn-item:hover { color: var(--rn-accent); }
.rn-item[aria-current="page"] { color: #fff8ee; background: radial-gradient(circle at 34% 26%, var(--rn-accent-2), var(--rn-accent) 60%); box-shadow: inset 0 0 0 3px rgba(255,255,255,.28), inset 0 -6px 10px rgba(0,0,0,.18), 0 1px 1px rgba(40,50,40,.3), 0 10px 18px -8px var(--rn-accent); }
.rn-item:focus-visible { outline: 2px solid #26342d; outline-offset: 3px; }
.rn-tip { position: absolute; left: 50%; top: 100%; margin-top: 8px; transform: translateX(-50%); white-space: nowrap; padding: 3px 9px; border-radius: 999px; background: #26342d; color: #f6f0e3; font-size: 12px; font-weight: 600; opacity: 0; pointer-events: none; transition: opacity 150ms; }
.rn-item:hover .rn-tip, .rn-item:focus-visible .rn-tip { opacity: 1; }
.rn-toggle { position: absolute; margin: -42px 0 0 -42px; width: 84px; height: 84px; display: grid; place-items: center; border: 0; border-radius: 50%; color: #fff8ee; cursor: pointer; background: radial-gradient(circle at 32% 24%, rgba(255,255,255,.55), transparent 38%), radial-gradient(circle at 50% 40%, var(--rn-accent-2), var(--rn-accent) 70%); box-shadow: inset 0 0 0 5px #f6f0e3, inset 0 0 0 6px rgba(0,0,0,.08), inset 0 -10px 18px rgba(0,0,0,.22), 0 2px 2px rgba(40,50,40,.3), 0 14px 22px -10px rgba(40,50,40,.55), 0 30px 46px -26px var(--rn-accent); transition: transform 600ms linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1); }
.rn-toggle:active { transform: scale(.93); transition-duration: 100ms; }
.rn-toggle:focus-visible { outline: 2px solid #26342d; outline-offset: 4px; }
.rn-toggle::after { content: ""; position: absolute; inset: -4px; border-radius: 50%; border: 2px solid var(--rn-accent); opacity: 0; animation: rn-pulse 3.2s cubic-bezier(.2,.7,.3,1) 1.2s 3; pointer-events: none; }
.rn.is-open .rn-toggle::after { animation: none; }
.rn-toggle svg { width: 28px; height: 28px; filter: drop-shadow(0 1px 1px rgba(0,0,0,.25)); }
@keyframes rn-pulse { 0% { transform: scale(.95); opacity: .5; } 60%, 100% { transform: scale(1.6); opacity: 0; } }
.rn-stage { overflow: hidden; background: radial-gradient(130% 100% at 50% 50%, transparent 52%, rgba(52,64,50,.3)), radial-gradient(70% 60% at 22% 10%, #f3f5ec, transparent 62%), linear-gradient(170deg, #dfe6d6, #c6cfbb); }
.rn-stage::before { content: ""; position: absolute; left: 50%; top: 50%; width: 120px; height: 30px; margin: 34px 0 0 -54px; border-radius: 50%; background: radial-gradient(closest-side, rgba(40,52,40,.4), transparent); filter: blur(4px); pointer-events: none; }
.rn-stage::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .2 0 0 0 0 .25 0 0 0 0 .2 0 0 0 .1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); mix-blend-mode: multiply; }
@media (prefers-reduced-motion: reduce) { .rn-toggle::after { animation: none; } .rn-ring, .rn-toggle { transition: none; } }`;

const controls: ControlDef[] = [
  { name: "count", label: "Items", type: "range", min: 3, max: 8, step: 1, default: 5 },
  { name: "radius", label: "Radius", type: "range", min: 70, max: 180, step: 2, default: 128, unit: "px" },
  { name: "span", label: "Arc span", type: "range", min: 90, max: 360, step: 10, default: 180, unit: "°" },
  { name: "accent", label: "Accent", type: "color", default: "#e0553b" },
  { name: "stagger", label: "Stagger", type: "range", min: 0, max: 120, step: 5, default: 45, unit: "ms" },
];

export const entry: LibraryEntry = {
  key: "radial-nav",
  name: "Radial nav",
  group: "interactive",
  summary: "An enamelware dial on sage linen: one tomato-red button springs cream enamel destinations out along an arc, one after another.",
  description:
    "Radial nav keeps a handful of destinations behind one round toggle. Opening it springs each item out to its place on an arc, one after another, and closing folds them back in reverse order. The arc can be a tight fan or a full ring.\n\nIt is built for keyboard use from the start. The toggle reports aria-expanded, opening it from the keyboard moves focus to the first item, arrow keys, Home and End move between items, and Escape closes the menu and returns focus to the toggle. Hidden items are removed from the tab order and the accessibility tree.\n\nThe positions are plain trigonometry and the motion is CSS transitions with per-item delays, so there is no animation library and nothing runs while the menu is at rest.",
  controls,
  generate(values) {
    const count = Math.max(1, Math.min(ITEMS.length, Math.round(num(values, "count", 5))));
    const radius = num(values, "radius", 128);
    const span = num(values, "span", 180);
    const accent = color(values, "accent", "#e0553b");
    const accent2 = rnSecond(accent);
    const stagger = num(values, "stagger", 45);
    const itemsLiteral = ITEMS.slice(0, count)
      .map((it) => `  { label: ${JSON.stringify(it.label)}, icon: ${JSON.stringify(it.icon)} },`)
      .join("\n");

    const css = RN_CSS;

    const react = `"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";

const RM = "(prefers-reduced-motion: reduce)";
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(RM);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(RM).matches,
    () => false,
  );
}

export interface RadialNavItem {
  label: string;
  /** SVG path data drawn in a 24×24 box with a 1.8px stroke. */
  icon: string;
}

const DEFAULT_ITEMS: RadialNavItem[] = [
${itemsLiteral}
];

const CSS = ${JSON.stringify(css)};
const SPRING = "linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1)";
const DURATION = 780;

function angleFor(i: number, count: number, span: number): number {
  if (span >= 360) return -90 + (360 / count) * i;
  if (count === 1) return -90;
  return -90 - span / 2 + (span / (count - 1)) * i;
}

export interface RadialNavProps {
  items?: RadialNavItem[];
  /** Distance from the toggle centre to each item, px. */
  radius?: number;
  /** Arc in degrees, centred on "up". 360 makes a full ring. */
  span?: number;
  accent?: string;
  /** Second gradient tone for the glossy buttons. */
  accent2?: string;
  /** Delay between items, ms. */
  stagger?: number;
  label?: string;
  onSelect?: (item: RadialNavItem, index: number) => void;
}

export function RadialNav({
  items = DEFAULT_ITEMS,
  radius = ${radius},
  span = ${span},
  accent = "${accent}",
  accent2 = "${accent2}",
  stagger = ${stagger},
  label = "Quick navigation",
  onSelect,
}: RadialNavProps) {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const focusFirst = useRef(false);
  const listId = useId();
  const count = items.length;

  useEffect(() => {
    if (open && focusFirst.current) {
      focusFirst.current = false;
      itemRefs.current[0]?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (navRef.current && e.target instanceof Node && !navRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const onToggle = (e: MouseEvent<HTMLButtonElement>) => {
    // detail === 0 means keyboard activation (Enter / Space).
    if (!open) focusFirst.current = e.detail === 0;
    setOpen(!open);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const els = itemRefs.current.slice(0, count);
    const idx = els.findIndex((el) => el === document.activeElement);
    if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
      toggleRef.current?.focus();
      return;
    }
    if (idx === -1) {
      if (!open && (e.key === "ArrowUp" || e.key === "ArrowDown") && document.activeElement === toggleRef.current) {
        e.preventDefault();
        focusFirst.current = true;
        setOpen(true);
      }
      return;
    }
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % count;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + count) % count;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = count - 1;
    if (next >= 0) {
      e.preventDefault();
      els[next]?.focus();
    }
  };

  const dur = reduced ? 0 : DURATION;

  return (
    <nav
      ref={navRef}
      aria-label={label}
      onKeyDown={onKeyDown}
      onBlur={(e) => {
        if (open && !(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) setOpen(false);
      }}
      className={"rn" + (open ? " is-open" : "")}
      style={{ "--rn-accent": accent, "--rn-accent-2": accent2, "--rn-glow": "color-mix(in srgb, " + accent + " 22%, transparent)", "--rn-r": radius + "px" } as CSSProperties}
    >
      <style>{CSS}</style>
      <span className="rn-ring" aria-hidden="true" />
      <ul id={listId}>
        {items.map((item, i) => {
          const a = (angleFor(i, count, span) * Math.PI) / 180;
          const x = Math.cos(a) * radius;
          const y = Math.sin(a) * radius;
          const delay = reduced ? 0 : open ? i * stagger : (count - 1 - i) * stagger * 0.6;
          return (
            <li key={item.label}>
              <button
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                type="button"
                className="rn-item"
                aria-label={item.label}
                aria-current={selected === i ? "page" : undefined}
                tabIndex={open ? 0 : -1}
                onClick={() => {
                  setSelected(i);
                  setOpen(false);
                  toggleRef.current?.focus();
                  onSelect?.(item, i);
                }}
                style={{
                  "--i": i,
                  transform: open ? "translate(" + x + "px, " + y + "px) scale(1)" : "translate(0px, 0px) scale(0.3)",
                  opacity: open ? 1 : 0,
                  visibility: open ? "visible" : "hidden",
                  transition:
                    "transform " + dur + "ms " + SPRING + " " + delay + "ms, opacity " + (reduced ? 0 : 220) + "ms ease " + delay + "ms, visibility 0s linear " + (open ? 0 : delay + dur) + "ms",
                } as CSSProperties}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d={item.icon} />
                </svg>
                <span className="rn-tip">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <button
        ref={toggleRef}
        type="button"
        className="rn-toggle"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={label}
        onClick={onToggle}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"
          style={{ transform: "rotate(" + (open ? 135 : 0) + "deg)", transition: "transform " + dur + "ms " + SPRING }}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </nav>
  );
}
`;

    const itemsHtml = ITEMS.slice(0, count)
      .map(
        (it, i) =>
          `    <li><button type="button" class="rn-item" style="--i: ${i}" aria-label="${it.label}" tabindex="-1"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${it.icon}"/></svg><span class="rn-tip">${it.label}</span></button></li>`,
      )
      .join("\n");

    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Radial nav</title>
<style>
  html, body { margin: 0; height: 100%; font-family: system-ui, sans-serif; }
  .rn-stage { position: relative; min-height: 100%; display: grid; place-items: center; --rn-glow: ${rnGlow(accent)}; }
  .rn { --rn-accent: ${accent}; --rn-accent-2: ${accent2}; --rn-r: ${radius}px; }
  ${css.replace(/\n/g, "\n  ")}
  .rn-toggle svg { transition: transform 700ms linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1); }
  .rn-toggle[aria-expanded="true"] svg { transform: rotate(135deg); }
  .rn-status { position: fixed; bottom: 14px; left: 18px; color: #5d6a5f; font-size: 13px; margin: 0; }
  @media (prefers-reduced-motion: reduce) { .rn-item, .rn-toggle svg { transition-duration: 0s !important; transition-delay: 0s !important; } }
</style>
</head>
<body>
<div class="rn-stage">
<nav class="rn" aria-label="Quick navigation">
  <span class="rn-ring" aria-hidden="true"></span>
  <ul id="rn-list">
${itemsHtml}
  </ul>
  <button type="button" class="rn-toggle" aria-expanded="false" aria-controls="rn-list" aria-label="Quick navigation">
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
  </button>
</nav>
</div>
<p class="rn-status" aria-live="polite">Open the dial and pick a destination</p>
<script>
(() => {
  const radius = ${radius}, span = ${span}, stagger = ${stagger}, DURATION = 780, SPRING = "linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1)";
  const nav = document.querySelector(".rn");
  const toggle = nav.querySelector(".rn-toggle");
  const items = Array.from(nav.querySelectorAll(".rn-item"));
  const status = document.querySelector(".rn-status");
  const count = items.length;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let open = false;
  function angleFor(i) {
    if (span >= 360) return -90 + (360 / count) * i;
    if (count === 1) return -90;
    return -90 - span / 2 + (span / (count - 1)) * i;
  }
  function render() {
    const dur = reduced ? 0 : DURATION;
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    items.forEach((el, i) => {
      const a = (angleFor(i) * Math.PI) / 180;
      const delay = reduced ? 0 : open ? i * stagger : (count - 1 - i) * stagger * 0.6;
      el.tabIndex = open ? 0 : -1;
      el.style.transform = open ? "translate(" + Math.cos(a) * radius + "px, " + Math.sin(a) * radius + "px) scale(1)" : "translate(0px, 0px) scale(0.3)";
      el.style.opacity = open ? "1" : "0";
      el.style.visibility = open ? "visible" : "hidden";
      el.style.transition = "transform " + dur + "ms " + SPRING + " " + delay + "ms, opacity " + (reduced ? 0 : 220) + "ms ease " + delay + "ms, visibility 0s linear " + (open ? 0 : delay + dur) + "ms";
    });
  }
  function setOpen(v, focusFirst) {
    open = v;
    render();
    if (v && focusFirst) requestAnimationFrame(() => items[0].focus());
  }
  toggle.addEventListener("click", (e) => setOpen(!open, e.detail === 0));
  items.forEach((el, i) => el.addEventListener("click", () => {
    items.forEach((x) => x.removeAttribute("aria-current"));
    el.setAttribute("aria-current", "page");
    status.textContent = el.getAttribute("aria-label") + " selected";
    setOpen(false);
    toggle.focus();
  }));
  nav.addEventListener("keydown", (e) => {
    const idx = items.indexOf(document.activeElement);
    if (e.key === "Escape" && open) { e.preventDefault(); setOpen(false); toggle.focus(); return; }
    if (idx === -1) {
      if (!open && (e.key === "ArrowUp" || e.key === "ArrowDown") && document.activeElement === toggle) { e.preventDefault(); setOpen(true, true); }
      return;
    }
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % count;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + count) % count;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = count - 1;
    if (next >= 0) { e.preventDefault(); items[next].focus(); }
  });
  nav.addEventListener("focusout", (e) => { if (open && !nav.contains(e.relatedTarget)) setOpen(false); });
  document.addEventListener("pointerdown", (e) => { if (open && !nav.contains(e.target)) setOpen(false); });
  render();
})();
</script>
</body>
</html>
`;
    return { react, css, html: htmlOut };
  },
  dependencies: [],
  install: ["Copy radial-nav.tsx into your components folder.", "Place <RadialNav /> inside a positioned element; the toggle is centred on that point."],
  usage: `<div style={{ position: "fixed", right: 120, bottom: 120 }}>\n  <RadialNav span={180} onSelect={(item) => router.push("/" + item.label.toLowerCase())} />\n</div>`,
  accessibility:
    "The toggle is a <button> with aria-expanded and aria-controls. Opening from the keyboard (or ArrowUp/ArrowDown on the toggle) moves focus to the first item; arrow keys, Home and End move between items; Escape closes and returns focus to the toggle; tabbing away or pressing outside closes it. Closed items are visibility: hidden and tabindex -1, so they leave the tab order and the accessibility tree. Every item has an accessible name and a visible label on hover and focus, and the current item uses aria-current. With prefers-reduced-motion the fan opens and closes instantly.",
  browserNotes: "CSS transitions with per-item delays; the selected-item tint uses color-mix(), available in all evergreen browsers since 2023.",
  tags: ["navigation", "menu", "radial", "fab", "keyboard"],
  tier: "premium",
  price: { amountMinor: 400, currency: "USD" },
  tone: "light",
};
