import type { ControlDef, LibraryEntry } from "@/types/catalog";
import { color, defaultsOf, num } from "@/library/entries/_shared";
import { CURSOR_CSS, generateSig, type SigSpec } from "../shared/kit";
import { blend, mix } from "../shared/color";
import { LENS_JS } from "./loupe";

const controls: ControlDef[] = [
  { name: "size", label: "Bead size", type: "range", min: 50, max: 140, step: 2, default: 84, unit: "px" },
  { name: "power", label: "Magnification", type: "range", min: 1.3, max: 3.5, step: 0.1, default: 2.1, unit: "x" },
  { name: "bulge", label: "Refraction", type: "range", min: 0.2, max: 1.2, step: 0.05, default: 0.8 },
  { name: "chroma", label: "Colour fringe", type: "range", min: 0, max: 0.12, step: 0.01, default: 0.05 },
  { name: "tint", label: "Glass tint", type: "color", default: "#dff1ea" },
  { name: "paper", label: "Newsprint", type: "color", default: "#efe9dc" },
];

const ENGINE =
  LENS_JS +
  "\n\n" +
  String.raw`function mountLensCursor(root/*@: HTMLElement*/, o/*@: LensCursorOptions*/)/*@: () => void*/ {
  const reduced = sigReduced();
  const D = Math.round(o.size);
  const id = "sig-bead-" + Math.random().toString(36).slice(2, 8);
  const svg = sigLensFilter(id, D, o.bulge, o.chroma);
  root.appendChild(svg);
  const source = Array.from(root.children).filter((el) => el !== svg);
  const cur = sigCursor(root, o.pageWide, (x, y) => {
    touched = true;
    const b = root.getBoundingClientRect();
    // In page-wide mode coordinates are viewport-based; the bead still lives in this container.
    tx = o.pageWide ? x - b.left : x;
    ty = o.pageWide ? y - b.top : y;
    on = tx >= 0 && ty >= 0 && tx <= b.width && ty <= b.height;
    loop.kick();
  }, () => {
    on = false;
    loop.kick();
  });
  const make = (cls/*@: string*/) => {
    const el = document.createElement("div");
    el.className = cls;
    el.setAttribute("aria-hidden", "true");
    return el;
  };
  const shadow = make("sig-bead__shadow");
  const bead = make("sig-bead__glass");
  const view = make("sig-bead__view");
  view.style.filter = "url(#" + id + ")";
  const pan = make("sig-bead__pan");
  const zoom = make("sig-bead__zoom");
  zoom.setAttribute("inert", "");
  source.forEach((el) => zoom.appendChild(el.cloneNode(true)));
  pan.appendChild(zoom);
  view.appendChild(pan);
  bead.append(view, make("sig-bead__shine"));
  root.append(shadow, bead);
  bead.style.width = bead.style.height = D + "px";
  shadow.style.width = shadow.style.height = D + "px";

  let W = root.clientWidth;
  let H = root.clientHeight;
  const sizeZoom = () => {
    W = root.clientWidth;
    H = root.clientHeight;
    zoom.style.width = W + "px";
    zoom.style.height = H + "px";
    zoom.style.zoom = String(o.power);
  };
  sizeZoom();
  const ro = new ResizeObserver(sizeZoom);
  ro.observe(root);

  const s = { x: W / 2, y: H / 2, vx: 0, vy: 0, k: 0, kv: 0 };
  let tx = s.x;
  let ty = s.y;
  let on = false;
  let touched = false;

  const frame = (t/*@: number*/, dt/*@: number*/) => {
    if (o.autoplay && !touched && !reduced) {
      on = true;
      tx = W * (0.5 + 0.34 * Math.sin(t * 0.55));
      ty = H * (0.5 + 0.26 * Math.sin(t * 0.9 + 1.2));
    }
    if (reduced || dt === 0) {
      s.x = tx;
      s.y = ty;
      s.k = on ? 1 : 0;
    } else {
      // A light glass bead: quick, with a small overshoot.
      const k = 520;
      const c = 2 * Math.sqrt(k) * 0.62;
      s.vx += ((tx - s.x) * k - s.vx * c) * dt;
      s.vy += ((ty - s.y) * k - s.vy * c) * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.kv += (((on ? 1 : 0) - s.k) * 260 - s.kv * 20) * dt;
      s.k += s.kv * dt;
    }
    const k = Math.max(0, s.k);
    // Squash and stretch along the direction of travel.
    const sp = Math.hypot(s.vx, s.vy);
    const st = Math.min(0.22, sp / 4000);
    const ang = (Math.atan2(s.vy, s.vx) * 180) / Math.PI;
    const sc = 0.4 + 0.6 * Math.min(1.15, k);
    bead.style.opacity = Math.min(1, k * 1.5).toFixed(3);
    bead.style.transform = "translate(" + (s.x - D / 2).toFixed(1) + "px," + (s.y - D / 2).toFixed(1) + "px) rotate(" + ang.toFixed(1) + "deg) scale(" + (sc * (1 + st)).toFixed(3) + "," + (sc * (1 - st * 0.7)).toFixed(3) + ") rotate(" + (-ang).toFixed(1) + "deg)";
    shadow.style.opacity = Math.min(1, k).toFixed(3);
    shadow.style.transform = "translate(" + (s.x - D / 2 + D * 0.22).toFixed(1) + "px," + (s.y - D / 2 + D * 0.3).toFixed(1) + "px) scale(" + (sc * 1.05).toFixed(3) + "," + (sc * 0.8).toFixed(3) + ")";
    pan.style.transform = "translate(" + (D / 2 - s.x * o.power).toFixed(1) + "px," + (D / 2 - s.y * o.power).toFixed(1) + "px)";
    if (reduced) return false;
    const moving = Math.abs(tx - s.x) + Math.abs(ty - s.y) + sp > 0.1 || Math.abs((on ? 1 : 0) - s.k) > 0.002 || Math.abs(s.kv) > 0.002;
    return moving || (o.autoplay && !touched);
  };
  const loop = sigLoop(root, frame);
  return () => {
    loop.stop();
    ro.disconnect();
    cur.destroy();
    svg.remove();
    bead.remove();
    shadow.remove();
  };
}`;

const CSS = String.raw`.sig-bead { position: relative; isolation: isolate; overflow: hidden; width: 100%; height: 100%; min-height: 320px; display: grid; place-items: center; background: radial-gradient(70% 60% at 20% 12%, var(--bd-desk-hi), transparent 60%), linear-gradient(180deg, var(--bd-desk), var(--bd-desk-lo)); color: #1b1a17; }
.sig-bead__paper { position: relative; width: min(520px, 88%); padding: 18px 22px 20px; background: var(--bd-paper); box-shadow: 0 1px 2px rgba(40,30,15,.2), 0 26px 40px -20px rgba(40,30,15,.5); transform: rotate(-1.2deg); font-family: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; }
.sig-bead__paper::before { content: ""; position: absolute; inset: 0; opacity: .5; mix-blend-mode: multiply; pointer-events: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .45 0 0 0 0 .35 0 0 0 .25 0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E"); }
.sig-bead__mast { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 3px double #1b1a17; padding-bottom: 6px; margin-bottom: 10px; }
.sig-bead__mast strong { font-size: 30px; letter-spacing: -0.02em; line-height: 1; }
.sig-bead__mast span { font-size: 10px; }
.sig-bead__cols { display: grid; grid-template-columns: 1.1fr 1fr; gap: 14px; }
.sig-bead__photo { height: 118px; background-color: #f4efe2; background-image: radial-gradient(circle, #1b1a17 0 38%, transparent 42%), radial-gradient(circle, var(--bd-red) 0 30%, transparent 34%); background-size: 4px 4px, 5px 5px; background-position: 0 0, 2px 1px; -webkit-mask: radial-gradient(80% 90% at 40% 60%, #000 40%, rgba(0,0,0,.35) 70%, rgba(0,0,0,.08)); mask: radial-gradient(80% 90% at 40% 60%, #000 40%, rgba(0,0,0,.35) 70%, rgba(0,0,0,.08)); }
.sig-bead__cols h3 { margin: 0 0 4px; font-size: 16px; line-height: 1.1; }
.sig-bead__cols p { margin: 0; font-size: 8.5px; line-height: 1.35; text-align: justify; hyphens: auto; }
.sig-bead__shadow { position: absolute; left: 0; top: 0; z-index: 7; border-radius: 50%; pointer-events: none; opacity: 0; background: radial-gradient(closest-side at 46% 50%, rgba(255,252,236,.95) 0 14%, rgba(255,246,220,.35) 26%, rgba(40,30,15,.32) 46%, rgba(40,30,15,.12) 74%, rgba(40,30,15,0)); filter: blur(3px); mix-blend-mode: multiply; }
.sig-bead__glass { position: absolute; left: 0; top: 0; z-index: 8; border-radius: 50%; pointer-events: none; opacity: 0; transform-origin: 50% 50%; box-shadow: 0 0 0 1px rgba(255,255,255,.55), 0 6px 14px rgba(30,22,10,.35); }
.sig-bead__view { position: absolute; inset: 0; overflow: hidden; border-radius: 50%; background: var(--bd-desk); }
.sig-bead__pan { position: absolute; left: 0; top: 0; will-change: transform; }
.sig-bead__zoom { position: relative; display: grid; place-items: center; background: radial-gradient(70% 60% at 20% 12%, var(--bd-desk-hi), transparent 60%), linear-gradient(180deg, var(--bd-desk), var(--bd-desk-lo)); }
.sig-bead__zoom .sig-bead__paper { box-shadow: none; }
.sig-bead__shine { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(40% 26% at 34% 22%, rgba(255,255,255,.9), rgba(255,255,255,0) 70%), radial-gradient(70% 40% at 60% 96%, var(--bd-tint-glow), transparent 70%), radial-gradient(closest-side, transparent 62%, var(--bd-tint-edge) 92%, rgba(20,30,26,.55)); box-shadow: inset 0 0 0 1px rgba(255,255,255,.4), inset 0 -4px 10px rgba(255,255,255,.25); }
.sig-bead-stage { display: grid; overflow: hidden; }
.sig-bead-stage > .sig-bead { position: absolute; inset: 0; min-height: 0; }
${CURSOR_CSS}`;

export const spec: SigSpec = {
  key: "lens-cursor",
  fn: "mountLensCursor",
  component: "LensCursor",
  title: "Lens cursor",
  kind: "surface",
  cursor: true,
  hint: "Glide over the newsprint: the bead magnifies and bends the type",
  helpers: ["reduced", "loop", "cursor"],
  engine: ENGINE,
  optionsType: "size: number; power: number; bulge: number; chroma: number;",
  css: CSS,
  rootClass: "sig-bead",
  stageClass: "sig-bead-stage",
  vars: (v) => {
    const tint = color(v, "tint", "#dff1ea");
    const paper = color(v, "paper", "#efe9dc");
    return {
      "--bd-paper": paper,
      "--bd-desk": blend(paper, "#8e9a92", 0.55),
      "--bd-desk-hi": mix(paper, 0.4),
      "--bd-desk-lo": blend(paper, "#5f6b64", 0.65),
      "--bd-red": "#c2412d",
      "--bd-tint-edge": blend(tint, "#1f3a30", 0.55),
      "--bd-tint-glow": tint,
    };
  },
  options: (v) => ({
    size: num(v, "size", 84),
    power: num(v, "power", 2.1),
    bulge: num(v, "bulge", 0.8),
    chroma: num(v, "chroma", 0.05),
  }),
  inner: () =>
    `<article class="sig-bead__paper"><header class="sig-bead__mast"><strong>The Morning Lens</strong><span>Vol. 12, No. 4</span></header><div class="sig-bead__cols"><div class="sig-bead__photo" role="img" aria-label="Halftone photograph"></div><div><h3>Small glass, big news</h3><p>A glass bead the size of a fingertip will bend a whole column of type. Hold it close and the dots of a printed photograph turn into a field of separate inks, the serifs grow teeth and the hairlines split into colour at the very edge, where the glass is thickest. Printers once checked registration this way, one bead and a steady hand.</p></div></div></article>`,
};

export const entry: LibraryEntry = {
  key: "lens-cursor",
  name: "Lens cursor",
  group: "cursor",
  summary: "Your pointer becomes a glass bead that magnifies and bends the content under it, with a colour fringe at the rim and a bright caustic in its shadow.",
  description:
    "The pointer turns into a small, clear glass bead resting on the page. Under it the content is magnified and refracted: steady in the middle, bending harder toward the rim where the glass is thickest, with a faint red and blue fringe at the edge. Its shadow on the paper has the bright caustic spot a real bead focuses into it.\n\nThe bead follows on a quick spring and squashes and stretches slightly along its direction of travel, so it feels like a liquid-filled drop rather than a circle mask. It magnifies a live clone of the content you put inside, laid out at the larger size so type stays sharp.\n\nThe demo is a printed newsprint page with a halftone photo, so you can see the dots and serifs come apart under the glass.",
  controls,
  generate: (values) => generateSig(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: ["Copy lens-cursor.tsx into your components folder.", "Wrap your content: <LensCursor style={{ height: 420 }}>...</LensCursor>."],
  usage: `<LensCursor style={{ height: 420 }}>
  <YourArticle />
</LensCursor>`,
  accessibility:
    "The bead and its magnified clone are aria-hidden and inert, so assistive tech meets the content once. The native cursor is hidden only for a mouse with motion allowed; touch input and any key press restore it. With prefers-reduced-motion the bead tracks without spring or stretch.",
  browserNotes: "CSS zoom and an SVG displacement filter on HTML: full refraction in Chrome, Edge and Firefox 126+, magnification without bending in Safari. The bead magnifies this container's content only; pageWide hides the native cursor page-wide but the bead appears over the container.",
  tags: ["cursor", "lens", "magnifier", "glass", "refraction", "signature"],
  tier: "premium",
  price: { amountMinor: 1200, currency: "USD" },
  tone: "light",
};
