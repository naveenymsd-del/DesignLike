import type { ControlDef } from "@/types/catalog";
import { bool, color, num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "wall", label: "Wall colour", type: "color", default: "#1f2b26" },
  { name: "cork", label: "Cork colour", type: "color", default: "#b98250" },
  { name: "string", label: "Yarn colour", type: "color", default: "#d8322b" },
  { name: "pin", label: "Pin colour", type: "color", default: "#f2c14e" },
  { name: "heading", label: "Heading", type: "text", default: "Pinned up by the people who use it.", maxLength: 70 },
  { name: "motion", label: "Motion intensity", type: "range", min: 0, max: 1.6, step: 0.1, default: 1 },
  { name: "strings", label: "Show yarn", type: "toggle", default: true },
];

const R = ".dl-cork";
const HAND = `"Segoe Print", "Bradley Hand", "Chalkboard SE", "Comic Sans MS", cursive`;
const TYPE = `"American Typewriter", "Courier Prime", "Courier New", ${FONT.mono}`;

const noise = (freq: number, alpha: number) =>
  `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${alpha} 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

const css = `
${R} {
  --wall: #1f2b26;
  --cork: #b98250;
  --yarn: #d8322b;
  --pin: #f2c14e;
  --m: 1;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container: cork / inline-size;
  min-height: var(--dl-fill, auto);
  color: #f1ede4;
  background:
    radial-gradient(70% 60% at 50% 0%, #ffffff14, transparent 70%),
    ${noise(0.7, 0.35)},
    var(--wall);
  font-family: ${FONT.sans};
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R} .in { max-width: 1240px; margin: 0 auto; padding: clamp(36px, 6cqi, 88px) clamp(16px, 4.5cqi, 64px); }
${R} .head { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 18px 40px; margin-bottom: clamp(24px, 3.6cqi, 44px); }
${R} .kicker { margin: 0 0 14px; font-size: 14px; color: color-mix(in oklab, var(--pin) 70%, #fff); }
${R} h2 { margin: 0; max-width: 17ch; font: 700 clamp(32px, 4.4cqi, 60px)/1 ${FONT.display}; letter-spacing: -.03em; text-wrap: balance; }
${R} .aside { max-width: 34ch; margin: 0; color: #b7bdb4; font-size: 15px; line-height: 1.6; }

${R} .frame {
  position: relative;
  padding: clamp(12px, 1.6cqi, 22px);
  border-radius: 10px;
  background:
    repeating-linear-gradient(92deg, #0000 0 7px, #00000014 7px 8px, #0000 8px 19px, #ffffff0d 19px 20px),
    linear-gradient(135deg, #a8743f, #7b4f27 40%, #966236 70%, #6a421f);
  box-shadow: 0 50px 80px -40px #000d, 0 0 0 1px #0007, inset 0 2px 0 #ffffff40, inset 0 -3px 0 #0005;
}
${R} .board {
  position: relative;
  border-radius: 4px;
  padding: clamp(20px, 3cqi, 48px) clamp(16px, 2.6cqi, 40px) clamp(28px, 3.6cqi, 56px);
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: clamp(18px, 2.4cqi, 36px) clamp(12px, 1.8cqi, 26px);
  align-items: start;
  background:
    radial-gradient(circle at 20% 30%, #0000001f 0 1px, transparent 1.5px) 0 0 / 9px 11px,
    radial-gradient(circle at 70% 60%, #ffffff1c 0 1px, transparent 1.5px) 0 0 / 13px 7px,
    radial-gradient(circle at 40% 80%, #0000002e 0 1.2px, transparent 1.8px) 0 0 / 17px 19px,
    ${noise(0.95, 0.55)},
    radial-gradient(120% 90% at 50% 40%, color-mix(in oklab, var(--cork) 92%, #fff), color-mix(in oklab, var(--cork) 80%, #000));
  box-shadow: inset 0 0 0 1px #0004, inset 0 10px 30px #0006, inset 0 -6px 20px #0003;
}
${R} .yarn { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 8; pointer-events: none; overflow: visible; }
${R} .yarn path { fill: none; stroke-linecap: round; }
${R} .yarn .y1 { stroke: var(--yarn); stroke-width: 2.4; filter: drop-shadow(1px 4px 2px #0006); }
${R} .yarn .y2 { stroke: color-mix(in oklab, var(--yarn) 55%, #000); stroke-width: 2.4; stroke-dasharray: 1.6 3.2; opacity: .55; }

${R} .note {
  --r: 0deg;
  --tx: 0deg;
  --ty: 0deg;
  position: relative;
  z-index: 1;
  margin: 0;
  color: #24211c;
  transform: perspective(900px) rotate(var(--r)) rotateX(var(--ty)) rotateY(var(--tx));
  transform-origin: 50% 0;
  box-shadow: 0 1px 1px #0003, 0 6px 10px -4px #0006, 0 18px 24px -18px #0007;
  transition: transform .6s cubic-bezier(.2,1.4,.4,1), box-shadow .5s;
  outline: none;
  cursor: default;
}
${R} .note:hover, ${R} .note:focus-visible, ${R} .note.lift {
  z-index: 6;
  transform: perspective(900px) translateY(calc(-10px * var(--m))) rotate(calc(var(--r) * .25)) scale(calc(1 + .045 * var(--m))) rotateX(var(--ty)) rotateY(var(--tx));
  box-shadow: 0 1px 1px #0002, 0 26px 30px -14px #0007, 0 50px 60px -30px #0008;
}
${R} .note:focus-visible { outline: 2px solid color-mix(in oklab, var(--pin) 70%, #fff); outline-offset: 6px; }
${R} blockquote { margin: 0; }
${R} blockquote p { margin: 0; }
${R} figcaption { margin-top: 14px; font-size: 13px; color: #5d574c; }
${R} cite { font-style: normal; font-weight: 600; color: #2c2822; }

/* the push pin: a lit plastic dome, a steel needle and a shadow that grows when the note lifts */
${R} .pin { position: absolute; z-index: 3; left: 50%; top: -9px; width: 24px; height: 24px; margin-left: -12px; pointer-events: none; }
${R} .pin::before { content: ""; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fffffff0 0 9%, color-mix(in oklab, var(--pin) 70%, #fff) 18%, var(--pin) 45%, color-mix(in oklab, var(--pin) 55%, #000) 100%); box-shadow: inset -2px -3px 4px #0005, 0 0 0 1px #0003; }
${R} .pin::after { content: ""; position: absolute; left: 10px; top: 14px; width: 18px; height: 10px; border-radius: 50%; background: #0008; filter: blur(3px); z-index: -1; transform-origin: 0 0; transition: transform .5s cubic-bezier(.2,1.3,.4,1), opacity .5s; }
${R} .note:hover .pin::after, ${R} .note:focus-visible .pin::after, ${R} .note.lift .pin::after { transform: translate(4px, 6px) scale(1.8, 1.5); opacity: .7; }

/* lined letter */
${R} .letter { --r: -2.6deg; grid-column: 1 / 5; padding: 34px 26px 24px 44px; background: linear-gradient(90deg, #0000 30px, #e88b8b 30px 31px, #0000 31px), repeating-linear-gradient(#fdfbf4 0 25px, #a9c3dc 25px 26px), #fdfbf4; background-position: 0 0, 0 14px; font: italic 400 16px/26px ${FONT.serif}; }
${R} .letter::after { content: ""; position: absolute; right: 0; bottom: 0; width: 34px; height: 34px; background: linear-gradient(135deg, #e8e2d2 50%, #0000 50%); box-shadow: -2px -2px 4px #0002; }
${R} .letter .salut { margin: 0 0 4px; }
/* polaroid */
${R} .polaroid { --r: 3.5deg; grid-column: 5 / 8; padding: 12px 12px 18px; background: #fbfaf6; margin-top: 18px; }
${R} .photo { aspect-ratio: 1; filter: sepia(.18) contrast(1.05) saturate(.9); box-shadow: inset 0 0 30px #0005;
  background:
    radial-gradient(circle at 50% 41%, #c98d6b 0 15.5%, transparent 16%),
    radial-gradient(circle at 50% 35%, #2b1d16 0 20%, transparent 20.5%),
    radial-gradient(ellipse 38% 30% at 50% 100%, #e05a3c 0 98%, transparent 100%),
    radial-gradient(circle at 78% 22%, #fff3c4 0 10%, transparent 30%),
    linear-gradient(160deg, #7fb3a6, #2d5a55 70%); }
${R} .polaroid blockquote { font: 400 17px/1.25 ${HAND}; margin-top: 12px; color: #1e2a45; }
${R} .polaroid figcaption { font: 400 13px/1.3 ${HAND}; color: #49526a; margin-top: 8px; }
/* postcard */
${R} .postcard { --r: -1.4deg; grid-column: 8 / 13; display: grid; grid-template-columns: 1.15fr 1fr; gap: 18px; padding: 20px 20px 22px; background: #f3ead6; margin-top: 4px; }
${R} .postcard::before { content: ""; position: absolute; left: 54%; top: 18px; bottom: 18px; width: 1px; background: #8a7d63; }
${R} .postcard blockquote { font: 400 16px/1.45 ${HAND}; color: #2a3350; }
${R} .postcard .addr { position: relative; padding-top: 74px; }
${R} .postcard .addr i { display: block; height: 22px; border-bottom: 1px solid #8a7d63; font: 400 14px/22px ${HAND}; font-style: normal; color: #2a3350; white-space: nowrap; overflow: hidden; }
${R} .stamp { position: absolute; right: 0; top: 0; width: 56px; height: 66px; padding: 5px; background: radial-gradient(circle, #0000 2.4px, #fdfaf2 2.8px) -4px -4px / 8px 8px; filter: drop-shadow(0 1px 1px #0003); }
${R} .stamp span { display: block; height: 100%; background: radial-gradient(circle at 50% 60%, #f6d36b 0 18%, transparent 19%), linear-gradient(#e86a4a 0 55%, #2f6f73 55%); font: 700 9px/1 ${FONT.sans}; color: #fff; padding: 4px; text-align: right; }
${R} .postmark { position: absolute; right: 30px; top: 14px; width: 92px; height: 56px; color: #33405e; opacity: .7; transform: rotate(-12deg); }
${R} .postcard figcaption { grid-column: 1; }
/* sticky note */
${R} .sticky { --r: -4deg; grid-column: 3 / 6; padding: 26px 22px 30px; background: linear-gradient(#fff07a, #f7e256); font: 400 20px/1.25 ${HAND}; color: #2b2a1a; margin-top: 10px; box-shadow: 0 1px 1px #0003, 0 14px 16px -10px #0007; }
${R} .sticky::after { content: ""; position: absolute; left: 6%; right: 6%; bottom: -2px; height: 18px; background: linear-gradient(#0000, #00000018); border-radius: 0 0 50% 50%; z-index: -1; }
${R} .sticky figcaption { font: inherit; font-size: 14px; color: #5b5730; }
/* index card */
${R} .index { --r: 1.8deg; grid-column: 6 / 11; padding: 22px 24px 20px; background: linear-gradient(#0000 40px, #e15b5b 40px 41.5px, #0000 41.5px), repeating-linear-gradient(#fffefa 0 23px, #b7cde3 23px 24px); background-position: 0 0, 0 18px; font: 400 15px/24px ${TYPE}; margin-top: 30px; }
${R} .index .lab { display: block; margin: -6px 0 18px; font-weight: 700; color: #b32f2f; }
${R} .index figcaption { font: inherit; font-size: 13px; margin-top: 6px; }
${R} .stub { grid-column: 11 / 13; align-self: center; --r: 6deg; padding: 14px 12px; background: #e9f2ef; border: 1px dashed #7ba79b; font-size: 12px; line-height: 1.4; color: #2b4a43; text-align: center; }
${R} .stub b { display: block; font: 700 28px/1 ${FONT.display}; color: #1d3a33; margin: 2px 0; }
${R} .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

@container cork (max-width: 900px) {
  ${R} .board { grid-template-columns: repeat(6, minmax(0, 1fr)); }
  ${R} .letter { grid-column: 1 / 4; }
  ${R} .polaroid { grid-column: 4 / 7; }
  ${R} .postcard { grid-column: 1 / 7; }
  ${R} .sticky { grid-column: 1 / 3; }
  ${R} .index { grid-column: 3 / 7; }
  ${R} .stub { display: none; }
}
@container cork (max-width: 560px) {
  ${R} .board { grid-template-columns: 1fr; gap: 30px; }
  ${R} .letter, ${R} .polaroid, ${R} .postcard, ${R} .sticky, ${R} .index { grid-column: 1; margin-top: 0; }
  ${R} .polaroid { width: 78%; justify-self: center; }
  ${R} .sticky { width: 86%; justify-self: end; }
  ${R} .postcard { grid-template-columns: 1fr; }
  ${R} .postcard::before, ${R} .postcard .addr { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .note, ${R} .pin::after { transition: none; }
}
`;

const pin = h("span", { class: "pin", "aria-hidden": "true" });

const postmark = h(
  "svg",
  { class: "postmark", viewBox: "0 0 92 56", "aria-hidden": "true" },
  h("circle", { cx: 26, cy: 28, r: 22, fill: "none", stroke: "currentColor", "stroke-width": 1.6 }),
  h("circle", { cx: 26, cy: 28, r: 15, fill: "none", stroke: "currentColor", "stroke-width": 1 }),
  h("text", { x: 26, y: 31, "text-anchor": "middle", "font-size": 8, "font-family": "monospace", fill: "currentColor" }, "OCT 26"),
  h("path", { d: "M52 14q5 -4 10 0t10 0t10 0t10 0M52 24q5 -4 10 0t10 0t10 0t10 0M52 34q5 -4 10 0t10 0t10 0t10 0M52 44q5 -4 10 0t10 0t10 0t10 0", fill: "none", stroke: "currentColor", "stroke-width": 1.6 }),
);

export const piece: Piece = {
  key: "corkboard-testimonials",
  component: "CorkboardTestimonials",
  root: "dl-cork",
  tag: "section",
  rootAttrs: () => ({ "aria-labelledby": "cork-title" }),
  css,
  vars: (v) => ({
    "--wall": color(v, "wall", "#1f2b26"),
    "--cork": color(v, "cork", "#b98250"),
    "--yarn": color(v, "string", "#d8322b"),
    "--pin": color(v, "pin", "#f2c14e"),
    "--m": String(num(v, "motion", 1)),
  }),
  markup: (v) => [
    h(
      "div",
      { class: "in" },
      h(
        "div",
        { class: "head" },
        h("div", null, h("p", { class: "kicker" }, "Fernhill customer notes"), h("h2", { id: "cork-title" }, str(v, "heading", "Pinned up by the people who use it."))),
        h("p", { class: "aside" }, "Studios, clinics and shops sent these in after their first season on Fernhill scheduling. We pinned every one of them up."),
      ),
      h(
        "div",
        { class: "frame" },
        h(
          "div",
          { class: "board" },
          h(
            "figure",
            { class: "note letter", tabindex: 0 },
            pin,
            h(
              "blockquote",
              null,
              h("p", { class: "salut" }, "Dear Fernhill,"),
              h(
                "p",
                null,
                "Our studio used to lose two afternoons a week to rescheduling. Since spring the calendar runs itself, and our students book their own wheel time. Thank you for giving us our Thursdays back.",
              ),
            ),
            h("figcaption", null, h("cite", null, "Mara Okonkwo"), ", studio lead at Tidewater Ceramics"),
          ),
          h(
            "figure",
            { class: "note polaroid", tabindex: 0 },
            pin,
            h("div", { class: "photo", role: "img", "aria-label": "Illustrated portrait of Priya Raman" }),
            h("blockquote", null, h("p", null, "Booked solid all winter. Not one double booking.")),
            h("figcaption", null, h("cite", null, "Priya Raman"), ", Lumen Dental"),
          ),
          h(
            "figure",
            { class: "note postcard", tabindex: 0 },
            pin,
            h(
              "blockquote",
              null,
              h("p", null, "Greetings from the workshop! Reminders go out on their own now and no-shows dropped by half. The team says hello."),
            ),
            h(
              "div",
              { class: "addr", "aria-hidden": "true" },
              h("span", { class: "stamp" }, h("span", null, "2c")),
              postmark,
              h("i", null, "The Fernhill crew"),
              h("i", null, "14 Orchard Lane"),
              h("i", null, "Harbour Town"),
            ),
            h("figcaption", null, h("cite", null, "Jonas Ahlberg"), ", operations at Northlight Bikes"),
          ),
          h(
            "figure",
            { class: "note sticky", tabindex: 0 },
            pin,
            h("blockquote", null, h("p", null, "Five stars. Would pin again.")),
            h("figcaption", null, h("cite", null, "Theo"), ", front desk at Juniper Yoga"),
          ),
          h(
            "figure",
            { class: "note index", tabindex: 0 },
            pin,
            h("span", { class: "lab", "aria-hidden": "true" }, "Review no. 0417"),
            h("blockquote", null, h("p", null, "Setup took eleven minutes. Support replied before I had finished my coffee. Moved all three shops over the same week.")),
            h("figcaption", null, h("cite", null, "Sam Reyes"), ", founder of Parcel & Pine"),
          ),
          h("p", { class: "note stub", "aria-hidden": "true" }, pin, "Admit one", h("b", null, "No. 5"), "season pass"),
          h("svg", { class: "yarn", "aria-hidden": "true" }, h("path", { class: "y1" }), h("path", { class: "y2" })),
        ),
      ),
    ),
  ],
  opts: (v) => ({ motion: num(v, "motion", 1), strings: bool(v, "strings", true) }),
  optsType: "{ motion: number; strings: boolean; demo?: boolean }",
  helpers: ["loop"],
  script: `
  const board = $(".board");
  const notes = $$(".note");
  const pins = notes.map((n) => n.querySelector(".pin") «as HTMLElement»);
  const yarn = $(".yarn") «as unknown as SVGSVGElement»;
  const y1 = yarn.querySelector(".y1")«!», y2 = yarn.querySelector(".y2")«!»;
  /* yarn runs between neighbouring pins, across the cork rather than over the writing */
  const route = [[0, 1], [1, 2], [3, 4], [4, 5], [2, 5]];

  /* pointer tilt: notes lean toward the cursor while you hover them */
  notes.forEach((n) => {
    on(n, "pointermove", (e«: PointerEvent») => {
      if (reduce || o.demo) return;
      const r = n.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      n.style.setProperty("--tx", (x * 9 * o.motion).toFixed(2) + "deg");
      n.style.setProperty("--ty", (-y * 7 * o.motion).toFixed(2) + "deg");
    });
    on(n, "pointerleave", () => {
      n.style.setProperty("--tx", "0deg");
      n.style.setProperty("--ty", "0deg");
    });
  });

  const draw = (t«: number») => {
    yarn.style.display = o.strings ? "" : "none";
    if (!o.strings) return;
    const b = board.getBoundingClientRect();
    const k = b.width / board.offsetWidth || 1;
    const pts = pins.map((p) => {
      const r = p.getBoundingClientRect();
      return r.width ? [(r.left + r.width / 2 - b.left) / k, (r.top + r.height / 2 - b.top) / k] : null;
    });
    let d = "";
    for (let i = 0; i < route.length; i++) {
      const a = pts[route[i][0]], c = pts[route[i][1]];
      if (!a || !c) continue;
      const dist = Math.hypot(c[0] - a[0], c[1] - a[1]);
      const sway = reduce ? 0 : Math.sin(t * 1.1 + i * 1.7) * 3 * o.motion;
      const sag = Math.min(60, dist * 0.07) + sway;
      d += "M" + a[0].toFixed(1) + " " + a[1].toFixed(1) + "Q" + ((a[0] + c[0]) / 2).toFixed(1) + " " + (Math.max(a[1], c[1]) + sag).toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1);
    }
    y1.setAttribute("d", d);
    y2.setAttribute("d", d);
  };

  if (o.demo) {
    let n = 0, next = 1.2;
    loop((t) => {
      if (t > next) {
        notes.forEach((el, i) => el.classList.toggle("lift", i === n));
        n = (n + 1) % notes.length;
        next = t + 1.9;
      }
      draw(t);
    });
  } else if (reduce) {
    draw(0);
    const ro = new ResizeObserver(() => draw(0));
    ro.observe(board);
    cleanups.push(() => ro.disconnect());
  } else {
    loop((t) => draw(t));
  }
  return () => cleanups.forEach((f) => f());
`,
  card: { width: 1200, offsetY: 190 },
};

export const entry = sectionEntry(piece, {
  name: "Corkboard testimonials",
  group: "section",
  summary: "Testimonials pinned to a framed cork board as a letter, postcard, polaroid, sticky note and index card, joined by red yarn.",
  description:
    "Corkboard testimonials replaces the usual row of quote cards with a wall people actually stop to read. Each customer note is a different object: a lined letter with a turned-down corner, a stamped and postmarked postcard, a polaroid with an illustrated portrait, a sticky note and a typed index card.\n\nEvery note hangs from a glossy push pin, and red yarn runs from pin to pin with a natural sag that sways slightly. Hover or focus a note and it lifts off the cork toward you: it straightens, grows, casts a deeper shadow and its pin's shadow stretches, while the yarn follows. The pointer tilts the note you are reading.\n\nWall, cork, yarn and pin colours are controls, and the board reflows from a scattered desktop layout to a tidy column on phones.",
  controls,
  accessibility:
    "Each testimonial is a figure with a blockquote and a figcaption naming the person, focusable with Tab so keyboard users get the same lift as hover. The portrait has a text alternative; pins, yarn, stamp and postmark are decorative and hidden from assistive technology. With reduced motion the yarn holds still and notes do not animate.",
  tags: ["testimonials", "section", "corkboard", "reviews", "skeuomorphic", "paper"],
  tier: "premium",
  price: { amountMinor: 1600, currency: "USD" },
  tone: "dark",
});
