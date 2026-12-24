import { addStyle, frameLoop, make, prefersReducedMotion, spring, fontStack, stageHint, grainImage } from "./_kit";

export interface Opts {
  set: string;
  paper: string;
  tab: string;
  count: number;
  open: number;
  glide: number;
  card: boolean;
}

const CSS = `
.rdx{position:absolute;inset:0;overflow:hidden;outline:none;touch-action:none;
  background:linear-gradient(180deg,#c9d3c4 0%,#b8c4b2 64%,#6e4b33 64.2%,#5b3c28 76%,#3e2919 100%);}
.rdx:focus-visible{box-shadow:inset 0 0 0 3px #2b5fd9;}
.rdx-desk{position:absolute;left:0;right:0;top:64%;bottom:0;pointer-events:none;opacity:.55;
  background:repeating-linear-gradient(178deg,rgba(255,220,180,.07) 0 2px,rgba(0,0,0,.06) 2px 6px,rgba(255,220,180,.04) 6px 11px);}
.rdx-light{position:absolute;inset:0;pointer-events:none;background:radial-gradient(60% 55% at 35% 30%,rgba(255,250,235,.45),rgba(255,250,235,0) 70%),radial-gradient(100% 90% at 50% 50%,rgba(0,0,0,0) 60%,rgba(20,15,10,.35) 100%);}
.rdx-grain{position:absolute;inset:0;pointer-events:none;mix-blend-mode:overlay;opacity:.45;}
.rdx-stage{position:absolute;left:50%;top:var(--rdx-axle);width:0;height:0;perspective:1000px;perspective-origin:50% -10%;}
.rdx-drum{position:absolute;left:0;top:0;transform-style:preserve-3d;}
.rdx-card{position:absolute;left:calc(var(--rdx-cw) / -2);top:calc(var(--rdx-ch) / -2);width:var(--rdx-cw);height:var(--rdx-ch);border-radius:5px;
  backface-visibility:hidden;font-family:var(--rdx-sans);color:#2b2620;padding:calc(var(--rdx-ch) * .08) calc(var(--rdx-cw) * .06);box-sizing:border-box;
  background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0) 30%),repeating-linear-gradient(180deg,transparent 0 calc(var(--rdx-ch) * .145 - 1px),rgba(120,150,190,.28) calc(var(--rdx-ch) * .145 - 1px) calc(var(--rdx-ch) * .145)),var(--rdx-paper);
  box-shadow:inset 0 0 0 1px rgba(80,60,30,.18);
  -webkit-mask:radial-gradient(circle calc(var(--rdx-ch) * .07) at 76% 100%,#0000 96%,#000) left/50% 100% no-repeat,radial-gradient(circle calc(var(--rdx-ch) * .07) at 24% 100%,#0000 96%,#000) right/50% 100% no-repeat;
  mask:radial-gradient(circle calc(var(--rdx-ch) * .07) at 76% 100%,#0000 96%,#000) left/50% 100% no-repeat,radial-gradient(circle calc(var(--rdx-ch) * .07) at 24% 100%,#0000 96%,#000) right/50% 100% no-repeat;}
.rdx-tab{position:absolute;right:7%;top:0;transform:translateY(-82%);width:17%;height:22%;border-radius:4px 4px 0 0;background:var(--rdx-tab);
  color:#fff;font:700 calc(var(--rdx-ch) * .12)/1 var(--rdx-display);display:grid;place-items:center;}
.rdx-name{font:700 calc(var(--rdx-ch) * .145)/1.1 var(--rdx-display);letter-spacing:-.01em;margin-top:6%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.rdx-line{font-size:calc(var(--rdx-ch) * .085);line-height:1.7;opacity:.78;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.rdx-note{position:absolute;right:6%;bottom:16%;font:calc(var(--rdx-ch) * .09)/1 "Segoe Print","Bradley Hand","Noteworthy",cursive;color:#3248a0;transform:rotate(-4deg);opacity:.85;}
.rdx-end{position:absolute;top:calc(var(--rdx-r) * -1.15);width:calc(var(--rdx-r) * 2.3);height:calc(var(--rdx-r) * 2.3);border-radius:50%;
  background:radial-gradient(circle,#2d2d2f 0 14%,#a7abb0 15% 20%,rgba(0,0,0,0) 21% 76%,#cfd3d7 77% 82%,#6d7176 83% 86%,rgba(0,0,0,0) 87%);}
.rdx-knob{position:absolute;top:calc(var(--rdx-r) * -.32);width:calc(var(--rdx-r) * .64);height:calc(var(--rdx-r) * .64);border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#4a4a4e,#151517 70%);box-shadow:0 3px 6px rgba(0,0,0,.45),inset 0 1px 1px rgba(255,255,255,.2);}
.rdx-base{position:absolute;left:calc(var(--rdx-cw) * -.6);width:calc(var(--rdx-cw) * 1.2);top:calc(var(--rdx-r) * -.05);height:calc(var(--rdx-r) * .7);
  background:linear-gradient(180deg,#55575b 0,#2a2b2e 18%,#1c1c1e 100%);clip-path:polygon(8% 0,92% 0,100% 100%,0 100%);border-radius:4px;}
.rdx-shadow{position:absolute;left:calc(var(--rdx-cw) * -.85);width:calc(var(--rdx-cw) * 1.7);top:calc(var(--rdx-r) * .45);height:calc(var(--rdx-r) * .5);border-radius:50%;
  background:radial-gradient(closest-side,rgba(20,10,0,.55),rgba(20,10,0,0));filter:blur(4px);}
.rdx-live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;}
`;

const CONTACTS = [
  ["Ada Sample", "Type foundry, Lisbon", "+1 555 0142", "met at the print fair"],
  ["Bruno Example", "Ceramics studio", "+1 555 0177", ""],
  ["Cleo Placeholder", "Letterpress & bindery", "+1 555 0108", "owes me lunch"],
  ["Dev Fictional", "Sound design", "+1 555 0191", ""],
  ["Eli Specimen", "Photo lab, darkroom", "+1 555 0123", "call before 10"],
  ["Fern Draft", "Garden architect", "+1 555 0164", ""],
  ["Gus Mockup", "Furniture maker", "+1 555 0150", "oak samples"],
  ["Hana Demo", "Illustrator", "+1 555 0119", ""],
  ["Ivo Template", "Bike courier co-op", "+1 555 0185", "fast!"],
  ["Juno Stand-in", "Wine bar", "+1 555 0136", ""],
  ["Kai Sketch", "Architect", "+1 555 0172", "sunday market"],
  ["Lena Dummy", "Ceramic glazes", "+1 555 0129", ""],
  ["Milo Proof", "Bookshop", "+1 555 0147", "rare maps"],
  ["Nora Sample", "Tailor", "+1 555 0110", ""],
  ["Otto Example", "Bakery", "+1 555 0193", "rye on fridays"],
  ["Pia Placeholder", "Florist", "+1 555 0158", ""],
  ["Quin Draft", "Recording studio", "+1 555 0181", ""],
  ["Rosa Mockup", "Translator", "+1 555 0138", "German, Dutch"],
  ["Sami Demo", "Shoe repair", "+1 555 0166", ""],
  ["Teo Template", "Glassblower", "+1 555 0104", "workshop tour"],
  ["Uma Stand-in", "Paper mill", "+1 555 0197", ""],
  ["Vik Sketch", "Typesetter", "+1 555 0125", ""],
  ["Wren Dummy", "Beekeeper", "+1 555 0169", "honey in june"],
  ["Xia Proof", "Map maker", "+1 555 0133", ""],
  ["Yara Sample", "Restorer", "+1 555 0188", ""],
  ["Zed Example", "Clockmaker", "+1 555 0115", "fixes anything"],
];
const RECIPES = [
  ["Apricot galette", "Serves 6 · 55 min", "Bake 200°C, 35 min", "Grandma's"],
  ["Brown butter oats", "Serves 2 · 10 min", "Pinch of salt", ""],
  ["Charred leeks", "Serves 4 · 30 min", "Hazelnut dressing", "with fish"],
  ["Dal, slow", "Serves 6 · 1 h", "Temper at the end", ""],
  ["Elderflower cordial", "Makes 1 L · 2 days", "Pick in the morning", "june only"],
  ["Fennel salad", "Serves 4 · 15 min", "Orange, olives", ""],
  ["Ginger beer", "Makes 2 L · 3 days", "Burp the bottles", ""],
  ["Hasselback potatoes", "Serves 4 · 1 h", "Bay leaves", "always"],
  ["Iced coffee, Hanoi", "Serves 1 · 5 min", "Condensed milk", ""],
  ["Jam, plum", "Makes 4 jars", "Set point 105°C", ""],
  ["Kimchi pancake", "Serves 2 · 20 min", "Crisp edges", "late night"],
  ["Lemon posset", "Serves 4 · 3 h", "Cream, sugar, lemon", ""],
  ["Miso soup", "Serves 2 · 10 min", "Never boil the miso", ""],
  ["Nectarine salad", "Serves 4 · 10 min", "Burrata, basil", ""],
  ["Olive oil cake", "Serves 8 · 1 h", "Better next day", "!"],
  ["Pickled onions", "1 jar · 1 h", "Lime, salt", ""],
  ["Quince paste", "1 tray · 3 h", "Stir, stir, stir", ""],
  ["Risotto bianco", "Serves 4 · 35 min", "Rest 2 min", ""],
  ["Sourdough", "2 loaves · 2 days", "Feed at 9", ""],
  ["Tomato toast", "Serves 1 · 5 min", "Grate the tomato", "summer"],
  ["Udon, cold", "Serves 2 · 15 min", "Ice bath", ""],
  ["Vinaigrette", "1 jar · 2 min", "3 oil : 1 vinegar", ""],
  ["Walnut pesto", "1 jar · 10 min", "Toast the nuts", ""],
  ["Xmas pudding", "Serves 10 · 6 h", "Make in november", ""],
  ["Yogurt flatbread", "Makes 6 · 25 min", "Hot pan", ""],
  ["Zucchini fritters", "Serves 4 · 30 min", "Squeeze dry", ""],
];

export function mount(root: HTMLElement, o: Opts): () => void {
  const reduced = prefersReducedMotion();
  const removeStyle = addStyle("dl-rolodex", CSS);
  const wrap = make("div", "rdx", root);
  make("div", "rdx-desk", wrap);
  const stage = make("div", "rdx-stage", wrap);
  const shadow = make("div", "rdx-shadow", stage);
  const base = make("div", "rdx-base", stage);
  const endL = make("div", "rdx-end", stage);
  const endR = make("div", "rdx-end", stage);
  const knob = make("div", "rdx-knob", stage);
  const drum = make("div", "rdx-drum", stage);
  make("div", "rdx-light", wrap);
  const grain = make("div", "rdx-grain", wrap);
  grain.style.backgroundImage = grainImage(0.5, 8);
  const live = make("div", "rdx-live", wrap);
  live.setAttribute("aria-live", "polite");
  void shadow;
  void base;
  wrap.style.setProperty("--rdx-paper", o.paper);
  wrap.style.setProperty("--rdx-tab", o.tab);
  wrap.style.setProperty("--rdx-display", fontStack(root, "--font-display", '"Bricolage Grotesque","Avenir Next",system-ui,sans-serif'));
  wrap.style.setProperty("--rdx-sans", fontStack(root, "--font-sans", '"IBM Plex Sans","Segoe UI",system-ui,sans-serif'));
  wrap.tabIndex = 0;
  wrap.setAttribute("role", "group");
  wrap.setAttribute("aria-roledescription", "rolodex");
  wrap.setAttribute("aria-label", `${o.set === "recipes" ? "Recipe" : "Contact"} rolodex. Scroll, drag or use the arrow keys to flip cards.`);
  if (!o.card) stageHint(wrap, "Scroll or drag to flip through the cards", "rgba(255,240,225,.6)");

  const data = (o.set === "recipes" ? RECIPES : CONTACTS).slice(0, Math.round(o.count));
  const n = data.length;
  const cards = data.map((row, i) => {
    const c = make("div", "rdx-card", drum);
    const tab = make("div", "rdx-tab", c);
    tab.textContent = row[0][0];
    tab.style.right = `${7 + (i % 4) * 19}%`;
    make("div", "rdx-name", c).textContent = row[0];
    make("div", "rdx-line", c).textContent = row[1];
    make("div", "rdx-line", c).textContent = row[2];
    if (row[3]) make("div", "rdx-note", c).textContent = row[3];
    return c;
  });

  const pos = spring(o.set === "recipes" ? 2 : 0, 55, 11);
  let vel = 0;
  let dragging: { y: number; p: number; t: number; vy: number } | null = null;
  let cycle = 0;
  let lastIdx = -1;
  let R = 40;
  let ch = 100;

  const layout = () => {
    const W = wrap.clientWidth;
    const H = wrap.clientHeight;
    const cw = Math.min(W * 0.46, H * 0.36 * 1.75, 440);
    ch = cw / 1.75;
    R = ch * 0.38;
    wrap.style.setProperty("--rdx-cw", `${cw}px`);
    wrap.style.setProperty("--rdx-ch", `${ch}px`);
    wrap.style.setProperty("--rdx-r", `${R}px`);
    wrap.style.setProperty("--rdx-axle", `${H * 0.68}px`);
    const half = cw * 0.56;
    endL.style.left = `${-half - R * 1.15}px`;
    endL.style.transform = `translateX(${R * 1.15}px) rotateY(78deg) translateX(${-R * 1.15}px)`;
    endR.style.left = `${half - R * 1.15}px`;
    endR.style.transform = `translateX(${R * 1.15}px) rotateY(-78deg) translateX(${-R * 1.15}px)`;
    knob.style.left = `${half + R * 0.1}px`;
  };

  const place = () => {
    const p = pos.x;
    const k = 0.35 + o.open * 0.5;
    for (let i = 0; i < n; i++) {
      // Wrap around the drum so the deck is endless.
      let d = i - p;
      d = ((d % n) + n * 1.5) % n - n / 2;
      // Cards bunch against each other away from the open gap, like a real rolodex under gravity.
      // The card you read stands upright; the deck behind fans back, flipped cards fall forward below the axle.
      const ang = d >= 0 ? 4 + 72 * Math.tanh(d * k * 0.8) : 4 - 112 * Math.tanh(-d * 1.4);
      const c = cards[i];
      c.style.transform = `rotateX(${ang}deg) translateY(${-(R + ch / 2)}px)`;
      const shade = Math.min(0.55, Math.abs(d) * 0.08);
      c.style.filter = `brightness(${1 - shade})`;
      c.style.zIndex = String(100 - Math.round(Math.abs(d) * 4));
    }
    const idx = ((Math.round(p) % n) + n) % n;
    if (idx !== lastIdx) {
      lastIdx = idx;
      live.textContent = data[idx][0];
    }
  };

  const draw = (_time: number, dt: number) => {
    if (!reduced) {
      if (o.card) {
        cycle += dt;
        if (cycle > 1.6) {
          cycle = 0;
          pos.target = Math.round(pos.target) + 1;
        }
      } else if (!dragging && Math.abs(vel) > 0.01) {
        // Inertia, then a spring settles on the nearest card.
        pos.target += vel * dt;
        vel *= Math.pow(0.02 * (1 - o.glide * 0.9) + 0.0001, dt);
        if (Math.abs(vel) < 0.6) {
          pos.target = Math.round(pos.target + vel * 0.15);
          vel = 0;
        }
      }
      pos.step(dt);
    } else pos.x = pos.target;
    place();
  };

  layout();
  const loop = frameLoop(wrap, draw, reduced, 0);
  const ro = new ResizeObserver(() => {
    layout();
    loop.wake();
  });
  ro.observe(wrap);

  const onWheel = (e: WheelEvent) => {
    if (o.card) return;
    e.preventDefault();
    vel += e.deltaY * 0.012;
    vel = Math.max(-18, Math.min(18, vel));
    if (reduced) {
      pos.target = Math.round(pos.target + Math.sign(e.deltaY));
      loop.wake();
    }
  };
  const onDown = (e: PointerEvent) => {
    if (o.card) return;
    dragging = { y: e.clientY, p: pos.target, t: performance.now(), vy: 0 };
    wrap.setPointerCapture(e.pointerId);
    vel = 0;
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const now = performance.now();
    const dy = e.clientY - dragging.y;
    const next = dragging.p - dy / (ch * 0.45);
    const dtm = Math.max(1, now - dragging.t) / 1000;
    dragging.vy = (next - pos.target) / dtm;
    dragging.t = now;
    pos.target = next;
    if (reduced) {
      pos.x = next;
      loop.wake();
    }
  };
  const onUp = () => {
    if (!dragging) return;
    vel = Math.max(-18, Math.min(18, dragging.vy * 0.6));
    if (Math.abs(vel) < 0.6) pos.target = Math.round(pos.target);
    dragging = null;
    loop.wake();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") pos.target = Math.round(pos.target) + 1;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") pos.target = Math.round(pos.target) - 1;
    else return;
    e.preventDefault();
    vel = 0;
    loop.wake();
  };
  wrap.addEventListener("wheel", onWheel, { passive: false });
  wrap.addEventListener("pointerdown", onDown);
  wrap.addEventListener("pointermove", onMove);
  wrap.addEventListener("pointerup", onUp);
  wrap.addEventListener("pointercancel", onUp);
  wrap.addEventListener("keydown", onKey);

  return () => {
    loop.stop();
    ro.disconnect();
    wrap.removeEventListener("wheel", onWheel);
    wrap.removeEventListener("pointerdown", onDown);
    wrap.removeEventListener("pointermove", onMove);
    wrap.removeEventListener("pointerup", onUp);
    wrap.removeEventListener("pointercancel", onUp);
    wrap.removeEventListener("keydown", onKey);
    wrap.remove();
    removeStyle();
  };
}
