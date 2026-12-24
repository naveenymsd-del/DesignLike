import type { ControlDef } from "@/types/catalog";
import { bool, color, num, str } from "@/library/entries/_shared";
import { FONT, h, sectionEntry, type Piece } from "../_kit";

const controls: ControlDef[] = [
  { name: "wood", label: "Wood colour", type: "color", default: "#7a4022" },
  { name: "card", label: "Card colour", type: "color", default: "#f3ead6" },
  { name: "brass", label: "Brass colour", type: "color", default: "#c99a4a" },
  { name: "room", label: "Wall colour", type: "color", default: "#14221c" },
  { name: "heading", label: "Heading", type: "text", default: "Questions, catalogued", maxLength: 48 },
  { name: "motion", label: "Motion intensity", type: "range", min: 0, max: 1.6, step: 0.1, default: 1 },
  { name: "openFirst", label: "Open the first card", type: "toggle", default: true },
];

const FAQ: [string, string, string][] = [
  ["Does Quillmark work offline?", "Yes. Every draft lives on your device first and syncs when you are back online, so you can write on a plane, in a cabin, or anywhere the signal gives up.", "Writing"],
  ["Can I bring my old manuscripts?", "Drop in Word, Markdown, Scrivener or plain text files. Chapters, comments and footnotes come across intact, and nothing changes until you say so.", "Import"],
  ["How does pricing work?", "Write free for your first 50,000 words. After that it is $8 a month or $72 a year, and you can export everything at any time.", "Billing"],
  ["Who can read my drafts?", "Only you, unless you share a link. Drafts are encrypted on your device before they sync, and nothing is ever trained on your writing.", "Privacy"],
  ["Can I write with a co-author?", "Invite up to four collaborators per project. Each person's edits are initialled in the margin, like pencil notes in a shared notebook.", "Teams"],
  ["What happens if I cancel?", "Your library stays readable forever. Export to PDF, EPUB or Markdown whenever you like, even years from now.", "Account"],
];

const R = ".dl-catalog";
const TYPE = `"American Typewriter", "Courier Prime", "Courier New", ${FONT.mono}`;
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='420' height='240'><filter id='w'><feTurbulence type='fractalNoise' baseFrequency='.003 .11' numOctaves='3' seed='7'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.5 0 0 0 -.55'/></filter><rect width='100%' height='100%' filter='url(%23w)'/></svg>")`;

const css = `
${R} {
  --wood: #7a4022;
  --card: #f3ead6;
  --brass: #c99a4a;
  --room: #14221c;
  --motion: 1;
  --dur: calc(.3s + .55s * var(--motion));
  --cream: color-mix(in oklab, var(--card) 70%, #fff);
  --muted: color-mix(in oklab, var(--card) 55%, var(--room));
  position: relative;
  overflow: hidden;
  isolation: isolate;
  container-type: inline-size;
  min-height: var(--dl-fill, auto);
  color: var(--cream);
  background:
    radial-gradient(70% 60% at 72% 0%, color-mix(in oklab, var(--brass) 22%, transparent), transparent 70%),
    radial-gradient(50% 50% at 10% 100%, #0006, transparent),
    var(--room);
  font-family: ${FONT.sans};
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R} .in { max-width: 1240px; margin: 0 auto; padding: clamp(36px, 6cqi, 88px) clamp(18px, 4.5cqi, 64px); display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: clamp(24px, 4cqi, 64px); align-items: start; }
${R} .copy { padding-top: 12px; }
${R} .tag { display: inline-flex; align-items: center; gap: 10px; margin: 0 0 18px; font-size: 13.5px; color: var(--muted); }
${R} .tag i { width: 22px; height: 14px; border-radius: 2px; background: linear-gradient(var(--brass), color-mix(in oklab, var(--brass) 60%, #000)); box-shadow: inset 0 0 0 2px color-mix(in oklab, var(--brass) 70%, #fff), inset 0 0 0 4px var(--card); }
${R} h2 { margin: 0; font-family: ${FONT.display}; font-weight: 700; font-size: clamp(34px, 4.8cqi, 62px); line-height: .98; letter-spacing: -.03em; color: var(--cream); text-wrap: balance; }
${R} .lede { margin: 20px 0 0; max-width: 36ch; font-size: 16px; line-height: 1.6; color: var(--muted); }
${R} .help { display: inline-flex; align-items: center; gap: 12px; margin-top: 28px; padding: 14px 18px; border-radius: 12px; text-decoration: none; color: var(--cream); background: #0003; border: 1px solid color-mix(in oklab, var(--brass) 40%, transparent); font-size: 14.5px; transition: background .25s, border-color .25s; }
${R} .help:hover { background: #0005; border-color: var(--brass); }
${R} .help b { font-weight: 600; }
${R} .help svg { width: 18px; height: 18px; color: var(--brass); }
${R} .count { margin: 22px 0 0; font: 14px/1.4 ${TYPE}; color: var(--muted); }

${R} .scene { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(16px, 3cqi, 40px); align-items: start; }
${R} .well { position: relative; z-index: 2; height: 520px; }
${R} .wood { background:
    ${GRAIN},
    linear-gradient(180deg, color-mix(in oklab, var(--wood) 82%, #ffd9a8) 0%, var(--wood) 45%, color-mix(in oklab, var(--wood) 62%, #000) 100%);
  background-size: 420px 240px, auto; }

${R} .cabinet { position: absolute; left: -6%; right: -6%; top: 0; height: 190px; border-radius: 8px 8px 0 0; box-shadow: inset 0 2px 0 #fff2, inset 0 -30px 40px -20px #0008, 0 30px 60px -30px #000; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; padding: 14px 14px 0; }
${R} .slot { position: relative; height: 78px; border-radius: 4px; box-shadow: inset 0 0 0 1px #0005, inset 0 2px 0 #fff2, 0 2px 3px #0006; }
${R} .slot.empty { background: linear-gradient(#050302, #1a0f08); box-shadow: inset 0 14px 20px #000, inset 0 0 0 1px #0008; }
${R} .slot b { position: absolute; left: 50%; top: 14px; width: 46%; height: 22px; transform: translateX(-50%); border-radius: 2px; background: linear-gradient(color-mix(in oklab, var(--brass) 75%, #fff), var(--brass) 40%, color-mix(in oklab, var(--brass) 55%, #000)); padding: 3px; box-shadow: 0 1px 2px #0008; }
${R} .slot b::after { content: attr(data-l); display: grid; place-items: center; height: 100%; background: var(--card); color: #3a2a1a; font: 700 9.5px/1 ${TYPE}; border-radius: 1px; }
${R} .slot u { position: absolute; left: 50%; bottom: 12px; width: 30%; height: 12px; transform: translateX(-50%); border-radius: 0 0 20px 20px; background: linear-gradient(color-mix(in oklab, var(--brass) 50%, #000), var(--brass) 60%, color-mix(in oklab, var(--brass) 70%, #fff)); box-shadow: 0 3px 4px #0009; }

${R} .drawer { position: absolute; left: 0; right: 0; top: 70px; height: 450px; perspective: 1150px; perspective-origin: 50% -420px; transform-style: preserve-3d; }
${R} .floor { position: absolute; left: 3%; right: 3%; top: 420px; height: 510px; transform-origin: 50% 0; transform: translateZ(40px) rotateX(-90deg); background: linear-gradient(#2c1a0e, #120a05); }
${R} .back { position: absolute; left: 3%; right: 3%; top: 230px; height: 190px; transform: translateZ(-470px); background: linear-gradient(#120a05, #24150b); box-shadow: 0 0 0 10px color-mix(in oklab, var(--wood) 60%, #000); }
${R} .side { position: absolute; top: 230px; height: 190px; width: 510px; transform-origin: 0 50%; }
${R} .side.l { left: 3%; transform: translateZ(40px) rotateY(90deg); }
${R} .side.r { left: 97%; transform: translateZ(40px) rotateY(90deg); filter: brightness(.7); }
${R} .card { --z: 0; --hy: 0px; position: absolute; left: 8%; right: 8%; top: 150px; height: 232px; border-radius: 6px; cursor: pointer; color: #2b2118; transform-origin: 50% 100%; transform: translate3d(0, var(--hy), calc(var(--z) * -1px)) rotateX(calc(-10deg * var(--motion))); transition: transform var(--dur) cubic-bezier(.22, 1, .36, 1), box-shadow var(--dur); box-shadow: 0 -1px 0 #fff8 inset, 0 2px 0 #0002, 0 8px 18px -8px #0009;
  background:
    linear-gradient(transparent 45px, #d8453a 45px, #d8453a 47px, transparent 47px),
    repeating-linear-gradient(transparent 0 23px, #7da1c955 23px 24px) 0 48px / 100% calc(100% - 60px) no-repeat,
    radial-gradient(120% 80% at 30% 0%, color-mix(in oklab, var(--card) 70%, #fff), var(--card) 60%, color-mix(in oklab, var(--card) 85%, #8a6a3a));
}
${R} .card::after { content: ""; position: absolute; left: 50%; bottom: 12px; width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; background: radial-gradient(circle at 50% 40%, #1a120c, #3c2a1c); box-shadow: inset 0 1px 2px #000, 0 1px 0 #fff8; }
${R} .card:not(.open):hover { --hy: -16px; }
${R} .card.lift { --hy: -120px; transform: translate3d(0, var(--hy), calc(var(--z) * -1px)) rotateX(0deg); }
${R} .card.open { height: auto; min-height: 232px; padding-bottom: 36px; cursor: default; transform: translate3d(var(--dx, 0px), var(--dy, 0px), 0px) rotateZ(-1.4deg); box-shadow: 0 -1px 0 #fff8 inset, 0 30px 60px -20px #000c, 0 12px 20px -12px #0008; }
${R} .q { margin: 0; }
${R} .q button { all: unset; box-sizing: border-box; display: flex; align-items: baseline; gap: 12px; width: 100%; height: 46px; padding: 14px 16px 0; cursor: pointer; font: 600 14.5px/1.2 ${TYPE}; color: #2b2118; border-radius: 6px 6px 0 0; }
${R} .q button:focus-visible { outline: 2px solid var(--brass); outline-offset: 2px; }
${R} .no { flex: none; font-size: 11.5px; color: #a3392f; }
${R} .qt { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
${R} .card.open .q button { height: auto; min-height: 46px; padding-bottom: 8px; }
${R} .card.open .qt { white-space: normal; }
${R} .a { padding: 8px 18px 0 16px; font: 14px/24px ${TYPE}; color: #2b2118; text-shadow: 0 0 .6px #2b211888; }
${R} .a p { margin: 0; }
${R} .a .filed { margin-top: 10px; font-size: 12px; color: #6b5a48; }
${R} .a .filed span { color: #a3392f; }
${R} .front { position: absolute; left: -2%; right: -2%; top: 300px; height: 150px; border-radius: 4px 4px 8px 8px; transform: translateZ(40px); box-shadow: inset 0 2px 0 #fff3, inset 0 -40px 40px -30px #0009, 0 40px 50px -20px #000d; }
${R} .front .holder { position: absolute; left: 50%; top: 26px; width: 120px; height: 44px; margin-left: -60px; padding: 5px; border-radius: 3px; background: linear-gradient(color-mix(in oklab, var(--brass) 70%, #fff), var(--brass) 35%, color-mix(in oklab, var(--brass) 50%, #000)); box-shadow: 0 2px 3px #0009, inset 0 1px 0 #fff8; }
${R} .front .holder span { display: grid; place-items: center; height: 100%; border-radius: 2px; background: var(--card); color: #2b2118; font: 700 15px/1 ${TYPE}; letter-spacing: .08em; box-shadow: inset 0 1px 3px #0004; }
${R} .front .pull { position: absolute; left: 50%; top: 86px; width: 92px; height: 26px; margin-left: -46px; border-radius: 4px 4px 46px 46px; background: linear-gradient(color-mix(in oklab, var(--brass) 45%, #000), var(--brass) 55%, color-mix(in oklab, var(--brass) 65%, #fff)); box-shadow: 0 6px 8px #000a, inset 0 -2px 0 #fff6; }
${R} .front .pull::before, ${R} .front .pull::after { content: ""; position: absolute; top: -3px; width: 7px; height: 7px; border-radius: 50%; background: var(--brass); box-shadow: inset 0 -1px 1px #0008; }
${R} .front .pull::before { left: -3px; }
${R} .front .pull::after { right: -3px; }

${R} .desk { position: relative; z-index: 1; min-height: 430px; margin-top: 70px; border-radius: 14px; transition: min-height var(--dur); background:
    radial-gradient(80% 60% at 50% 30%, #ffffff10, transparent 70%),
    repeating-linear-gradient(45deg, #0000 0 3px, #00000012 3px 4px),
    linear-gradient(160deg, #2e4a3a, #1a2c22);
  box-shadow: inset 0 0 0 1px #ffffff14, inset 0 0 60px #0008, 0 30px 60px -30px #000; }
${R} .desk::before, ${R} .desk::after { content: ""; position: absolute; width: 46px; height: 46px; background: linear-gradient(135deg, color-mix(in oklab, var(--brass) 70%, #fff), var(--brass) 40%, color-mix(in oklab, var(--brass) 50%, #000)); }
${R} .desk::before { left: 0; top: 0; clip-path: polygon(0 0, 100% 0, 0 100%); border-top-left-radius: 14px; }
${R} .desk::after { right: 0; bottom: 0; clip-path: polygon(100% 0, 100% 100%, 0 100%); border-bottom-right-radius: 14px; }
${R} .hint { position: absolute; inset: auto 0 22px; margin: 0; text-align: center; font: 14px/1.4 ${TYPE}; color: #ffffff55; transition: opacity .3s; }
${R} .desk.busy .hint { opacity: 0; }
${R} .pencil { position: absolute; right: 22px; top: 40px; width: 12px; height: 170px; border-radius: 2px; transform: rotate(14deg); background: linear-gradient(90deg, #d9a521, #f2c84b 40%, #b98a17); box-shadow: 6px 10px 10px #0007; }
${R} .pencil::before { content: ""; position: absolute; left: 0; right: 0; bottom: -22px; height: 22px; background: linear-gradient(#e8c9a0, #e8c9a0 70%, #333 70%); clip-path: polygon(0 0, 100% 0, 50% 100%); }
${R} .pencil::after { content: ""; position: absolute; left: 0; right: 0; top: -14px; height: 14px; border-radius: 2px 2px 0 0; background: linear-gradient(#c9c9c9, #8a8a8a 30%, #e08a8a 30%); }
${R} .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
${R} :focus-visible { outline: 2px solid var(--brass); outline-offset: 3px; }

@container (max-width: 980px) {
  ${R} .in { grid-template-columns: 1fr; }
  ${R} .copy { max-width: 620px; }
}
@container (max-width: 620px) {
  ${R} .scene { grid-template-columns: 1fr; }
  ${R} .desk { order: -1; margin-top: 0; min-height: 360px; }
  ${R} .pencil { display: none; }
  ${R} .well { height: 500px; }
  ${R} .q button { font-size: 13.5px; }
}
@media (prefers-reduced-motion: reduce) {
  ${R} .card, ${R} .desk { transition: none; }
}
`;

const mail = h(
  "svg",
  { viewBox: "0 0 20 20", "aria-hidden": "true" },
  h("path", { d: "M3 5h14v10H3z M3 5l7 6 7-6", fill: "none", stroke: "currentColor", "stroke-width": 1.6, "stroke-linejoin": "round" }),
);

export const piece: Piece = {
  key: "card-catalog-faq",
  component: "CardCatalogFaq",
  root: "dl-catalog",
  tag: "section",
  rootAttrs: () => ({ "aria-labelledby": "catalog-title" }),
  css,
  vars: (v) => ({
    "--wood": color(v, "wood", "#7a4022"),
    "--card": color(v, "card", "#f3ead6"),
    "--brass": color(v, "brass", "#c99a4a"),
    "--room": color(v, "room", "#14221c"),
    "--motion": String(num(v, "motion", 1)),
  }),
  markup: (v) => {
    const first = bool(v, "openFirst", true);
    const n = FAQ.length;
    return [
      h(
        "div",
        { class: "in" },
        h(
          "div",
          { class: "copy" },
          h("p", { class: "tag" }, h("i", { "aria-hidden": "true" }), "Quillmark help desk"),
          h("h2", { id: "catalog-title" }, str(v, "heading", "Questions, catalogued")),
          h("p", { class: "lede" }, "Every answer we have ever given, filed by hand. Pull a card from the drawer to read it."),
          h("a", { class: "help", href: "#" }, mail, h("span", null, "Still stuck? ", h("b", null, "Write to the librarian"))),
          h("p", { class: "count" }, `${n} cards in this drawer`),
        ),
        h(
          "div",
          { class: "scene", "data-open-first": first ? "true" : "false" },
          h(
            "div",
            { class: "well" },
            h(
              "div",
              { class: "cabinet wood", "aria-hidden": "true" },
              ["A–Ch", "Ci–Ex", "Fa–Ho", "Hu–Mo", "", "Pa–Sy"].map((l) => (l ? h("div", { class: "slot wood" }, h("b", { "data-l": l }), h("u")) : h("div", { class: "slot empty" }))),
            ),
            h(
              "div",
              { class: "drawer" },
              h("div", { class: "floor", "aria-hidden": "true" }),
              h("div", { class: "back", "aria-hidden": "true" }),
              h("div", { class: "side l wood", "aria-hidden": "true" }),
              h("div", { class: "side r wood", "aria-hidden": "true" }),
              FAQ.map(([q, a, filed], i) => {
                const open = first && i === 0;
                return h(
                  "div",
                  { class: open ? "card open" : "card", style: `--z: ${(n - 1 - i) * 72 + 24}` },
                  h(
                    "h3",
                    { class: "q" },
                    h(
                      "button",
                      { type: "button", id: `catalog-q${i}`, "aria-expanded": open ? "true" : "false", "aria-controls": `catalog-a${i}` },
                      h("span", { class: "no" }, `No. ${String(i + 1).padStart(2, "0")}`),
                      h("span", { class: "qt" }, q),
                    ),
                  ),
                  h(
                    "div",
                    { class: "a", id: `catalog-a${i}`, role: "region", "aria-labelledby": `catalog-q${i}`, hidden: !open },
                    h("p", null, a),
                    h("p", { class: "filed" }, "Filed under ", h("span", null, filed)),
                  ),
                );
              }),
              h("div", { class: "front wood", "aria-hidden": "true" }, h("div", { class: "holder" }, h("span", null, "FAQ")), h("div", { class: "pull" })),
            ),
          ),
          h("div", { class: "desk", "aria-hidden": "true" }, h("div", { class: "pencil" }), h("p", { class: "hint" }, "Pull a card to read it here")),
          h("p", { class: "sr", "aria-live": "polite" }),
        ),
      ),
    ];
  },
  opts: (v) => ({ motion: num(v, "motion", 1) }),
  optsType: "{ motion: number; demo?: boolean }",
  helpers: [],
  script: `
  const scene = $(".scene");
  const desk = $(".desk");
  const drawer = $(".drawer");
  const cards = $$(".card");
  const live = $(".sr");
  const timers«: number[]» = [];
  const later = (fn«: () => void», ms«: number») => {
    timers.push(window.setTimeout(fn, ms));
  };
  let current = cards.findIndex((c) => c.classList.contains("open"));

  /* Where an open card sits on the reading desk, in layout pixels relative to its drawer slot. */
  const place = () => {
    const c = cards[0];
    const s = root.getBoundingClientRect().width / root.offsetWidth || 1;
    const d = desk.getBoundingClientRect(), w = drawer.getBoundingClientRect();
    const dx = (d.left - w.left) / s + (d.width / s - c.offsetWidth) / 2 - c.offsetLeft;
    const dy = (d.top - w.top) / s + 26 - c.offsetTop;
    scene.style.setProperty("--dx", dx.toFixed(1) + "px");
    scene.style.setProperty("--dy", dy.toFixed(1) + "px");
    const open = cards[current];
    desk.style.minHeight = open ? Math.max(0, open.offsetHeight + 70) + "px" : "";
    desk.classList.toggle("busy", !!open);
  };
  const ro = new ResizeObserver(place);
  ro.observe(root);
  cleanups.push(() => ro.disconnect());
  place();

  const pace = () => (reduce ? 0 : 140 + 220 * o.motion);
  const setOpen = (i«: number») => {
    const prev = cards[current];
    if (prev && current !== i) {
      prev.classList.remove("open");
      prev.querySelector("button")«!».setAttribute("aria-expanded", "false");
      (prev.querySelector(".a") «as HTMLElement»).hidden = true;
      if (pace()) {
        prev.classList.add("lift");
        later(() => prev.classList.remove("lift"), pace() * 1.6);
      }
    }
    current = i;
    const card = cards[i];
    if (!card) {
      place();
      live.textContent = "Card returned to the drawer.";
      return;
    }
    const finish = () => {
      card.classList.remove("lift");
      card.classList.add("open");
      card.querySelector("button")«!».setAttribute("aria-expanded", "true");
      (card.querySelector(".a") «as HTMLElement»).hidden = false;
      place();
    };
    if (pace()) {
      card.classList.add("lift");
      later(finish, pace());
    } else finish();
    live.textContent = "Reading card " + (i + 1) + " of " + cards.length + ".";
  };

  cards.forEach((card, i) => {
    on(card, "click", (e«: MouseEvent») => {
      const onButton = (e.target «as HTMLElement»).closest("button");
      if (card.classList.contains("open") && !onButton) return;
      setOpen(current === i ? -1 : i);
    });
  });
  on(root, "keydown", (e«: KeyboardEvent») => {
    if (e.key === "Escape" && current >= 0) {
      const btn = cards[current].querySelector("button");
      setOpen(-1);
      if (btn) btn.focus();
    }
  });

  if (o.demo && !reduce) {
    const id = window.setInterval(() => setOpen((current + 1) % cards.length), 3200);
    cleanups.push(() => window.clearInterval(id));
  }
  return () => {
    timers.forEach((t) => window.clearTimeout(t));
    cleanups.forEach((f) => f());
  };
`,
  card: { width: 1240, offsetY: 40 },
};

export const entry = sectionEntry(piece, {
  name: "Card catalogue FAQ",
  group: "section",
  summary: "An FAQ filed in a wooden card catalogue: pull a typed index card from the drawer and it lifts onto the reading desk.",
  description:
    "Card catalogue turns the most skipped section on a page into the one people play with. A warm wooden cabinet has one drawer pulled out, and inside it typed index cards stand in perspective, each with its question on the top line, a red rule and a punched hole.\n\nPress a card and it rises out of the drawer, straightens up and lands on a green leather reading desk with the answer typed underneath. The card you put back drops into its slot, and the drawer keeps every other question in view.\n\nUnderneath the furniture it is a proper accordion: each question is a button inside a heading with aria-expanded and aria-controls, and each answer is a labelled region. Wood, card stock, brass and wall colours are all yours to set.",
  controls,
  accessibility:
    "Each question is a real button inside an h3 with aria-expanded and aria-controls; each answer is a role=region labelled by its question and hidden when closed. Escape closes the open card and returns focus to its question, and a polite live region announces which card is being read. Furniture is decorative and hidden from assistive technology. With reduced motion the cards move instantly.",
  tags: ["faq", "accordion", "card catalogue", "library", "3d", "section"],
  tier: "free",
  tone: "dark",
});
