import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { bool, color, defaultsOf, html as esc, num, str } from "@/library/entries/_shared";
import { generateSig, type SigSpec } from "../shared/kit";
import { blend, mix } from "../shared/color";

const controls: ControlDef[] = [
  { name: "greeting", label: "Greeting", type: "text", default: "Dear Ines,", maxLength: 28 },
  {
    name: "ink",
    label: "Ink",
    type: "select",
    options: [
      { value: "blueblack", label: "Blue-black" },
      { value: "sepia", label: "Sepia" },
      { value: "irongall", label: "Iron gall" },
    ],
    default: "blueblack",
  },
  { name: "paper", label: "Paper", type: "color", default: "#f4eee2" },
  { name: "bleed", label: "Bleed", type: "range", min: 0.3, max: 2, step: 0.1, default: 1 },
  { name: "speed", label: "Nib speed", type: "range", min: 120, max: 900, step: 20, default: 420, unit: "px/s" },
  { name: "dry", label: "Drying time", type: "range", min: 0.6, max: 4, step: 0.1, default: 1.6, unit: "s" },
  { name: "blot", label: "Nib blot", type: "toggle", default: true },
];

const INKS: Record<string, [string, string]> = {
  blueblack: ["#1f2c55", "#5b6b8e"],
  sepia: ["#5a3420", "#94735c"],
  irongall: ["#24201f", "#8a6a4a"],
};

const ENGINE = String.raw`function mountInkBleed(root/*@: HTMLElement*/, o/*@: InkBleedLinksOptions*/)/*@: () => void*/ {
  /*@type Stroke = { el: HTMLAnchorElement; svg: SVGSVGElement; lines: SVGPathElement[]; halos: SVGPathElement[]; blots: SVGCircleElement[]; disp: SVGFEDisplacementMapElement; blur: SVGFEGaussianBlurElement; total: number; drawn: number; bleed: number; dry: number; alpha: number; active: boolean };*/
  const NS = "http://www.w3.org/2000/svg";
  const reduced = sigReduced();
  const uid = "sig-ib-" + Math.random().toString(36).slice(2, 8);
  const strokes/*@: Stroke[]*/ = [];
  const links = Array.from(root.querySelectorAll("a"))/*@ as HTMLAnchorElement[]*/;
  let touched = false;
  let demoIndex = -1;
  let demoPrev = 0;

  function mk/*@<K extends keyof SVGElementTagNameMap>*/(tag/*@: K*/, attrs/*@: Record<string, string>*/)/*@: SVGElementTagNameMap[K]*/ {
    const el = document.createElementNS(NS, tag)/*@ as unknown as SVGElementTagNameMap[K]*/;
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  // One SVG overlay per link, with its own fibre filter, laid under each line box of the link.
  function build() {
    for (const s of strokes) s.svg.remove();
    strokes.length = 0;
    const box = root.getBoundingClientRect();
    links.forEach((el, n) => {
      const rects = Array.from(el.getClientRects());
      if (!rects.length) return;
      const id = uid + "-" + n;
      const svg = mk("svg", { class: "sig-ib__ink", "aria-hidden": "true", width: String(box.width), height: String(box.height) });
      const filter = mk("filter", { id, x: "-5%", y: "-200%", width: "110%", height: "500%", "color-interpolation-filters": "sRGB" });
      const turb = mk("feTurbulence", { type: "fractalNoise", baseFrequency: "0.035 0.9", numOctaves: "3", seed: String(3 + n), result: "fibre" });
      const disp = mk("feDisplacementMap", { in: "SourceGraphic", in2: "fibre", scale: "0", xChannelSelector: "R", yChannelSelector: "G", result: "wick" });
      const blur = mk("feGaussianBlur", { in: "wick", stdDeviation: "0" });
      filter.append(turb, disp, blur);
      svg.appendChild(filter);
      const g = mk("g", { filter: "url(#" + id + ")" });
      const lines/*@: SVGPathElement[]*/ = [];
      const halos/*@: SVGPathElement[]*/ = [];
      const blots/*@: SVGCircleElement[]*/ = [];
      let total = 0;
      for (const r of rects) {
        const x0 = r.left - box.left;
        const x1 = r.right - box.left;
        const y = r.bottom - box.top - r.height * 0.08;
        const len = x1 - x0;
        // A hand-drawn line: slight wander and a lift at the end of the stroke.
        const d = "M" + x0.toFixed(1) + " " + y.toFixed(1) + " C" + (x0 + len * 0.33).toFixed(1) + " " + (y + 0.9).toFixed(1) + " " + (x0 + len * 0.66).toFixed(1) + " " + (y - 0.7).toFixed(1) + " " + x1.toFixed(1) + " " + (y - 1.2).toFixed(1);
        const halo = mk("path", { d, class: "sig-ib__halo", "stroke-dasharray": len + " " + len, "stroke-dashoffset": String(len) });
        const line = mk("path", { d, class: "sig-ib__line", "stroke-dasharray": len + " " + len, "stroke-dashoffset": String(len) });
        g.append(halo, line);
        halos.push(halo);
        lines.push(line);
        if (o.blot) {
          const blot = mk("circle", { cx: x0.toFixed(1), cy: y.toFixed(1), r: "0", class: "sig-ib__blot" });
          g.appendChild(blot);
          blots.push(blot);
        }
        total += len;
      }
      svg.appendChild(g);
      root.insertBefore(svg, root.firstChild);
      strokes.push({ el, svg, lines, halos, blots, disp, blur, total, drawn: 0, bleed: 0, dry: 0, alpha: 0, active: false });
    });
  }

  function paint(s/*@: Stroke*/) {
    let left = s.drawn;
    s.lines.forEach((line, i) => {
      const len = parseFloat(line.getAttribute("stroke-dasharray") || "0");
      const shown = Math.max(0, Math.min(len, left));
      left -= len;
      const off = String(len - shown);
      line.setAttribute("stroke-dashoffset", off);
      s.halos[i].setAttribute("stroke-dashoffset", off);
      line.style.strokeWidth = (1.4 + s.bleed * 0.9 * o.bleed).toFixed(2);
      s.halos[i].style.strokeWidth = (2 + s.bleed * 5 * o.bleed).toFixed(2);
      s.halos[i].style.opacity = (s.bleed * 0.22).toFixed(3);
      if (s.blots[i]) s.blots[i].setAttribute("r", (shown > 0 ? 1.2 + s.bleed * 2.2 * o.bleed : 0).toFixed(2));
    });
    s.disp.setAttribute("scale", (s.bleed * 7 * o.bleed).toFixed(2));
    s.blur.setAttribute("stdDeviation", (0.15 + s.bleed * 0.55 * o.bleed).toFixed(2));
    s.svg.style.opacity = s.alpha.toFixed(3);
    s.svg.style.setProperty("--dry", s.dry.toFixed(3));
  }

  function setActive(el/*@: Element*/, on/*@: boolean*/) {
    for (const s of strokes) {
      if (s.el !== el) continue;
      if (on && !s.active) {
        s.drawn = 0;
        s.bleed = 0;
        s.dry = 0;
      }
      s.active = on;
      s.el.classList.toggle("is-inked", on);
    }
    loop.kick();
  }

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    if (o.autoplay && !touched && !reduced && strokes.length) {
      const c = t % 2.4;
      if (c < demoPrev) {
        if (demoIndex >= 0) setActive(strokes[demoIndex % strokes.length].el, false);
        demoIndex = (demoIndex + 1) % strokes.length;
        setActive(strokes[demoIndex].el, true);
      }
      if (demoPrev < 1.7 && c >= 1.7 && demoIndex >= 0) setActive(strokes[demoIndex].el, false);
      demoPrev = c;
    }
    let busy = false;
    for (const s of strokes) {
      if (reduced) {
        s.drawn = s.active ? s.total : 0;
        s.bleed = s.active ? 0.6 : 0;
        s.alpha = s.active ? 1 : 0;
        s.dry = 0;
      } else if (s.active) {
        s.alpha = 1;
        s.drawn = Math.min(s.total, s.drawn + o.speed * dt);
        // Ink wicks fast at first, then slows as the fibres saturate.
        if (s.drawn > 8) s.bleed += (1 - s.bleed) * Math.min(1, dt * 1.6);
        busy = busy || s.drawn < s.total || s.bleed < 0.98;
      } else if (s.alpha > 0) {
        // Drying: the line lightens and browns, then lifts away.
        s.dry = Math.min(1, s.dry + dt / o.dry);
        if (s.dry >= 1) s.alpha = Math.max(0, s.alpha - dt / (o.dry * 0.8));
        busy = true;
      }
      paint(s);
    }
    if (reduced) return false;
    return busy || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);

  const over = (e/*@: Event*/) => {
    touched = true;
    const a = (e.target/*@ as Element*/).closest("a");
    if (a && root.contains(a)) setActive(a, true);
  };
  const out = (e/*@: Event*/) => {
    const a = (e.target/*@ as Element*/).closest("a");
    if (a && root.contains(a)) setActive(a, false);
  };
  const focusIn = (e/*@: FocusEvent*/) => {
    const a = (e.target/*@ as Element*/).closest("a");
    if (a && a.matches(":focus-visible")) {
      touched = true;
      setActive(a, true);
    }
  };
  build();
  const ro = new ResizeObserver(() => {
    build();
    loop.kick();
  });
  ro.observe(root);
  root.addEventListener("pointerover", over);
  root.addEventListener("pointerout", out);
  root.addEventListener("focusin", focusIn);
  root.addEventListener("focusout", out);
  return () => {
    loop.stop();
    ro.disconnect();
    for (const s of strokes) {
      s.svg.remove();
      s.el.classList.remove("is-inked");
    }
    root.removeEventListener("pointerover", over);
    root.removeEventListener("pointerout", out);
    root.removeEventListener("focusin", focusIn);
    root.removeEventListener("focusout", out);
  };
}`;

const PAPER_FIBRE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .32 0 0 0 0 .22 0 0 0 .18 0'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23p)'/%3E%3C/svg%3E")`;

const CSS = String.raw`.sig-ib { position: relative; isolation: isolate; width: min(560px, 86%); padding: 34px 40px 36px; border-radius: 2px; color: var(--ib-text); background: radial-gradient(120% 90% at 20% 0%, rgba(255,255,255,.55), transparent 60%), ${PAPER_FIBRE}, var(--ib-paper); box-shadow: 0 1px 1px rgba(60,45,25,.2), 0 2px 0 -1px var(--ib-paper-2), 0 3px 1px -1px rgba(60,45,25,.18), 0 26px 40px -22px rgba(50,35,20,.55); font: 400 var(--ib-size)/1.62 "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif; }
.sig-ib p { position: relative; z-index: 1; margin: 0 0 .7em; }
.sig-ib p:last-child { margin: 0; }
.sig-ib__greet { font-style: italic; }
.sig-ib__sign { text-align: right; font-style: italic; }
.sig-ib a { position: relative; z-index: 1; color: var(--ib-ink); text-decoration: none; border-radius: 2px; transition: color .6s ease; }
.sig-ib a:hover, .sig-ib a.is-inked { color: var(--ib-ink-deep); }
.sig-ib a:focus-visible { outline: 2px solid var(--ib-ink); outline-offset: 3px; }
.sig-ib__ink { --dry: 0; position: absolute; left: 0; top: 0; z-index: 0; overflow: visible; pointer-events: none; }
.sig-ib__line, .sig-ib__halo { fill: none; stroke: color-mix(in srgb, var(--ib-ink-deep) calc((1 - var(--dry)) * 100%), var(--ib-ink-dry)); stroke-linecap: round; }
.sig-ib__line { stroke-width: 1.4; }
.sig-ib__halo { opacity: 0; }
.sig-ib__blot { fill: color-mix(in srgb, var(--ib-ink-deep) calc((1 - var(--dry)) * 100%), var(--ib-ink-dry)); }
.sig-ib-stage { display: grid; place-items: center; overflow: hidden; background: radial-gradient(40% 28% at 52% 62%, rgba(60,40,20,.18), transparent 70%), radial-gradient(90% 75% at 14% 6%, rgba(255,246,226,.9), transparent 55%), linear-gradient(180deg, var(--ib-desk-hi), var(--ib-desk) 60%, var(--ib-desk-lo)); }
.sig-ib-stage[data-mode="card"] .sig-ib { transform: scale(.74); }
.sig-ib-stage > .sig-ib { position: relative; }`;

export const spec: SigSpec = {
  key: "ink-bleed-links",
  fn: "mountInkBleed",
  component: "InkBleedLinks",
  title: "Ink bleed links",
  kind: "surface",
  hint: "Hover or tab to a link and watch the ink wick into the paper",
  helpers: ["reduced", "loop"],
  engine: ENGINE,
  optionsType: "speed: number; bleed: number; dry: number; blot: boolean;",
  css: CSS,
  rootClass: "sig-ib",
  stageClass: "sig-ib-stage",
  vars: (v) => {
    const [ink, dry] = INKS[str(v, "ink", "blueblack")] ?? INKS.blueblack;
    const paper = color(v, "paper", "#f4eee2");
    return {
      "--ib-paper": paper,
      "--ib-paper-2": mix(paper, -0.08),
      "--ib-text": blend(ink, "#2a2520", 0.55),
      "--ib-ink": ink,
      "--ib-ink-deep": mix(ink, -0.25),
      "--ib-ink-dry": dry,
      "--ib-size": "17px",
      "--ib-desk": blend(paper, "#8f9a86", 0.55),
      "--ib-desk-hi": blend(paper, "#b3bca8", 0.45),
      "--ib-desk-lo": blend(paper, "#6f7a68", 0.62),
    };
  },
  options: (v) => ({
    speed: num(v, "speed", 420),
    bleed: num(v, "bleed", 1),
    dry: num(v, "dry", 1.6),
    blot: bool(v, "blot", true),
  }),
  inner: (v) =>
    `<p class="sig-ib__greet">${esc(str(v, "greeting", "Dear Ines,"))}</p><p>The proofs came back this morning, and the <a href="#paper">cotton stock</a> takes ink beautifully. I have marked the <a href="#margins">wider margins</a> we spoke about and left a note on the <a href="#colophon">colophon</a>. Shall we send the <a href="#run">first run</a> on Friday?</p><p class="sig-ib__sign">Yours, Tomas</p>`,
};

export const entry: LibraryEntry = {
  key: "ink-bleed-links",
  name: "Ink bleed links",
  group: "hover",
  summary: "Link underlines written with a fountain pen. Hover and the nib draws the line, then the ink wicks into the cotton fibres and dries lighter when you leave.",
  description:
    "A letter on cotton paper, with links that have no underline until you reach them. Then a nib touches down, leaves a small blot and draws a hand-wavered line left to right under every line of the link. Once the ink is down it starts to feather: it wicks along the fibres of the sheet, spreading and softening exactly like fountain-pen ink on uncoated stock.\n\nMove away and the line dries: it lightens and turns toward brown (iron gall goes properly sepia) before it lifts off. Blue-black, sepia and iron gall inks are included, and bleed, nib speed and drying time are all tunable.\n\nEach link gets its own SVG overlay with a turbulence and displacement filter animated on its own; nothing runs once the ink has dried. Keyboard focus inks the link the same way as hover.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy ink-bleed-links.tsx into your components folder.", "Wrap any prose with <InkBleedLinks>...</InkBleedLinks>; every <a> inside gets the pen."],
  usage: `<InkBleedLinks>
  <p>Read the <a href="/notes">studio notes</a> before the visit.</p>
</InkBleedLinks>`,
  accessibility:
    "Links stay real <a> elements with their colour distinct from body text, so they are recognisable before any hover. Keyboard focus draws the same ink line plus a visible outline. The ink overlays are aria-hidden SVG. With prefers-reduced-motion the line appears at once, lightly feathered, with no drawing or drying animation.",
  browserNotes: "SVG feTurbulence and feDisplacementMap on small overlays, and color-mix() for the drying tint. Works in current Chrome, Edge, Safari and Firefox.",
  tags: ["hover", "links", "ink", "fountain-pen", "paper", "svg-filter", "signature"],
  tier: "free",
  tone: "light",
};
