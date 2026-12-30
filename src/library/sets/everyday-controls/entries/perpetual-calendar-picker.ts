import type { ControlDef, ControlValues, LibraryEntry } from "@/types/catalog";
import { defaultsOf, html as esc, num, str } from "@/library/entries/_shared";
import { generateEc, type EcSpec } from "../shared/kit";

const METALS: Record<string, { hi: string; m: string; mid: string; lo: string; deep: string; drumHi: string; drum: string; drumLo: string; ink: string; lip: string }> = {
  brass: { hi: "#fcecbb", m: "#dcb360", mid: "#a97b32", lo: "#6f4c17", deep: "#4a300b", drumHi: "#ecd08e", drum: "#c99f54", drumLo: "#93692b", ink: "#170f06", lip: "rgba(255,238,186,.6)" },
  nickel: { hi: "#f7f8f5", m: "#cfd2cf", mid: "#9a9f9d", lo: "#636867", deep: "#3c4141", drumHi: "#e4e6e2", drum: "#babdba", drumLo: "#7f8482", ink: "#121516", lip: "rgba(255,255,255,.6)" },
  bronze: { hi: "#f2c79c", m: "#c98e5a", mid: "#a2693a", lo: "#6c401d", deep: "#43250c", drumHi: "#e2ad7b", drum: "#b97c48", drumLo: "#7c4c24", ink: "#140a03", lip: "rgba(255,214,170,.55)" },
};

const WOODS: Record<string, { hi: string; w: string; lo: string }> = {
  walnut: { hi: "#83573a", w: "#5e3922", lo: "#2c190c" },
  oak: { hi: "#c29663", w: "#9b6e40", lo: "#5a3b1d" },
  ebony: { hi: "#3b302a", w: "#1e1714", lo: "#0a0706" },
};

const controls: ControlDef[] = [
  { name: "label", label: "Plaque engraving", type: "text", default: "Arrival date", maxLength: 24 },
  { name: "value", label: "Starting date (YYYY-MM-DD)", type: "text", default: "2027-03-14", maxLength: 10 },
  { name: "min", label: "Earliest date", type: "text", default: "2026-01-01", maxLength: 10 },
  { name: "max", label: "Latest date", type: "text", default: "2032-12-31", maxLength: 10 },
  {
    name: "metal",
    label: "Metal",
    type: "select",
    options: [
      { value: "brass", label: "Machined brass" },
      { value: "nickel", label: "Satin nickel" },
      { value: "bronze", label: "Oiled bronze" },
    ],
    default: "brass",
  },
  {
    name: "faces",
    label: "Drum faces",
    type: "select",
    options: [
      { value: "engraved", label: "Engraved metal" },
      { value: "ivory", label: "Ivory enamel" },
    ],
    default: "engraved",
  },
  {
    name: "wood",
    label: "Base",
    type: "select",
    options: [
      { value: "walnut", label: "Walnut" },
      { value: "oak", label: "Fumed oak" },
      { value: "ebony", label: "Ebonised ash" },
    ],
    default: "walnut",
  },
  { name: "speed", label: "Roll speed", type: "range", min: 0.6, max: 1.6, step: 0.1, default: 1 },
];

/* ---------------------------------------------------------------- server-side date maths (initial ARIA values) */

type Ymd = { y: number; m: number; d: number };
const dimOf = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const serialOf = (t: Ymd) => Math.round(Date.UTC(t.y, t.m - 1, t.d) / 864e5);
function parseIso(s: string): Ymd | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const t = { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
  if (t.m < 1 || t.m > 12 || t.d < 1 || t.d > dimOf(t.y, t.m)) return null;
  return t;
}
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEK_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function rangeOf(v: ControlValues): { lo: Ymd; hi: Ymd; cur: Ymd } {
  let lo = parseIso(str(v, "min", "2026-01-01")) ?? { y: 1900, m: 1, d: 1 };
  let hi = parseIso(str(v, "max", "2032-12-31")) ?? { y: 2100, m: 12, d: 31 };
  if (serialOf(lo) > serialOf(hi)) [lo, hi] = [hi, lo];
  let cur = parseIso(str(v, "value", "2027-03-14")) ?? lo;
  if (serialOf(cur) < serialOf(lo)) cur = lo;
  if (serialOf(cur) > serialOf(hi)) cur = hi;
  return { lo, hi, cur };
}

/* ---------------------------------------------------------------- engine */

const ENGINE = String.raw`function mountPerpetual(root/*@: HTMLElement*/, o/*@: PerpetualCalendarOptions*/)/*@: () => void*/ {
  /*@type Ymd = { y: number; m: number; d: number };
  type Roll = { el: HTMLElement; kind: string; n: number; faces: HTMLElement[]; keys: number[]; p: number; from: number; to: number; t0: number; dur: number; c: number; moving: boolean; R: number; fh: number };
  */
  const reduced = ecReduced();
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const STEP = (34 * Math.PI) / 180;
  const K = 8;
  const uid = "pc" + Math.random().toString(36).slice(2, 8);
  const speed = Math.max(0.3, o.speed || 1);

  /* -------- dates (UTC maths, so time zones never shift a day) */
  const mod = (a/*@: number*/, n/*@: number*/) => ((a % n) + n) % n;
  const dim = (y/*@: number*/, m/*@: number*/) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  const serial = (t/*@: Ymd*/) => Math.round(Date.UTC(t.y, t.m - 1, t.d) / 864e5);
  const fromSerial = (s/*@: number*/)/*@: Ymd*/ => {
    const dt = new Date(s * 864e5);
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
  };
  const parse = (s/*@: string*/)/*@: Ymd | null*/ => {
    const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    if (!r) return null;
    const t = { y: +r[1], m: +r[2], d: +r[3] };
    return t.m < 1 || t.m > 12 || t.d < 1 || t.d > dim(t.y, t.m) ? null : t;
  };
  const pad = (n/*@: number*/) => (n < 10 ? "0" : "") + n;
  const iso = (t/*@: Ymd*/) => t.y + "-" + pad(t.m) + "-" + pad(t.d);
  const wday = (t/*@: Ymd*/) => (new Date(Date.UTC(t.y, t.m - 1, t.d)).getUTCDay() + 6) % 7;
  const long = (t/*@: Ymd*/) => WEEK[wday(t)] + " " + t.d + " " + MONTHS[t.m - 1] + " " + t.y;
  const addMonths = (t/*@: Ymd*/, k/*@: number*/)/*@: Ymd*/ => {
    const total = t.y * 12 + (t.m - 1) + k;
    const y = Math.floor(total / 12);
    const m = mod(total, 12) + 1;
    return { y, m, d: Math.min(t.d, dim(y, m)) };
  };
  const nowDate = new Date();
  const today = { y: nowDate.getFullYear(), m: nowDate.getMonth() + 1, d: nowDate.getDate() };
  let lo = parse(o.min) || { y: 1900, m: 1, d: 1 };
  let hi = parse(o.max) || { y: 2100, m: 12, d: 31 };
  if (serial(lo) > serial(hi)) {
    const swap = lo;
    lo = hi;
    hi = swap;
  }
  const inRange = (t/*@: Ymd*/) => serial(t) >= serial(lo) && serial(t) <= serial(hi);
  const clamp = (t/*@: Ymd*/)/*@: Ymd*/ => (serial(t) < serial(lo) ? { y: lo.y, m: lo.m, d: lo.d } : serial(t) > serial(hi) ? { y: hi.y, m: hi.m, d: hi.d } : t);
  let cur = clamp(parse(o.value) || today);

  /* -------- elements */
  const open = root.querySelector(".ec-pc__open")/*@ as HTMLButtonElement*/;
  const pop = root.querySelector(".ec-pc__pop")/*@ as HTMLElement*/;
  const live = root.querySelector(".ec-pc__live");
  const input = root.querySelector(".ec-pc__value")/*@ as HTMLInputElement | null*/;
  const plaque = root.querySelector(".ec-pc__plaque-text");
  const name = ((plaque && plaque.textContent) || "Date").trim() || "Date";
  root.setAttribute("aria-label", name);

  /* -------- drums: 8 virtual faces each, relabelled as they turn past the back */
  const label = (r/*@: Roll*/, k/*@: number*/) => (r.kind === "d" ? String(mod(k, 31) + 1) : r.kind === "m" ? MONTHS[mod(k, 12)] : r.kind === "wd" ? WEEK[mod(k, 7)] : String(k));
  const index = (kind/*@: string*/, t/*@: Ymd*/) => (kind === "d" ? t.d - 1 : kind === "m" ? t.m - 1 : kind === "wd" ? wday(t) : t.y);
  const rolls/*@: Roll[]*/ = Array.from(root.querySelectorAll/*@<HTMLElement>*/(".ec-pc__drum")).map((el) => {
    const kind = el.getAttribute("data-roll") || "d";
    const faces/*@: HTMLElement[]*/ = [];
    for (let i = 0; i < K; i++) {
      const f = document.createElement("span");
      f.className = "ec-pc__face";
      f.setAttribute("aria-hidden", "true");
      const s = document.createElement("span");
      s.className = "ec-pc__num";
      f.appendChild(s);
      el.appendChild(f);
      faces.push(f);
    }
    const p = index(kind, cur);
    return { el, kind, n: kind === "d" ? 31 : kind === "m" ? 12 : kind === "wd" ? 7 : 0, faces, keys: faces.map(() => NaN), p, from: p, to: p, t0: 0, dur: 0, c: 0, moving: false, R: 60, fh: 50 };
  });
  const rollOf = (el/*@: EventTarget | null*/) => rolls.find((r) => r.el === el && r.kind !== "wd");

  const measure = () => {
    for (const r of rolls) {
      const h = r.el.clientHeight || 80;
      r.fh = Math.round(h * 0.72);
      r.R = r.fh / 2 / Math.tan(STEP / 2);
      for (const f of r.faces) {
        f.style.height = r.fh + "px";
        f.style.marginTop = -r.fh / 2 + "px";
      }
      r.keys = r.keys.map(() => NaN);
      paint(r);
    }
  };

  function paint(r/*@: Roll*/) {
    const base = Math.round(r.p);
    for (let off = -3; off <= 4; off++) {
      const k = base + off;
      const slot = mod(k, K);
      const f = r.faces[slot];
      const a = (k - r.p) * STEP;
      if (Math.abs(a) > 1.52) {
        f.style.visibility = "hidden";
        continue;
      }
      f.style.visibility = "";
      if (r.keys[slot] !== k) {
        r.keys[slot] = k;
        (f.firstChild/*@ as HTMLElement*/).textContent = label(r, k);
      }
      const c = Math.cos(a);
      const s = Math.sin(a);
      f.style.transform = "translateY(" + (r.R * s).toFixed(2) + "px) scaleY(" + Math.max(0.001, c).toFixed(4) + ")";
      // Key light from above: faces tilted up catch it, faces turning under fall into shadow.
      f.style.setProperty("--sh", Math.min(0.92, 0.9 * (1 - c) + (s > 0 ? 0.3 * s : 0)).toFixed(3));
      f.style.setProperty("--hi", (s < 0 ? -0.5 * s * c : 0).toFixed(3));
    }
  }

  /* -------- motion: each drum travels on an ease-out-back whose overshoot is about 1/7 of a face, whatever the distance */
  let now = 0;
  const backFor = (frac/*@: number*/) => {
    let a = 0;
    let b = 3;
    for (let i = 0; i < 24; i++) {
      const c = (a + b) / 2;
      if ((4 * c * c * c) / (27 * (c + 1) * (c + 1)) > frac) b = c;
      else a = c;
    }
    return (a + b) / 2;
  };
  const roll = (r/*@: Roll*/, idx/*@: number*/, delay/*@: number*/) => {
    const target = r.n ? idx + r.n * Math.round((r.p - idx) / r.n) : idx;
    if (Math.abs(target - r.p) < 1e-4) {
      r.p = r.to = target;
      r.moving = false;
      paint(r);
      return false;
    }
    if (reduced) {
      r.p = r.to = target;
      r.moving = false;
      paint(r);
      return false;
    }
    const d = Math.abs(target - r.p);
    r.from = r.p;
    r.to = target;
    r.t0 = now + delay;
    r.dur = (0.36 + 0.14 * Math.sqrt(d)) / speed;
    r.c = backFor(Math.min(0.22, 0.14 / d));
    r.moving = true;
    return true;
  };
  const step = (r/*@: Roll*/) => {
    if (!r.moving) return;
    const u = Math.min(1, Math.max(0, (now - r.t0) / r.dur));
    const x = u - 1;
    r.p = r.from + (r.to - r.from) * (1 + (r.c + 1) * x * x * x + r.c * x * x);
    if (u >= 1) {
      r.p = r.to;
      r.moving = false;
    }
    paint(r);
  };

  /* -------- state */
  const sync = () => {
    for (const r of rolls) {
      if (r.kind === "wd") continue;
      const v = r.kind === "d" ? cur.d : r.kind === "m" ? cur.m : cur.y;
      r.el.setAttribute("aria-valuenow", String(v));
      r.el.setAttribute("aria-valuemin", String(r.kind === "y" ? lo.y : 1));
      r.el.setAttribute("aria-valuemax", String(r.kind === "d" ? dim(cur.y, cur.m) : r.kind === "m" ? 12 : hi.y));
      r.el.setAttribute("aria-valuetext", r.kind === "d" ? WEEK[wday(cur)] + " " + cur.d : r.kind === "m" ? MONTHS[cur.m - 1] : String(cur.y));
    }
    if (input) input.value = iso(cur);
    root.setAttribute("data-value", iso(cur));
  };
  const set = (t/*@: Ymd*/, emit/*@: boolean*/, say/*@: boolean*/, lead/*@: number*/) => {
    const next = clamp(t);
    const changed = serial(next) !== serial(cur);
    cur = next;
    sync();
    let delay = lead;
    let any = false;
    for (const kind of ["d", "m", "y", "wd"]) {
      const r = rolls.find((x) => x.kind === kind);
      if (r && roll(r, index(kind, cur), delay)) {
        any = true;
        delay += 0.11 / speed;
      }
    }
    if (any) loop.kick();
    if (changed && emit) ecEmit(root, "change", { value: iso(cur) });
    if (changed && say && live) live.textContent = long(cur);
  };
  const withField = (kind/*@: string*/, v/*@: number*/)/*@: Ymd*/ => {
    const t = { y: kind === "y" ? v : cur.y, m: kind === "m" ? v : cur.m, d: kind === "d" ? v : cur.d };
    t.d = Math.min(t.d, dim(t.y, t.m));
    return t;
  };

  /* -------- autoplay demo (cards): a few sample dates, never emitted */
  let touched = false;
  let dragging = false;
  let demoAt = 1.4;
  let demoI = 0;
  const DEMO = [19, 47, -9, 371, -350, 62, -13, 29];
  const frame = (t/*@: number*/)/*@: boolean*/ => {
    now = t;
    if (reduced) return false;
    if (o.autoplay && !touched && !dragging && t >= demoAt) {
      demoAt = t + 3.4;
      const jump = DEMO[demoI++ % DEMO.length];
      let s = serial(cur) + jump;
      if (s > serial(hi) || s < serial(lo)) s = serial(cur) - jump;
      set(fromSerial(s), false, false, 0);
    }
    let busy = false;
    for (const r of rolls) {
      step(r);
      if (r.moving) busy = true;
    }
    return busy || dragging || (o.autoplay && !touched);
  };
  const loop = ecLoop(root, frame);
  const ro = new ResizeObserver(measure);
  ro.observe(root);
  measure();
  sync();

  /* -------- drums: keyboard, drag, click a neighbour, wheel */
  const onKey = (e/*@: KeyboardEvent*/) => {
    const r = rollOf(e.currentTarget);
    if (!r) return;
    const span = r.kind === "d" ? dim(cur.y, cur.m) : r.kind === "m" ? 12 : 0;
    const v = r.kind === "d" ? cur.d : r.kind === "m" ? cur.m : cur.y;
    const big = r.kind === "d" ? 7 : r.kind === "m" ? 3 : 10;
    let nv = v;
    if (e.key === "ArrowUp") nv = v + 1;
    else if (e.key === "ArrowDown") nv = v - 1;
    else if (e.key === "PageUp") nv = v + big;
    else if (e.key === "PageDown") nv = v - big;
    else if (e.key === "Home") nv = span ? 1 : lo.y;
    else if (e.key === "End") nv = span ? span : hi.y;
    else return;
    e.preventDefault();
    touched = true;
    nv = span ? mod(nv - 1, span) + 1 : Math.max(lo.y, Math.min(hi.y, nv));
    set(withField(r.kind, nv), true, false, 0);
  };
  let drag/*@: { r: Roll; id: number; y0: number; p0: number; k: number; moved: boolean } | null*/ = null;
  const onDown = (e/*@: PointerEvent*/) => {
    const r = rollOf(e.currentTarget);
    if (!r || e.button !== 0) return;
    e.preventDefault();
    touched = true;
    dragging = true;
    r.moving = false;
    const b = root.getBoundingClientRect();
    drag = { r, id: e.pointerId, y0: e.clientY, p0: r.p, k: b.height / (root.offsetHeight || 1) || 1, moved: false };
    r.el.setPointerCapture(e.pointerId);
    r.el.focus({ preventScroll: true });
    loop.kick();
  };
  const onMove = (e/*@: PointerEvent*/) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = (e.clientY - drag.y0) / drag.k;
    if (Math.abs(dy) > 4) drag.moved = true;
    if (!drag.moved) return;
    const r = drag.r;
    let p = drag.p0 - dy / (r.R * STEP);
    if (!r.n) p = Math.max(lo.y - 0.4, Math.min(hi.y + 0.4, p));
    r.p = p;
    paint(r);
  };
  const onUp = (e/*@: PointerEvent*/) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    const r = d.r;
    drag = null;
    dragging = false;
    let k = Math.round(r.p);
    if (!d.moved) {
      const b = r.el.getBoundingClientRect();
      const off = (e.clientY - (b.top + b.height / 2)) / d.k;
      if (Math.abs(off) > r.fh * 0.4) k += off > 0 ? 1 : -1;
    }
    const v = r.n ? mod(k, r.n) + 1 : Math.max(lo.y, Math.min(hi.y, k));
    set(withField(r.kind, v), true, false, 0);
  };
  let wheelAcc = 0;
  const onWheel = (e/*@: WheelEvent*/) => {
    const r = rollOf(e.currentTarget);
    if (!r) return;
    e.preventDefault();
    touched = true;
    wheelAcc += e.deltaY;
    if (Math.abs(wheelAcc) < 40) return;
    const dir = wheelAcc > 0 ? 1 : -1;
    wheelAcc = 0;
    const span = r.kind === "d" ? dim(cur.y, cur.m) : r.kind === "m" ? 12 : 0;
    const v = (r.kind === "d" ? cur.d : r.kind === "m" ? cur.m : cur.y) + dir;
    set(withField(r.kind, span ? mod(v - 1, span) + 1 : Math.max(lo.y, Math.min(hi.y, v))), true, false, 0);
  };

  /* -------- month view: an almanac card with an APG-style date grid */
  const mk = (tag/*@: string*/, cls/*@: string*/, text/*@?: string*/) => {
    const el = document.createElement(tag);
    el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const CHEVRON = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  pop.setAttribute("aria-label", name);
  const head = mk("div", "ec-pc__pop-head");
  const prev = mk("button", "ec-pc__nav")/*@ as HTMLButtonElement*/;
  prev.type = "button";
  prev.setAttribute("aria-label", "Previous month");
  prev.innerHTML = CHEVRON;
  const next = mk("button", "ec-pc__nav ec-pc__nav--next")/*@ as HTMLButtonElement*/;
  next.type = "button";
  next.setAttribute("aria-label", "Next month");
  next.innerHTML = CHEVRON;
  const title = mk("p", "ec-pc__title");
  title.id = uid + "-title";
  title.setAttribute("aria-live", "polite");
  head.append(prev, title, next);
  const grid = mk("table", "ec-pc__grid");
  grid.setAttribute("role", "grid");
  grid.setAttribute("aria-labelledby", title.id);
  const thead = mk("thead", "");
  const hr = mk("tr", "");
  for (const w of WEEK) {
    const th = mk("th", "ec-pc__dow", w.slice(0, 2));
    th.setAttribute("scope", "col");
    th.setAttribute("abbr", w);
    hr.appendChild(th);
  }
  thead.appendChild(hr);
  const tbody = mk("tbody", "");
  const cells/*@: HTMLElement[]*/ = [];
  for (let row = 0; row < 6; row++) {
    const tr = mk("tr", "");
    for (let col = 0; col < 7; col++) {
      const td = mk("td", "ec-pc__cell");
      td.setAttribute("role", "gridcell");
      tr.appendChild(td);
      cells.push(td);
    }
    tbody.appendChild(tr);
  }
  grid.append(thead, tbody);
  const foot = mk("div", "ec-pc__pop-foot");
  const todayBtn = mk("button", "ec-pc__chip", "Today")/*@ as HTMLButtonElement*/;
  todayBtn.type = "button";
  const closeBtn = mk("button", "ec-pc__chip", "Close")/*@ as HTMLButtonElement*/;
  closeBtn.type = "button";
  foot.append(todayBtn, closeBtn);
  pop.append(head, grid, foot);

  let view/*@: Ymd*/ = { y: cur.y, m: cur.m, d: cur.d };
  let isOpen = false;
  let hideTimer = 0;
  let showRaf = 0;
  const monthKey = (t/*@: Ymd*/) => t.y * 12 + t.m;
  const render = () => {
    const lead = wday({ y: view.y, m: view.m, d: 1 });
    const n = dim(view.y, view.m);
    title.textContent = MONTHS[view.m - 1] + " " + view.y;
    cells.forEach((td, i) => {
      const d = i - lead + 1;
      td.className = "ec-pc__cell";
      for (const a of ["tabindex", "aria-selected", "aria-disabled", "aria-current", "aria-label", "data-day"]) td.removeAttribute(a);
      if (d < 1 || d > n) {
        td.textContent = "";
        td.classList.add("is-empty");
        return;
      }
      const t = { y: view.y, m: view.m, d };
      td.textContent = String(d);
      td.setAttribute("data-day", String(d));
      td.setAttribute("tabindex", d === view.d ? "0" : "-1");
      td.setAttribute("aria-label", long(t));
      const sel = serial(t) === serial(cur);
      td.setAttribute("aria-selected", sel ? "true" : "false");
      if (sel) td.classList.add("is-sel");
      if (!inRange(t)) {
        td.setAttribute("aria-disabled", "true");
        td.classList.add("is-off");
      }
      if (serial(t) === serial(today)) {
        td.setAttribute("aria-current", "date");
        td.classList.add("is-today");
      }
    });
    const noPrev = monthKey(view) <= monthKey(lo);
    const noNext = monthKey(view) >= monthKey(hi);
    if ((noPrev && document.activeElement === prev) || (noNext && document.activeElement === next)) focusCell();
    prev.disabled = noPrev;
    next.disabled = noNext;
    todayBtn.disabled = !inRange(today);
  };
  function focusCell() {
    const td = cells.find((c) => c.getAttribute("tabindex") === "0");
    if (td) td.focus({ preventScroll: true });
  }
  const moveTo = (t/*@: Ymd*/) => {
    view = clamp(t);
    render();
    focusCell();
  };
  const show = () => {
    touched = true;
    window.clearTimeout(hideTimer);
    view = { y: cur.y, m: cur.m, d: cur.d };
    isOpen = true;
    pop.hidden = false;
    render();
    open.setAttribute("aria-expanded", "true");
    root.classList.add("is-open");
    cancelAnimationFrame(showRaf);
    showRaf = requestAnimationFrame(() => pop.classList.add("is-shown"));
    focusCell();
  };
  const hide = (refocus/*@: boolean*/) => {
    if (!isOpen) return;
    isOpen = false;
    cancelAnimationFrame(showRaf);
    pop.classList.remove("is-shown");
    open.setAttribute("aria-expanded", "false");
    root.classList.remove("is-open");
    if (refocus) open.focus({ preventScroll: true });
    hideTimer = window.setTimeout(() => {
      if (!isOpen) pop.hidden = true;
    }, reduced ? 0 : 220);
  };
  const choose = (t/*@: Ymd*/) => {
    if (!inRange(t)) return;
    hide(true);
    // Let the card drop away first, then the drums roll to the new date.
    set(t, true, true, 0.16 / speed);
  };
  const onGridKey = (e/*@: KeyboardEvent*/) => {
    const s = serial(view);
    let t/*@: Ymd | null*/ = null;
    if (e.key === "ArrowLeft") t = fromSerial(s - 1);
    else if (e.key === "ArrowRight") t = fromSerial(s + 1);
    else if (e.key === "ArrowUp") t = fromSerial(s - 7);
    else if (e.key === "ArrowDown") t = fromSerial(s + 7);
    else if (e.key === "Home") t = fromSerial(s - wday(view));
    else if (e.key === "End") t = fromSerial(s + 6 - wday(view));
    else if (e.key === "PageUp") t = addMonths(view, e.shiftKey ? -12 : -1);
    else if (e.key === "PageDown") t = addMonths(view, e.shiftKey ? 12 : 1);
    else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(view);
      return;
    } else return;
    e.preventDefault();
    moveTo(t);
  };
  const onGridClick = (e/*@: MouseEvent*/) => {
    const td = (e.target/*@ as HTMLElement*/).closest("td[data-day]");
    if (!td) return;
    const t = { y: view.y, m: view.m, d: +(td.getAttribute("data-day") || 1) };
    if (!inRange(t)) return;
    choose(t);
  };
  const onPopKey = (e/*@: KeyboardEvent*/) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
    hide(true);
  };
  const onPopOut = (e/*@: FocusEvent*/) => {
    const to = e.relatedTarget/*@ as Node | null*/;
    if (isOpen && to && !pop.contains(to) && to !== open) hide(false);
  };
  const onDocDown = (e/*@: PointerEvent*/) => {
    const t = e.target/*@ as Node*/;
    if (isOpen && !pop.contains(t) && !open.contains(t)) hide(false);
  };
  const onOpen = () => (isOpen ? hide(true) : show());
  const onPrev = () => {
    view = addMonths(view, -1);
    view = clamp(view);
    render();
  };
  const onNext = () => {
    view = addMonths(view, 1);
    view = clamp(view);
    render();
  };
  const onToday = () => moveTo(today);
  const onClose = () => hide(true);
  const onTouch = () => {
    touched = true;
  };

  for (const r of rolls) {
    if (r.kind === "wd") continue;
    r.el.addEventListener("keydown", onKey);
    r.el.addEventListener("pointerdown", onDown);
    r.el.addEventListener("pointermove", onMove);
    r.el.addEventListener("pointerup", onUp);
    r.el.addEventListener("pointercancel", onUp);
    r.el.addEventListener("wheel", onWheel, { passive: false });
  }
  open.addEventListener("click", onOpen);
  prev.addEventListener("click", onPrev);
  next.addEventListener("click", onNext);
  todayBtn.addEventListener("click", onToday);
  closeBtn.addEventListener("click", onClose);
  grid.addEventListener("keydown", onGridKey);
  grid.addEventListener("click", onGridClick);
  pop.addEventListener("keydown", onPopKey);
  pop.addEventListener("focusout", onPopOut);
  root.addEventListener("focusin", onTouch);
  document.addEventListener("pointerdown", onDocDown);

  return () => {
    loop.stop();
    ro.disconnect();
    window.clearTimeout(hideTimer);
    cancelAnimationFrame(showRaf);
    for (const r of rolls) {
      r.el.removeEventListener("keydown", onKey);
      r.el.removeEventListener("pointerdown", onDown);
      r.el.removeEventListener("pointermove", onMove);
      r.el.removeEventListener("pointerup", onUp);
      r.el.removeEventListener("pointercancel", onUp);
      r.el.removeEventListener("wheel", onWheel);
      for (const f of r.faces) f.remove();
    }
    open.removeEventListener("click", onOpen);
    pop.removeEventListener("keydown", onPopKey);
    pop.removeEventListener("focusout", onPopOut);
    root.removeEventListener("focusin", onTouch);
    document.removeEventListener("pointerdown", onDocDown);
    pop.replaceChildren();
    pop.hidden = true;
    pop.classList.remove("is-shown");
    root.classList.remove("is-open");
  };
}`;

/* ---------------------------------------------------------------- styles */

const WOOD_GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='460' height='96'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.0035 0.13' numOctaves='4' seed='11'/><feColorMatrix values='0 0 0 0 0.07 0 0 0 0 0.03 0 0 0 0 0.01 3.4 0 0 0 -1.35'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>\")";
const PORES =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='60'><filter id='p'><feTurbulence type='fractalNoise' baseFrequency='0.015 0.8' numOctaves='2' seed='3'/><feColorMatrix values='0 0 0 0 0.04 0 0 0 0 0.015 0 0 0 0 0 2.2 0 0 0 -1.05'/></filter><rect width='100%' height='100%' filter='url(%23p)'/></svg>\")";
const LEATHER =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='l'><feTurbulence type='fractalNoise' baseFrequency='0.42' numOctaves='3' seed='5'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.2 0.62'/></filter><rect width='100%' height='100%' filter='url(%23l)'/></svg>\")";
const PAPER =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='q'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' seed='9'/><feColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.26 0 0 0 0 0.12 0 0 0 -0.9 0.5'/></filter><rect width='100%' height='100%' filter='url(%23q)'/></svg>\")";

const BRUSHED = "repeating-linear-gradient(0deg, rgba(255,255,255,.07) 0 1px, rgba(0,0,0,.045) 1px 2px, transparent 2px 3px, rgba(255,255,255,.03) 3px 5px)";

const CSS = String.raw`.ec-pc { position: relative; display: block; width: 448px; height: 326px; color: var(--pc-ink); font-family: "Palatino Linotype", Palatino, "Book Antiqua", "Iowan Old Style", Georgia, serif; -webkit-tap-highlight-color: transparent; }
.ec-pc *, .ec-pc *::before, .ec-pc *::after { box-sizing: border-box; }
.ec-pc__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.ec-pc__shadow { position: absolute; left: 6px; right: -26px; bottom: 0; height: 40px; border-radius: 50%; background: radial-gradient(closest-side, rgba(4,10,6,.72), rgba(4,10,6,.35) 55%, rgba(4,10,6,0)); filter: blur(7px); transform: translateX(16px); pointer-events: none; }
.ec-pc__frame { position: absolute; z-index: 2; left: 24px; top: 0; width: 400px; height: 226px; border-radius: 18px 18px 5px 5px; background: radial-gradient(90% 70% at 18% 0%, rgba(255,252,232,.55), rgba(255,252,232,0) 62%), linear-gradient(104deg, rgba(255,255,255,0) 34%, rgba(255,250,228,.22) 44%, rgba(255,255,255,0) 54%), ${BRUSHED}, linear-gradient(180deg, var(--pc-m-hi) 0%, var(--pc-m) 9%, var(--pc-m-mid) 30%, var(--pc-m-lo) 48%, var(--pc-m-mid) 70%, var(--pc-m) 88%, var(--pc-m-lo) 100%); box-shadow: inset 0 1.5px 0 rgba(255,255,255,.75), inset 0 -3px 0 rgba(0,0,0,.22), inset 2px 0 0 rgba(255,255,255,.28), inset -2px 0 0 rgba(0,0,0,.2), 0 1px 0 rgba(0,0,0,.45), 18px 20px 26px -12px rgba(0,0,0,.6); }
.ec-pc__frame::after { content: ""; position: absolute; left: 8px; right: 8px; top: 7px; height: 2px; border-radius: 2px; background: linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.75) 22%, rgba(255,255,255,.2) 70%, rgba(255,255,255,0)); pointer-events: none; }
.ec-pc__screw { position: absolute; width: 13px; height: 13px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, var(--pc-m-hi), var(--pc-m-mid) 55%, var(--pc-m-deep)); box-shadow: inset 0 0 0 1px rgba(0,0,0,.35), 0 1px 0 rgba(255,255,255,.55), 0 -1px 1px rgba(0,0,0,.3); }
.ec-pc__screw::after { content: ""; position: absolute; left: 1.5px; right: 1.5px; top: 5.5px; height: 2px; border-radius: 1px; background: rgba(30,18,4,.75); box-shadow: 0 1px 0 rgba(255,255,255,.4); transform: rotate(var(--pc-r, 30deg)); }
.ec-pc__screw--tl { left: 14px; top: 16px; }
.ec-pc__screw--tr { right: 14px; top: 16px; --pc-r: -55deg; }
.ec-pc__screw--bl { left: 14px; bottom: 9px; --pc-r: 80deg; }
.ec-pc__screw--br { right: 14px; bottom: 9px; --pc-r: 10deg; }
.ec-pc__mark { position: absolute; right: 40px; bottom: 6px; font-size: 11px; font-style: italic; letter-spacing: .02em; color: var(--pc-ink); opacity: .72; text-shadow: 0 1px 0 var(--pc-lip); }
.ec-pc__bezel { position: absolute; padding: 5px; border-radius: 10px; background: linear-gradient(180deg, var(--pc-m-deep), var(--pc-m-lo) 30%, var(--pc-m) 78%, var(--pc-m-hi)); box-shadow: 0 1.5px 0 rgba(255,250,226,.7), 0 -1px 0 rgba(50,28,4,.4), inset 0 1px 2px rgba(0,0,0,.45); }
.ec-pc__bezel--wd { left: 54px; top: 26px; width: 292px; height: 64px; }
.ec-pc__bezel--d { left: 18px; top: 104px; width: 92px; height: 98px; }
.ec-pc__bezel--m { left: 120px; top: 104px; width: 158px; height: 98px; }
.ec-pc__bezel--y { left: 288px; top: 104px; width: 94px; height: 98px; }
.ec-pc__drum { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: 6px; background: var(--pc-cavity); cursor: ns-resize; touch-action: none; outline: none; user-select: none; -webkit-user-select: none; }
.ec-pc__bezel--wd .ec-pc__drum { cursor: default; }
.ec-pc__drum::after { content: ""; position: absolute; inset: 0; z-index: 3; border-radius: inherit; pointer-events: none; background: linear-gradient(180deg, rgba(10,5,0,.82) 0%, rgba(10,5,0,.3) 20%, rgba(255,248,226,.16) 36%, rgba(255,248,226,0) 50%, rgba(10,5,0,0) 62%, rgba(10,5,0,.38) 82%, rgba(10,5,0,.88) 100%), linear-gradient(90deg, rgba(10,5,0,.42), rgba(10,5,0,0) 14%, rgba(10,5,0,0) 86%, rgba(10,5,0,.42)); box-shadow: inset 0 10px 10px -7px rgba(0,0,0,.75), inset 0 0 0 1px rgba(0,0,0,.6); }
.ec-pc__drum:focus-visible { outline: 3px solid var(--pc-focus); outline-offset: 7px; box-shadow: 0 0 0 7px var(--pc-focus-in); }
.ec-pc__face { position: absolute; left: 0; right: 0; top: 50%; display: grid; place-items: center; background: linear-gradient(90deg, rgba(0,0,0,.18), rgba(0,0,0,0) 10%, rgba(255,255,255,.06) 30%, rgba(0,0,0,0) 60%, rgba(0,0,0,.16)), repeating-linear-gradient(90deg, rgba(255,255,255,.08) 0 1px, rgba(0,0,0,.05) 1px 2px, transparent 2px 4px), linear-gradient(180deg, var(--pc-drum-hi), var(--pc-drum) 46%, var(--pc-drum-lo)); border-top: 1px solid rgba(20,10,0,.5); border-bottom: 1px solid rgba(255,244,214,.28); will-change: transform; }
.ec-pc__face::before, .ec-pc__face::after { content: ""; position: absolute; inset: 0; z-index: 2; pointer-events: none; }
.ec-pc__face::before { background: rgba(255,248,226,.85); opacity: var(--hi, 0); }
.ec-pc__face::after { background: rgb(14,8,2); opacity: var(--sh, 0); }
.ec-pc__num { position: relative; z-index: 1; font-size: 40px; font-weight: 700; line-height: 1; color: var(--pc-ink); text-shadow: 0 1px 0 var(--pc-lip), 0 -1px 0 rgba(0,0,0,.3); font-variant-numeric: lining-nums; white-space: nowrap; }
.ec-pc__bezel--m .ec-pc__num { font-size: 30px; font-style: italic; font-weight: 700; }
.ec-pc__bezel--y .ec-pc__num { font-size: 31px; letter-spacing: -.01em; }
.ec-pc__bezel--wd .ec-pc__num { font-size: 27px; font-style: italic; font-weight: 400; letter-spacing: .01em; }
.ec-pc[data-faces="ivory"] .ec-pc__face { background: linear-gradient(90deg, rgba(60,40,10,.16), rgba(0,0,0,0) 12%, rgba(0,0,0,0) 88%, rgba(60,40,10,.14)), linear-gradient(180deg, #fbf6e8, #efe5cd 50%, #d9caa6); border-top-color: rgba(80,60,30,.45); border-bottom-color: rgba(255,255,255,.5); }
.ec-pc[data-faces="ivory"] .ec-pc__num { color: #1d150c; text-shadow: none; }
.ec-pc__plinth { position: absolute; z-index: 1; left: 0; top: 214px; width: 448px; height: 98px; border-radius: 9px 9px 12px 12px; background: linear-gradient(180deg, rgba(255,232,196,.16), rgba(255,232,196,0) 30%), radial-gradient(70% 120% at 12% 0%, rgba(255,226,180,.2), rgba(255,226,180,0) 60%), ${PORES} 0 0 / 180px 60px, ${WOOD_GRAIN} 0 0 / 460px 96px, linear-gradient(180deg, var(--pc-w-hi), var(--pc-w) 45%, var(--pc-w-lo)); box-shadow: inset 0 -3px 4px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,225,185,.35), inset 2px 0 0 rgba(255,225,185,.1), 0 2px 1px rgba(0,0,0,.5), 22px 22px 28px -14px rgba(0,0,0,.65); }
.ec-pc__top { position: absolute; left: 0; right: 0; top: 0; height: 18px; border-radius: 9px 9px 2px 2px; background: linear-gradient(180deg, rgba(255,226,184,.3), rgba(255,226,184,.06)), ${WOOD_GRAIN} 30px 20px / 460px 96px, var(--pc-w-hi); box-shadow: inset 0 1px 0 rgba(255,236,206,.5), 0 1px 0 rgba(0,0,0,.35); }
.ec-pc__top::after { content: ""; position: absolute; left: 22px; right: 18px; top: 4px; height: 12px; border-radius: 50%; background: radial-gradient(closest-side, rgba(10,4,0,.6), rgba(10,4,0,0)); filter: blur(2px); }
.ec-pc__plaque { position: absolute; left: 30px; top: 38px; width: 236px; height: 42px; display: grid; place-items: center; padding: 0 20px; border-radius: 4px; background: radial-gradient(80% 90% at 20% 0%, rgba(255,252,232,.45), rgba(255,252,232,0) 65%), ${BRUSHED}, linear-gradient(180deg, var(--pc-m-hi), var(--pc-m) 35%, var(--pc-m-mid) 75%, var(--pc-m-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.7), inset 0 -1px 0 rgba(0,0,0,.3), 0 1px 1px rgba(0,0,0,.55), 0 3px 6px rgba(0,0,0,.35); }
.ec-pc__plaque::before, .ec-pc__plaque::after { content: ""; position: absolute; top: 50%; width: 6px; height: 6px; margin-top: -3px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, var(--pc-m-hi), var(--pc-m-lo)); box-shadow: inset 0 0 0 1px rgba(0,0,0,.35); }
.ec-pc__plaque::before { left: 8px; }
.ec-pc__plaque::after { right: 8px; }
.ec-pc__plaque-text { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 19px; font-style: italic; color: var(--pc-ink); text-shadow: 0 1px 0 var(--pc-lip), 0 -1px 0 rgba(0,0,0,.25); }
.ec-pc__open { position: absolute; right: 28px; top: 37px; height: 44px; display: inline-flex; align-items: center; gap: 9px; padding: 0 16px 0 13px; border: 0; border-radius: 7px; cursor: pointer; font-family: inherit; font-size: 16px; font-style: italic; font-weight: 700; line-height: 1; color: var(--pc-ink); text-shadow: 0 1px 0 var(--pc-lip); background: radial-gradient(90% 90% at 25% 0%, rgba(255,252,232,.5), rgba(255,252,232,0) 70%), ${BRUSHED}, linear-gradient(180deg, var(--pc-m-hi), var(--pc-m) 40%, var(--pc-m-mid) 80%, var(--pc-m-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.75), inset 0 -2px 0 rgba(0,0,0,.25), 0 1px 0 rgba(0,0,0,.55), 0 4px 0 var(--pc-m-deep), 0 7px 9px rgba(0,0,0,.45); transform: translateY(-3px); transition: transform .12s cubic-bezier(.3,1.6,.5,1), box-shadow .12s ease; }
.ec-pc__open:hover { filter: brightness(1.05); }
.ec-pc__open:active, .ec-pc.is-open .ec-pc__open { transform: translateY(0); box-shadow: inset 0 1px 0 rgba(255,255,255,.6), inset 0 -1px 0 rgba(0,0,0,.25), 0 1px 0 var(--pc-m-deep), 0 2px 3px rgba(0,0,0,.5); }
.ec-pc__open:focus-visible { outline: 3px solid var(--pc-focus); outline-offset: 4px; box-shadow: 0 0 0 4px var(--pc-focus-in), 0 4px 0 var(--pc-m-deep); }
.ec-pc__glyph { width: 17px; height: 17px; border-radius: 2px; border: 1.5px solid currentColor; border-top-width: 4px; background: radial-gradient(circle, currentColor 0 1.1px, transparent 1.4px) 1px 1px / 4.6px 4.2px; opacity: .85; }
.ec-pc__pop { position: absolute; z-index: 5; left: 50%; top: -14px; width: 330px; margin-left: -165px; padding: 14px 16px 12px; border-radius: 5px; color: #251c12; font-family: inherit; background: linear-gradient(180deg, rgba(255,255,255,.35), rgba(255,255,255,0) 40%), ${PAPER} 0 0 / 160px 160px, #f3ebd9; box-shadow: inset 0 0 0 1px rgba(90,64,30,.18), inset 0 0 0 5px rgba(243,235,217,1), inset 0 0 0 6px rgba(120,86,40,.28), 0 2px 3px rgba(0,0,0,.35), 0 26px 40px -12px rgba(0,0,0,.6); opacity: 0; transform: translateY(18px) rotate(-.8deg) scale(.97); transform-origin: 50% 100%; transition: opacity .18s ease, transform .34s cubic-bezier(.2,1.3,.4,1); }
.ec-pc__pop.is-shown { opacity: 1; transform: none; }
.ec-pc__pop[hidden] { display: none; }
.ec-pc__pop-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 2px 2px 8px; }
.ec-pc__title { margin: 0; font-size: 21px; font-style: italic; font-weight: 700; color: #241a10; }
.ec-pc__nav { width: 36px; height: 36px; display: grid; place-items: center; border: 0; border-radius: 50%; cursor: pointer; color: #2a1d0e; background: radial-gradient(circle at 35% 30%, var(--pc-m-hi), var(--pc-m) 45%, var(--pc-m-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.7), 0 1px 0 rgba(0,0,0,.4), 0 2px 4px rgba(0,0,0,.25); }
.ec-pc__nav--next svg { transform: scaleX(-1); }
.ec-pc__nav:disabled { cursor: not-allowed; opacity: .4; }
.ec-pc__grid { width: 100%; border-collapse: collapse; table-layout: fixed; }
.ec-pc__dow { padding: 4px 0 6px; font-size: 13px; font-weight: 400; font-style: italic; color: #5b4a35; border-bottom: 1px solid rgba(110,80,40,.3); }
.ec-pc__cell { position: relative; isolation: isolate; height: 38px; padding: 0; text-align: center; font-size: 17px; font-variant-numeric: lining-nums tabular-nums; color: #241a10; cursor: pointer; border-radius: 50%; outline: none; }
.ec-pc__cell.is-empty { cursor: default; }
.ec-pc__cell:not(.is-empty):not(.is-off):not(.is-sel):hover { background: rgba(150,110,50,.14); }
.ec-pc__cell.is-today::after { content: ""; position: absolute; left: 50%; bottom: 5px; width: 14px; height: 2px; margin-left: -7px; border-radius: 1px; background: currentColor; }
.ec-pc__cell.is-sel { color: var(--pc-ink); font-weight: 700; text-shadow: 0 1px 0 var(--pc-lip); }
.ec-pc__cell.is-sel::before { content: ""; position: absolute; z-index: -1; left: 50%; top: 50%; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%; background: radial-gradient(circle at 36% 30%, var(--pc-m-hi), var(--pc-m) 45%, var(--pc-m-mid) 75%, var(--pc-m-lo)); box-shadow: inset 0 1px 0 rgba(255,255,255,.7), inset 0 -1px 1px rgba(0,0,0,.3), 0 1px 2px rgba(0,0,0,.35); }
.ec-pc__cell.is-off { color: #7b6c58; text-decoration: line-through; text-decoration-color: rgba(90,70,40,.55); cursor: not-allowed; }
.ec-pc__cell:focus-visible { outline: 3px solid var(--pc-focus); outline-offset: -3px; }
.ec-pc__pop-foot { display: flex; justify-content: space-between; margin-top: 8px; padding-top: 8px; border-top: 1px solid rgba(110,80,40,.25); }
.ec-pc__chip { min-height: 32px; padding: 0 12px; border: 0; border-radius: 6px; background: transparent; cursor: pointer; font: inherit; font-size: 15px; font-style: italic; color: #3b2a16; text-decoration: underline; text-decoration-color: rgba(59,42,22,.35); text-underline-offset: 3px; }
.ec-pc__chip:hover { background: rgba(150,110,50,.12); }
.ec-pc__chip:disabled { cursor: not-allowed; color: #7b6c58; }
.ec-pc__nav:focus-visible, .ec-pc__chip:focus-visible { outline: 3px solid var(--pc-focus); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .ec-pc__pop, .ec-pc__open { transition: none; } }
@media (forced-colors: active) { .ec-pc__drum::after, .ec-pc__face::before, .ec-pc__face::after { display: none; } .ec-pc__cell.is-sel { outline: 2px solid CanvasText; } }
.ec-pc-stage { display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); place-items: center; overflow: hidden; background: radial-gradient(55% 60% at 24% 10%, rgba(255,214,150,.3), rgba(255,214,150,0) 70%), radial-gradient(80% 60% at 50% 108%, rgba(0,0,0,.45), rgba(0,0,0,0) 70%), ${LEATHER} 0 0 / 220px 220px, linear-gradient(160deg, var(--pc-desk-hi), var(--pc-desk) 50%, var(--pc-desk-lo)); }
.ec-pc-stage::before { content: ""; position: absolute; inset: 18px; border-radius: 6px; border: 1.5px dashed rgba(220,200,150,.2); box-shadow: 0 0 0 7px rgba(0,0,0,.08); pointer-events: none; }`;

function initialInner(v: ControlValues, label: string): string {
  const { lo, hi, cur } = rangeOf(v);
  const wd = (new Date(Date.UTC(cur.y, cur.m - 1, cur.d)).getUTCDay() + 6) % 7;
  const drum = (kind: string, aria: string, now: number, min: number, max: number, text: string) =>
    `<div class="ec-pc__bezel ec-pc__bezel--${kind}"><div class="ec-pc__drum" data-roll="${kind}" role="spinbutton" tabindex="0" aria-label="${aria}" aria-valuenow="${now}" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuetext="${esc(text)}"></div></div>`;
  const screws = ["tl", "tr", "bl", "br"].map((c) => `<span class="ec-pc__screw ec-pc__screw--${c}" aria-hidden="true"></span>`).join("");
  return (
    `<span class="ec-pc__shadow" aria-hidden="true"></span>` +
    `<div class="ec-pc__frame">${screws}` +
    `<div class="ec-pc__bezel ec-pc__bezel--wd" aria-hidden="true"><div class="ec-pc__drum" data-roll="wd"></div></div>` +
    drum("d", "Day", cur.d, 1, dimOf(cur.y, cur.m), `${WEEK_NAMES[wd]} ${cur.d}`) +
    drum("m", "Month", cur.m, 1, 12, MONTH_NAMES[cur.m - 1]) +
    drum("y", "Year", cur.y, lo.y, hi.y, String(cur.y)) +
    `<span class="ec-pc__mark" aria-hidden="true">Wexley No. 7</span></div>` +
    `<div class="ec-pc__plinth"><span class="ec-pc__top" aria-hidden="true"></span><span class="ec-pc__plaque"><span class="ec-pc__plaque-text">${label}</span></span>` +
    `<button type="button" class="ec-pc__open" aria-haspopup="dialog" aria-expanded="false"><span class="ec-pc__glyph" aria-hidden="true"></span>Month view</button></div>` +
    `<div class="ec-pc__pop" role="dialog" hidden></div>` +
    `<span class="ec-pc__live ec-pc__sr" aria-live="polite"></span>` +
    `<input type="hidden" class="ec-pc__value" name="date" />`
  );
}

export const spec: EcSpec = {
  key: "perpetual-calendar-picker",
  fn: "mountPerpetual",
  component: "PerpetualCalendar",
  title: "Perpetual calendar date picker",
  hint: "Drag a drum, use the arrow keys, or press Month view and pick a day: the drums roll to it.",
  kind: "widget",
  helpers: ["reduced", "emit", "loop"],
  engine: ENGINE,
  optionsType: "value: string; min: string; max: string; speed: number;",
  css: CSS,
  fit: { card: 0.74, stage: 0.56 },
  rootClass: "ec-pc",
  stageClass: "ec-pc-stage",
  rootAttrs: (v) => `role="group" data-faces="${str(v, "faces", "engraved") === "ivory" ? "ivory" : "engraved"}"`,
  events: [{ name: "change", prop: "onChange", detail: "{ value: string }", doc: "Fires when the person picks a date. value is an ISO date, YYYY-MM-DD." }],
  vars: (v) => {
    const metal = METALS[str(v, "metal", "brass")] ?? METALS.brass;
    const wood = WOODS[str(v, "wood", "walnut")] ?? WOODS.walnut;
    return {
      "--pc-m-hi": metal.hi,
      "--pc-m": metal.m,
      "--pc-m-mid": metal.mid,
      "--pc-m-lo": metal.lo,
      "--pc-m-deep": metal.deep,
      "--pc-drum-hi": metal.drumHi,
      "--pc-drum": metal.drum,
      "--pc-drum-lo": metal.drumLo,
      "--pc-ink": metal.ink,
      "--pc-lip": metal.lip,
      "--pc-cavity": "#120b05",
      "--pc-focus": "#13254d",
      "--pc-focus-in": "#fff3d0",
      "--pc-w-hi": wood.hi,
      "--pc-w": wood.w,
      "--pc-w-lo": wood.lo,
      "--pc-desk": "#21392d",
      "--pc-desk-hi": "#335744",
      "--pc-desk-lo": "#0f1d16",
    };
  },
  options: (v) => {
    const { lo, hi, cur } = rangeOf(v);
    const iso = (t: Ymd) => `${t.y}-${String(t.m).padStart(2, "0")}-${String(t.d).padStart(2, "0")}`;
    return {
      value: parseIso(str(v, "value", "2027-03-14")) ? iso(cur) : str(v, "value", ""),
      min: parseIso(str(v, "min", "")) ? iso(lo) : str(v, "min", ""),
      max: parseIso(str(v, "max", "")) ? iso(hi) : str(v, "max", ""),
      speed: Math.max(0.6, Math.min(1.6, num(v, "speed", 1))),
    };
  },
  label: (v) => str(v, "label", "Arrival date") || "Arrival date",
  inner: initialInner,
};

export const entry: LibraryEntry = {
  key: "perpetual-calendar-picker",
  name: "Perpetual calendar date picker",
  group: "interactive",
  summary: "A working date picker built as a brass-and-walnut perpetual desk calendar: choose a day and the engraved drums roll to it, one after another.",
  description:
    "A desk calendar from a fictional instrument maker, Wexley, turned into a real form control. A machined brass frame with slotted screws and chamfered windows sits on a walnut plinth. Behind the windows, four engraved drums carry the weekday, day, month and year. They are lit from above, so each face brightens as it rises into view and darkens as it turns under. An engraved plaque on the base names the field.\n\nPick a date and the drums roll to it in a short cascade: day, then month, then year, then the weekday follows. Each drum overshoots its detent slightly and settles back. You can drag a drum, click the number above or below it, scroll it, or focus it and use the arrow keys. Month view opens an almanac card with a full keyboard date grid. Every change fires onChange with an ISO date, and a hidden input named date carries the value inside forms. Controls set the plaque text, starting date, earliest and latest dates, metal, drum faces, wood and roll speed.",
  controls,
  generate: (values) => generateEc(spec, { ...defaultsOf(controls), ...values }),
  dependencies: [],
  install: [
    "Copy perpetual-calendar-picker.tsx into your components folder.",
    'Render <PerpetualCalendar label="Arrival date" onChange={({ value }) => setDate(value)} />. The starting date, min, max and roll speed are in OPTIONS at the top of the file.',
  ],
  usage: `<PerpetualCalendarStage>
  <PerpetualCalendar label="Arrival date" onChange={({ value }) => setArrival(value)} />
</PerpetualCalendarStage>`,
  accessibility:
    "The calendar is a role=\"group\" named by the plaque text. Day, month and year are role=\"spinbutton\" drums with aria-valuenow, aria-valuemin, aria-valuemax and aria-valuetext. Arrow Up and Down step a drum, Page Up and Page Down jump (a week, a quarter, a decade), and Home and End go to the first and last value. Month view is a button with aria-haspopup=\"dialog\" and aria-expanded. It opens a labelled dialog with a role=\"grid\" date table: arrows move by day and week, Page Up and Page Down by month (with Shift, by year), Home and End to the start and end of the week, Enter or Space picks, and Escape closes and returns focus to the button. Days outside the earliest and latest dates are aria-disabled and struck through, so they are not shown by colour alone. Today is marked with aria-current. Numerals on the drums contrast with the faces by at least 4.5:1, and every focusable part has a two-tone focus ring. With prefers-reduced-motion the drums jump straight to the chosen date and the card appears without movement.",
  browserNotes:
    "DOM, CSS and a small requestAnimationFrame loop that runs only while a drum is moving, and pauses off-screen or in a background tab. Wood, leather and paper textures are inline SVG turbulence filters, so there are no image requests. Engraved type uses Palatino Linotype or Palatino with Georgia as the fallback. Date maths is done in UTC, so a time zone never moves a day.",
  tags: ["date-picker", "calendar", "form", "spinbutton", "brass", "walnut", "skeuomorphic", "accessible"],
  tier: "premium",
  price: { amountMinor: 3900, currency: "USD" },
  tone: "dark",
  featured: true,
};
