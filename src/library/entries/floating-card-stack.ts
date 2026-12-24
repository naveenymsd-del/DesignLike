import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, num, str } from "./_shared";

const controls: ControlDef[] = [
  { name: "count", label: "Cards", type: "range", min: 3, max: 6, step: 1, default: 5 },
  { name: "accent", label: "Accent", type: "color", default: "#ff7a2f" },
  {
    name: "fling",
    label: "Fling direction",
    type: "select",
    options: [
      { value: "right", label: "Right" },
      { value: "left", label: "Left" },
      { value: "up", label: "Up" },
    ],
    default: "right",
  },
  { name: "spread", label: "Stack offset", type: "range", min: 4, max: 28, step: 1, default: 16, unit: "px" },
  { name: "tilt", label: "Fan tilt", type: "range", min: 0, max: 10, step: 0.5, default: 5, unit: "°" },
  { name: "float", label: "Float height", type: "range", min: 0, max: 16, step: 1, default: 8, unit: "px" },
];

/** Original line-art for each card, drawn on a 200 × 250 grid in white. */
function artSvg(i: number): string {
  const s = 'stroke="#fff" fill="none"';
  let body = "";
  switch (i % 6) {
    case 0:
      body = `<circle cx="138" cy="74" r="28" fill="#fff" fill-opacity=".9"/><circle cx="138" cy="74" r="48" ${s} stroke-opacity=".5" stroke-width="1.5"/><circle cx="138" cy="74" r="70" ${s} stroke-opacity=".4" stroke-width="1.5"/><circle cx="138" cy="74" r="94" ${s} stroke-opacity=".16" stroke-width="1.5"/><path d="M0 150h200M0 162h200M0 176h200" ${s} stroke-opacity=".28" stroke-width="2"/>`;
      break;
    case 1: {
      for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) body += `<circle cx="${22 + x * 26}" cy="${26 + y * 26}" r="2.4" fill="#fff" fill-opacity="${(0.2 + ((x + y) % 4) * 0.12).toFixed(2)}"/>`;
      body += `<circle cx="100" cy="92" r="52" ${s} stroke-opacity=".75" stroke-width="2.5"/>`;
      break;
    }
    case 2:
      body = [0, 1, 2, 3]
        .map((k) => `<path d="M-10 ${70 + k * 24}q35-26 70 0t70 0t70 0" ${s} stroke-opacity="${(0.85 - k * 0.18).toFixed(2)}" stroke-width="3"/>`)
        .join("");
      break;
    case 3:
      body = [60, 95, 130, 165, 200]
        .map((r, k) => `<path d="M200 0a${r} ${r} 0 0 1-${r} ${r}" ${s} stroke-opacity="${(0.8 - k * 0.14).toFixed(2)}" stroke-width="${10 - k * 1.6}"/>`)
        .join("");
      break;
    case 4:
      body = `<path d="M128 34a56 56 0 1 0 46 92a44 44 0 1 1-46-92Z" fill="#fff" fill-opacity=".92"/><circle cx="44" cy="40" r="2.5" fill="#fff"/><circle cx="70" cy="104" r="1.8" fill="#fff" fill-opacity=".7"/><circle cx="26" cy="128" r="1.6" fill="#fff" fill-opacity=".6"/><circle cx="182" cy="34" r="1.6" fill="#fff" fill-opacity=".6"/>`;
      break;
    default:
      body = [0, 30, 60, 90]
        .map((a, k) => `<ellipse cx="104" cy="92" rx="78" ry="26" transform="rotate(${a - 20} 104 92)" ${s} stroke-opacity="${(0.75 - k * 0.12).toFixed(2)}" stroke-width="2"/>`)
        .join("") + `<circle cx="104" cy="92" r="12" fill="#fff"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250" preserveAspectRatio="xMidYMin slice">${body}</svg>`;
}

function artUrl(i: number): string {
  return `url('data:image/svg+xml,${encodeURIComponent(artSvg(i))}')`;
}

export interface StackCardDef {
  title: string;
  sub: string;
  c1: string;
  c2: string;
  c3: string;
  art: string;
}

/** Six curated cards. Card one takes the accent as its key colour. */
export function fcsCards(accent: string): StackCardDef[] {
  const base = [
    { title: "Field notes", sub: "A guide to slow mornings", c1: accent, c2: "#ffd36e", c3: "#8c2f1e" },
    { title: "Harbour lights", sub: "Ferries after dusk", c1: "#ffb347", c2: "#d9523b", c3: "#1f3a52" },
    { title: "Salt and cedar", sub: "Coastal cabins, vol. 2", c1: "#9fd8cf", c2: "#3f8f8a", c3: "#1d4b4c" },
    { title: "Quiet hours", sub: "Orchards in late June", c1: "#e9e2a6", c2: "#7fa36b", c3: "#2f4a35" },
    { title: "Paper moon", sub: "Small stories after dark", c1: "#ffe0b8", c2: "#e48a5c", c3: "#6d2f3a" },
    { title: "Low tide", sub: "Field recordings", c1: "#bfe0ec", c2: "#5b8db5", c3: "#223a5e" },
  ];
  return base.map((c, i) => ({ ...c, art: artUrl(i) }));
}

export const FCS_CSS = `.fcs-stage { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; padding-top: 4%; box-sizing: border-box; overflow: hidden; background: radial-gradient(130% 100% at 50% 45%, transparent 55%, rgba(120,60,30,.22)), radial-gradient(70% 60% at 18% 6%, #fff5ec, transparent 60%), linear-gradient(172deg, #f6dcc9, #e7bea4); }
.fcs-stage::after { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 5; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .25 0 0 0 0 .18 0 0 0 .11 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); mix-blend-mode: multiply; }
.fcs-pile { position: relative; aspect-ratio: 4 / 5; container-type: size; }
.fcs-pile::after { content: ""; position: absolute; left: 6%; right: 6%; bottom: -9%; height: 12%; border-radius: 50%; background: radial-gradient(closest-side, rgba(110,52,24,.5), transparent); z-index: -1; filter: blur(3px); }
.fcs-card { position: absolute; inset: 0; padding: 0; border: 0; border-radius: 7cqw; background: none; cursor: pointer; text-align: left; font: inherit; transition: transform 820ms linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1), opacity 300ms; }
.fcs-card.is-flung { transition-duration: 520ms, 300ms; transition-timing-function: cubic-bezier(.3,.7,.2,1), ease; }
.fcs-card:focus-visible { outline: 2px solid #fff; outline-offset: 5px; }
.fcs-face { position: relative; display: flex; flex-direction: column; justify-content: space-between; width: 100%; height: 100%; box-sizing: border-box; padding: 7.5cqw; border-radius: 7cqw; overflow: hidden; color: #fff;
  background: var(--art) center top / 100% auto no-repeat, radial-gradient(150% 95% at 0% 0%, var(--c1), transparent 68%), radial-gradient(140% 110% at 100% 100%, var(--c2), transparent 66%), linear-gradient(165deg, var(--c3), #1a1310 115%);
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.18), inset 0 1px 0 rgba(255,255,255,.4), 0 1px 2px rgba(90,40,20,.3), 0 18px 26px -14px rgba(90,40,20,.45), 0 44px 70px -36px rgba(90,40,20,.55); transition: filter 500ms; }
.fcs-face::after { content: ""; position: absolute; inset: 0; background: linear-gradient(125deg, rgba(255,255,255,.3), rgba(255,255,255,0) 36%), linear-gradient(to top, rgba(0,0,0,.45), transparent 45%); pointer-events: none; }
.fcs-face > * { position: relative; z-index: 1; }
.fcs-card.is-back .fcs-face { filter: brightness(.62) saturate(.85); }
.fcs-chip { align-self: flex-start; display: inline-flex; align-items: center; gap: .5em; font-size: 4.6cqw; font-weight: 600; padding: .45em .9em; border-radius: 999px; background: rgba(255,255,255,.16); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); box-shadow: inset 0 0 0 1px rgba(255,255,255,.28); }
.fcs-chip i { width: .6em; height: .6em; border-radius: 50%; background: var(--c1); box-shadow: 0 0 10px var(--c1); }
.fcs-title { display: block; font-weight: 700; letter-spacing: -0.035em; line-height: .98; font-size: 12.5cqw; }
.fcs-sub { display: block; margin-top: .55em; font-size: 4.8cqw; opacity: .8; }
.fcs-card.is-top:not(.is-flung) .fcs-face { animation: fcs-float 4.2s ease-in-out infinite; }
@keyframes fcs-float { 50% { transform: translateY(calc(var(--fcs-amp) * -1px)) rotate(-.7deg); } }
.fcs-nav { display: flex; gap: 8px; }
.fcs-btn { font: inherit; font-size: 13px; font-weight: 600; padding: 8px 14px; border-radius: 999px; border: 0; background: #2b1d17; color: #fbefe4; cursor: pointer; box-shadow: 0 8px 16px -8px rgba(90,40,20,.5); }
.fcs-btn:hover { background: #4a3127; }
.fcs-btn:focus-visible { outline: 2px solid #2b1d17; outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .fcs-card { transition: none; } .fcs-card.is-top .fcs-face { animation: none; } }`;

export const FCS_FLINGS: Record<string, string> = {
  left: "translate(-135%, 6%) rotate(-18deg)",
  up: "translate(0, -125%) rotate(-5deg)",
  right: "translate(135%, 6%) rotate(18deg)",
};

function alpha(hex: string, a: number): string {
  const s = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const v = parseInt(s, 16);
  return `rgba(${(v >> 16) & 255},${(v >> 8) & 255},${v & 255},${a})`;
}
export function fcsGlow(accent: string): string {
  return alpha(accent, 0.38);
}

/** Transform for a card at stack position `pos`. */
export function fcsPose(pos: number, spread: number, tilt: number): string {
  const side = pos % 2 === 0 ? -1 : 1;
  return `translateY(${-pos * spread}px) scale(${(1 - pos * 0.06).toFixed(2)}) rotate(${pos === 0 ? 0 : +(side * tilt * (0.6 + pos * 0.4)).toFixed(2)}deg)`;
}

export const entry: LibraryEntry = {
  key: "floating-card-stack",
  name: "Floating card stack",
  group: "interactive",
  summary: "A fanned stack of printed travel postcards on a peach studio sweep: the top card floats, flings away on a spring and tucks in behind the others.",
  description:
    "Cards sit in a loose fan, each one offset, scaled, rotated and dimmed a little more than the one in front, so the pile reads with real depth. Every card is art-directed: a layered gradient in its own palette, original line art, a glass chip and a glossy sheen. The top card drifts on a slow float. Click it, use the buttons or press the arrow keys and it is flung off to the side, then slides back in at the bottom of the pile, passing behind the rest because its stacking order changes the moment it leaves.\n\nThe stack is plain React state and CSS transitions, with no animation library. Type inside the cards scales with the card through container query units, so the pile works from a sidebar thumbnail to a full hero.\n\nOnly the top card is focusable; the others are inert and hidden from assistive technology, and a polite live region announces which card is now on top. Use it for testimonials, onboarding tips, feature highlights or a playful portfolio index.",
  controls,
  generate(values) {
    const all = fcsCards(color(values, "accent", "#ff7a2f"));
    const count = Math.max(3, Math.min(all.length, Math.round(num(values, "count", 5))));
    const accent = color(values, "accent", "#ff7a2f");
    const flingKey = str(values, "fling", "right");
    const fling = FCS_FLINGS[flingKey] ?? FCS_FLINGS.right;
    const spread = num(values, "spread", 16);
    const tilt = num(values, "tilt", 5);
    const float = num(values, "float", 8);
    const cards = all.slice(0, count);
    const cardsLiteral =
      "[\n" +
      cards
        .map((c) => `  { title: ${JSON.stringify(c.title)}, sub: ${JSON.stringify(c.sub)}, c1: "${c.c1}", c2: "${c.c2}", c3: "${c.c3}", art: ${JSON.stringify(c.art)} },`)
        .join("\n") +
      "\n]";
    const glow = fcsGlow(accent);

    const react = `"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent } from "react";

export interface StackCard {
  title: string;
  sub: string;
  /** Gradient colours: key light, second light, base. */
  c1: string;
  c2: string;
  c3: string;
  /** CSS url() for the card's line art (any image works). */
  art: string;
}

export interface FloatingCardStackProps {
  cards?: StackCard[];
  className?: string;
}

const DEFAULT_CARDS: StackCard[] = ${cardsLiteral};

const FLING_MS = 440;
const FLING = "${fling}";
const SPREAD = ${spread};
const TILT = ${tilt};
const FLOAT = ${float};
const CSS = ${JSON.stringify(FCS_CSS)};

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

function pose(pos: number): string {
  const side = pos % 2 === 0 ? -1 : 1;
  return "translateY(" + -pos * SPREAD + "px) scale(" + (1 - pos * 0.06).toFixed(2) + ") rotate(" + (pos === 0 ? 0 : +(side * TILT * (0.6 + pos * 0.4)).toFixed(2)) + "deg)";
}

export function FloatingCardStack({ cards = DEFAULT_CARDS, className }: FloatingCardStackProps) {
  const reduced = useReducedMotion();
  const [order, setOrder] = useState(() => cards.map((_, i) => i));
  const [flinging, setFlinging] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const next = () => {
    if (flinging !== null) return;
    if (reduced) {
      setOrder((o) => [...o.slice(1), o[0]]);
      return;
    }
    setFlinging(order[0]);
    timer.current = window.setTimeout(() => {
      setOrder((o) => [...o.slice(1), o[0]]);
      setFlinging(null);
    }, FLING_MS);
  };
  const prev = () => {
    if (flinging !== null) return;
    setOrder((o) => [o[o.length - 1], ...o.slice(0, -1)]);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next();
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") prev();
    else return;
    e.preventDefault();
  };
  const top = order[0];
  const pad = (v: number) => String(v).padStart(2, "0");

  return (
    <div
      className={"fcs-stage " + (className ?? "")}
      onKeyDown={onKey}
      style={{ minHeight: 520, fontFamily: "system-ui, sans-serif", "--fcs-glow": "${glow}" } as CSSProperties}
    >
      <style>{CSS}</style>
      <div className="fcs-pile" style={{ width: 300 }}>
        {cards.map((card, i) => {
          const pos = order.indexOf(i);
          const flung = flinging === i;
          return (
            <button
              key={card.title}
              type="button"
              inert={pos !== 0}
              aria-hidden={pos !== 0 || undefined}
              aria-label={pos === 0 ? card.title + ". Show next card" : undefined}
              onClick={next}
              className={"fcs-card" + (pos === 0 ? " is-top" : " is-back") + (flung ? " is-flung" : "")}
              style={{ zIndex: cards.length - pos, opacity: pos > 3 ? 0 : 1, transform: flung ? FLING : pose(pos) }}
            >
              <span
                className="fcs-face"
                style={{ "--c1": card.c1, "--c2": card.c2, "--c3": card.c3, "--art": card.art, "--fcs-amp": reduced ? 0 : FLOAT } as CSSProperties}
              >
                <span className="fcs-chip"><i />{pad(i + 1)} / {pad(cards.length)}</span>
                <span>
                  <span className="fcs-title">{card.title}</span>
                  <span className="fcs-sub">{card.sub}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="fcs-nav">
        <button type="button" className="fcs-btn" onClick={prev}>Previous card</button>
        <button type="button" className="fcs-btn" onClick={next}>Next card</button>
      </div>
      <p aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}>
        {"Card " + (top + 1) + " of " + cards.length + ": " + (cards[top]?.title ?? "")}
      </p>
    </div>
  );
}
`;

    const htmlOut = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Floating card stack</title>
<style>
  html, body { margin: 0; height: 100%; font-family: system-ui, sans-serif; }
  .fcs-stage { position: relative; min-height: 100%; --fcs-glow: ${glow}; }
  .fcs-pile { width: 300px; }
  .fcs-card.is-flung { transform: ${fling} !important; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
${FCS_CSS}
</style>
</head>
<body>
<div class="fcs-stage">
  <div class="fcs-pile"></div>
  <div class="fcs-nav"><button type="button" class="fcs-btn" data-dir="prev">Previous card</button><button type="button" class="fcs-btn" data-dir="next">Next card</button></div>
  <p class="sr-only" aria-live="polite"></p>
</div>
<script>
(() => {
  const cards = ${cardsLiteral.replace(/\n/g, "\n  ")};
  const spread = ${spread}, tilt = ${tilt}, float = ${float}, FLING_MS = 440;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.querySelector(".fcs-stage");
  const pile = root.querySelector(".fcs-pile");
  const live = root.querySelector("[aria-live]");
  const pad = (v) => String(v).padStart(2, "0");
  const els = cards.map((card, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "fcs-card";
    const face = document.createElement("span");
    face.className = "fcs-face";
    face.style.setProperty("--c1", card.c1);
    face.style.setProperty("--c2", card.c2);
    face.style.setProperty("--c3", card.c3);
    face.style.setProperty("--art", card.art);
    face.style.setProperty("--fcs-amp", reduced ? "0" : String(float));
    face.innerHTML = '<span class="fcs-chip"><i></i>' + pad(i + 1) + " / " + pad(cards.length) + '</span><span><span class="fcs-title"></span><span class="fcs-sub"></span></span>';
    face.querySelector(".fcs-title").textContent = card.title;
    face.querySelector(".fcs-sub").textContent = card.sub;
    b.append(face);
    b.addEventListener("click", next);
    pile.append(b);
    return b;
  });
  let order = cards.map((_, i) => i), busy = false;
  function pose(pos) {
    const side = pos % 2 === 0 ? -1 : 1;
    return "translateY(" + -pos * spread + "px) scale(" + (1 - pos * 0.06).toFixed(2) + ") rotate(" + (pos === 0 ? 0 : +(side * tilt * (0.6 + pos * 0.4)).toFixed(2)) + "deg)";
  }
  function layout() {
    order.forEach((i, pos) => {
      const el = els[i];
      el.style.zIndex = String(cards.length - pos);
      el.style.opacity = pos > 3 ? "0" : "1";
      el.style.transform = pose(pos);
      el.classList.toggle("is-top", pos === 0);
      el.classList.toggle("is-back", pos !== 0);
      el.inert = pos !== 0;
      if (pos === 0) { el.removeAttribute("aria-hidden"); el.setAttribute("aria-label", cards[i].title + ". Show next card"); }
      else { el.setAttribute("aria-hidden", "true"); el.removeAttribute("aria-label"); }
    });
    live.textContent = "Card " + (order[0] + 1) + " of " + cards.length + ": " + cards[order[0]].title;
  }
  function next() {
    if (busy) return;
    if (reduced) { order = [...order.slice(1), order[0]]; layout(); return; }
    busy = true;
    const top = els[order[0]];
    top.classList.add("is-flung");
    setTimeout(() => { top.classList.remove("is-flung"); order = [...order.slice(1), order[0]]; layout(); busy = false; }, FLING_MS);
  }
  function prev() { if (busy) return; order = [order[order.length - 1], ...order.slice(0, -1)]; layout(); }
  root.querySelector('[data-dir="next"]').addEventListener("click", next);
  root.querySelector('[data-dir="prev"]').addEventListener("click", prev);
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next();
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") prev();
    else return;
    e.preventDefault();
  });
  layout();
})();
</script>
</body>
</html>
`;
    return { react, html: htmlOut };
  },
  dependencies: [],
  install: [
    "Copy floating-card-stack.tsx into your components folder.",
    "Pass your own cards: a title, a subtitle, three gradient colours and an art url() (an SVG data URL or any image).",
  ],
  usage: `<FloatingCardStack cards={[{ title: "Field notes", sub: "A guide to slow mornings", c1: "#ff7a2f", c2: "#ffd36e", c3: "#a3204f", art: "url(/art/field-notes.svg)" }]} />`,
  accessibility:
    "Every card is a native <button>; only the top one is focusable, the rest are inert and aria-hidden. Previous and next buttons and the arrow keys cycle the stack, and an aria-live region announces the new top card. Card art is decorative CSS background. With prefers-reduced-motion the float stops and cards reorder without the fling.",
  browserNotes:
    "Uses the inert attribute (all evergreen browsers since 2023), container query units for card typography (Safari 16+) and backdrop-filter for the glass chip.",
  tags: ["cards", "stack", "carousel", "swipe", "testimonials"],
  tier: "premium",
  price: { amountMinor: 500, currency: "USD" },
  tone: "light",
};
