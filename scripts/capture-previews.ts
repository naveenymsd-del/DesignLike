/**
 * Captures marketplace previews for the products written by
 * `npm run products:build`.
 *
 *   npm run products:previews
 *   npm run products:previews -- --only glass-orb,tactile-buttons-bundle
 *   npm run products:previews -- --no-video     (stills only)
 *   npm run products:previews -- --force        (ignore the capture cache)
 *
 * Each piece's generated HTML file is loaded directly over file://, so the dev
 * server is not needed. Captures run one at a time. Per product it writes:
 *   previews/cover.png (1600×1200), gallery-1..3.png, demo.webm,
 *   codecanyon-preview-590x300.png, codecanyon-thumb-80.png,
 *   and, when ffmpeg is on PATH, demo.mp4 and demo.gif (≤ 8 MB).
 * Bundle covers are contact sheets composed from their members' captures.
 * Per-piece captures are cached in products/_capture/<key>/.
 */
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium, type Browser, type BrowserContext, type Page } from "@playwright/test";
import type { ManifestProduct } from "./package-products";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "products");
const CACHE = path.join(OUT, "_capture");

const args = process.argv.slice(2);
const flag = (n: string) => args.includes(n);
const onlyArg = args.find((a) => a.startsWith("--only"));
const only = onlyArg ? (onlyArg.includes("=") ? onlyArg.split("=")[1] : args[args.indexOf(onlyArg) + 1] ?? "").split(",").filter(Boolean) : [];
const NO_VIDEO = flag("--no-video");
const FORCE = flag("--force");

const COVER = { width: 1600, height: 1200 };
const VIDEO = { width: 1280, height: 960 };
const MOBILE = { width: 430, height: 932 };

/**
 * Framing per library group. Every output is 1600×1200 (viewport × scale), but
 * small pieces (a button, a cursor) are captured in a smaller viewport at a
 * higher device scale so they fill the frame instead of floating in it.
 */
const FRAME: Record<string, { width: number; height: number; scale: number }> = {
  button: { width: 640, height: 480, scale: 2.5 },
  cursor: { width: 800, height: 600, scale: 2 },
  hover: { width: 800, height: 600, scale: 2 },
  card: { width: 800, height: 600, scale: 2 },
  interactive: { width: 800, height: 600, scale: 2 },
  effect: { width: 800, height: 600, scale: 2 },
  transition: { width: 800, height: 600, scale: 2 },
  typography: { width: 1000, height: 750, scale: 1.6 },
  "three-d": { width: 1000, height: 750, scale: 1.6 },
};
const frameFor = (group: string) => FRAME[group] ?? { ...COVER, scale: 1 };
/** Extra wait before stills so intro animations (split-flap, typing) have finished. */
const INTRO_MS: Record<string, number> = { hero: 4500, section: 3000, dashboard: 3000 };
const SETTLE_MS = 2200;
const GIF_MAX = 8 * 1024 * 1024;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const failures: string[] = [];

function hasFfmpeg(): boolean {
  const r = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" });
  return r.status === 0;
}

async function retry<T>(what: string, fn: () => Promise<T>, tries = 3): Promise<T | null> {
  for (let i = 1; i <= tries; i++) {
    try {
      return await fn();
    } catch (err) {
      const msg = err instanceof Error ? err.message.split("\n")[0] : String(err);
      console.warn(`    ! ${what} attempt ${i}/${tries}: ${msg}`);
      if (i === tries) failures.push(`${what}: ${msg}`);
      await sleep(1000 * i);
    }
  }
  return null;
}

async function open(ctx: BrowserContext, file: string): Promise<Page> {
  const page = await ctx.newPage();
  page.on("dialog", (d) => void d.dismiss().catch(() => {}));
  await page.goto(pathToFileURL(file).href, { waitUntil: "load", timeout: 90_000 });
  // CDN-loaded modules (three.js) need the network to settle; don't fail if it never does.
  await page.waitForLoadState("networkidle", { timeout: 20_000 }).catch(() => {});
  await page.evaluate(FILL_JS).catch(() => {});
  await sleep(SETTLE_MS);
  return page;
}

/**
 * Sections are often shorter than the 4:3 capture viewport. Stretch a lone
 * content element to the viewport height (as a section would on a tall
 * screen) so the scene's own background fills the frame. Plain string so the
 * TS transpiler doesn't inject helpers into the page.
 */
const FILL_JS = `(() => {
  const vh = innerHeight;
  const kids = [...document.body.children].filter((e) => !["SCRIPT", "STYLE", "LINK", "TEMPLATE", "NOSCRIPT"].includes(e.tagName));
  const bottom = Math.max(0, ...kids.map((e) => e.getBoundingClientRect().bottom + scrollY));
  if (bottom >= vh - 2 || kids.length !== 1) return bottom;
  const el = kids[0];
  el.style.setProperty("--dl-fill", vh + "px");
  el.style.setProperty("min-height", vh + "px", "important");
  el.style.setProperty("box-sizing", "border-box");
  return el.getBoundingClientRect().bottom + scrollY;
})()`;

const CONTENT_BOTTOM_JS = `(() => {
  const kids = [...document.body.children].filter((e) => !["SCRIPT", "STYLE", "LINK", "TEMPLATE", "NOSCRIPT"].includes(e.tagName));
  const r = kids.map((e) => e.getBoundingClientRect()).filter((b) => b.width > 0 && b.height > 0);
  if (!r.length) return innerHeight;
  return Math.max(...r.map((b) => b.bottom + scrollY));
})()`;

/**
 * Screenshot that never leaves an empty band: if the content is still shorter
 * than the viewport, capture just the content and compose it onto a canvas
 * filled with a blurred, scaled copy of itself.
 */
async function shoot(page: Page, browser: Browser, out: string) {
  const vp = page.viewportSize() ?? COVER;
  const bottom = Number(await page.evaluate(CONTENT_BOTTOM_JS).catch(() => vp.height));
  if (!(bottom > 40 && bottom < vp.height - 4)) {
    await page.screenshot({ path: out });
    return;
  }
  const part = out.replace(/\.png$/, ".part.png");
  await page.screenshot({ path: part, clip: { x: 0, y: 0, width: vp.width, height: Math.round(bottom) } });
  const dpr = Number(await page.evaluate("devicePixelRatio").catch(() => 1)) || 1;
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dpr });
  try {
    const p2 = await ctx.newPage();
    const src = `data:image/png;base64,${readFileSync(part).toString("base64")}`;
    await p2.setContent(`<!doctype html><html><body style="margin:0;width:${vp.width}px;height:${vp.height}px;overflow:hidden;position:relative;background:#000">
      <img src="${src}" style="position:absolute;inset:-60px;width:calc(100% + 120px);height:calc(100% + 120px);object-fit:cover;filter:blur(42px) saturate(1.1) brightness(.82)">
      <img src="${src}" style="position:absolute;left:0;top:50%;width:100%;transform:translateY(-50%);box-shadow:0 30px 80px -30px rgba(0,0,0,.6)">
      </body></html>`);
    await p2.evaluate("Promise.all([...document.images].map((i) => i.decode().catch(() => {})))");
    await p2.screenshot({ path: out });
  } finally {
    await ctx.close();
    rmSync(part, { force: true });
  }
}

/** Height (px) of a uniform near-white band at the top or bottom of a PNG; 0 if none. */
async function whiteBand(browser: Browser, png: string): Promise<number> {
  const ctx = await browser.newContext();
  try {
    const p = await ctx.newPage();
    await p.setContent(`<img id="i" src="data:image/png;base64,${readFileSync(png).toString("base64")}">`);
    return Number(
      await p.evaluate(`(async () => {
        const img = document.getElementById("i"); await img.decode();
        const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
        const g = c.getContext("2d"); g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data;
        const white = (y) => { for (let x = 0; x < c.width; x += 7) { const i = (y * c.width + x) * 4; if (d[i] < 246 || d[i + 1] < 246 || d[i + 2] < 246) return false; } return true; };
        let b = 0; for (let y = c.height - 1; y >= 0 && white(y); y--) b++;
        let t = 0; for (let y = 0; y < c.height && white(y); y++) t++;
        return Math.max(b, t);
      })()`),
    );
  } finally {
    await ctx.close();
  }
}

/**
 * Smooth pointer path: glide in, orbit the centre, settle on it. Time-bounded,
 * so a slow page can't stretch the recording; optional press at 70%.
 */
async function glide(page: Page, w: number, h: number, ms: number, opts: { press?: boolean } = {}) {
  const cx = w / 2;
  const cy = h / 2;
  const t0 = Date.now();
  let pressed = !opts.press;
  for (;;) {
    const t = Math.min(1, (Date.now() - t0) / ms);
    const a = t * Math.PI * 2.2;
    const r = 0.32 * (1 - t) + 0.04;
    await page.mouse.move(cx + Math.cos(a + Math.PI) * w * r, cy + Math.sin(a * 1.3) * h * r * 0.7);
    if (!pressed && t >= 0.7) {
      pressed = true;
      await page.mouse.move(cx, cy, { steps: 4 });
      await page.mouse.down();
      await sleep(260);
      await page.mouse.up();
      await sleep(400);
    }
    if (t >= 1) break;
    await sleep(30);
  }
  await page.mouse.move(cx, cy, { steps: 6 });
}

/** A visible arrow cursor for videos (headless recordings don't draw the real one). */
const FAKE_CURSOR = `
addEventListener("DOMContentLoaded", () => {
  const c = document.createElement("div");
  c.setAttribute("aria-hidden", "true");
  c.style.cssText = "position:fixed;left:0;top:0;width:22px;height:22px;pointer-events:none;z-index:2147483647;transform:translate(-100px,-100px);transition:transform 30ms linear;filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))";
  c.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 2l7.5 19 2.6-7.6L21 11z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  document.documentElement.appendChild(c);
  addEventListener("pointermove", (e) => { c.style.transform = "translate(" + (e.clientX - 3) + "px," + (e.clientY - 2) + "px)"; }, { passive: true, capture: true });
});`;

/* ------------------------------------------------------------------ per-piece capture */

interface Member {
  key: string;
  name: string;
  file: string;
  group: string;
}

async function captureStills(browser: Browser, m: Member): Promise<boolean> {
  const dir = path.join(CACHE, m.key);
  const want = ["cover.png", "g1.png", "g2.png", "g3.png"].map((f) => path.join(dir, f));
  // The cache is valid only for the framing it was captured with.
  const stamp = path.join(dir, "frame.json");
  const frameId = JSON.stringify({ v: 2, ...frameFor(m.group), intro: INTRO_MS[m.group] ?? 0 });
  if (!FORCE && want.every(existsSync) && existsSync(stamp) && readFileSync(stamp, "utf8") === frameId) return true;
  mkdirSync(dir, { recursive: true });
  const ok = await retry(`stills ${m.key}`, async () => {
    const fr = frameFor(m.group);
    const ctx = await browser.newContext({ viewport: { width: fr.width, height: fr.height }, deviceScaleFactor: fr.scale });
    try {
      const page = await open(ctx, m.file);
      await sleep(INTRO_MS[m.group] ?? 0);
      // Cover: pointer resting at the centre, so hover states show.
      await glide(page, fr.width, fr.height, 1200);
      await sleep(700);
      await shoot(page, browser, want[0]);
      // Gallery 1: pointer off to the side after a move.
      await page.mouse.move(fr.width * 0.36, fr.height * 0.42, { steps: 20 });
      await sleep(900);
      await shoot(page, browser, want[1]);
      // Gallery 2: mid-press at the centre.
      await page.mouse.move(fr.width / 2, fr.height / 2, { steps: 12 });
      await page.mouse.down();
      await sleep(320);
      await shoot(page, browser, want[2]);
      await page.mouse.up();
      await page.close();
    } finally {
      await ctx.close();
    }
    // Gallery 3: phone-sized viewport.
    const mctx = await browser.newContext({ viewport: MOBILE, deviceScaleFactor: 2, hasTouch: false });
    try {
      const page = await open(mctx, m.file);
      await page.mouse.move(MOBILE.width / 2, MOBILE.height / 2, { steps: 8 });
      // Let intro/reveal animations finish before the still.
      await sleep(2800);
      await shoot(page, browser, want[3]);
    } finally {
      await mctx.close();
    }
    writeFileSync(stamp, frameId);
    for (const f of want) {
      const band = await whiteBand(browser, f);
      if (band > 60) failures.push(`white band ${band}px in _capture/${m.key}/${path.basename(f)}`);
    }
    return true;
  });
  return ok === true;
}

async function recordVideo(browser: Browser, files: { file: string; group: string }[], out: string, perMs: number): Promise<boolean> {
  if (!FORCE && existsSync(out)) return true;
  const tmp = path.join(CACHE, "_video_tmp");
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  const ok = await retry(`video ${path.relative(OUT, out)}`, async () => {
    const fr = frameFor(files[0]?.group ?? "");
    const vw = Math.round((fr.width * VIDEO.width) / COVER.width / (fr.scale / (COVER.width / VIDEO.width) / (COVER.width / VIDEO.width)) );
    void vw;
    const view = fr.scale === 1 ? VIDEO : { width: fr.width, height: fr.height };
    const ctx = await browser.newContext({ viewport: view, deviceScaleFactor: fr.scale === 1 ? 1 : (VIDEO.width / fr.width), recordVideo: { dir: tmp, size: VIDEO } });
    const cursorPiece = files.every((f) => f.group === "cursor");
    if (!cursorPiece) await ctx.addInitScript(FAKE_CURSOR);
    const page = await ctx.newPage();
    page.on("dialog", (d) => void d.dismiss().catch(() => {}));
    try {
      for (const f of files) {
        await page.goto(pathToFileURL(f.file).href, { waitUntil: "load", timeout: 90_000 });
        await page.evaluate(FILL_JS).catch(() => {});
        await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
        await sleep(900);
        await glide(page, view.width, view.height, perMs, { press: true });
        await sleep(400);
      }
    } finally {
      await page.close();
      await ctx.close();
    }
    const vid = readdirSync(tmp).find((f) => f.endsWith(".webm"));
    if (!vid) throw new Error("no video written");
    mkdirSync(path.dirname(out), { recursive: true });
    renameSync(path.join(tmp, vid), out);
    return true;
  });
  rmSync(tmp, { recursive: true, force: true });
  return ok === true;
}

/* ------------------------------------------------------------------ composition */

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function contactSheetHtml(title: string, sub: string, tiles: { img: string; name: string }[]): string {
  const n = tiles.length;
  const cols = n <= 4 ? 2 : n <= 9 ? 3 : 4;
  const shown = tiles.slice(0, cols === 4 ? 12 : cols * cols);
  const rows = Math.ceil(shown.length / cols);
  // Tiles keep the captures' 4:3 ratio, so nothing is cropped; the grid is centred.
  const gap = 18;
  const availW = COVER.width - 128;
  const availH = COVER.height - 56 - 52 - 28 - 70;
  const tileH = Math.floor(Math.min((availH - gap * (rows - 1)) / rows, (((availW - gap * (cols - 1)) / cols) * 3) / 4));
  const tileW = Math.floor((tileH * 4) / 3);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;width:1600px;height:1200px;overflow:hidden}
  body{background:#ece7dd;color:#16140f;font-family:"Segoe UI",system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;padding:56px 64px 52px;box-sizing:border-box;gap:28px}
  header{display:flex;align-items:baseline;justify-content:space-between;height:70px}
  h1{margin:0;font-size:58px;letter-spacing:-0.025em;font-weight:700}
  p{margin:0;font-size:22px;color:#5d574c}
  .grid{flex:1;display:grid;grid-template-columns:repeat(${cols},${tileW}px);grid-auto-rows:${tileH}px;gap:${gap}px;justify-content:center;align-content:center;min-height:0}
  figure{margin:0;position:relative;border-radius:16px;overflow:hidden;box-shadow:0 1px 0 rgba(0,0,0,.06),0 10px 24px -12px rgba(30,20,0,.35);background:#ddd}
  img{width:100%;height:100%;object-fit:cover;display:block}
  figcaption{position:absolute;left:12px;bottom:12px;background:rgba(15,13,10,.78);color:#fff;font-size:15px;padding:6px 11px;border-radius:999px;backdrop-filter:blur(6px)}
  </style></head><body>
  <header><h1>${esc(title)}</h1><p>${esc(sub)}</p></header>
  <div class="grid">${shown.map((t) => `<figure><img src="${pathToFileURL(t.img).href}"><figcaption>${esc(t.name)}</figcaption></figure>`).join("")}</div>
  </body></html>`;
}

async function renderHtml(browser: Browser, html: string, out: string, size: { width: number; height: number }) {
  const tmp = path.join(CACHE, `_compose_${process.pid}.html`);
  writeFileSync(tmp, html);
  const ctx = await browser.newContext({ viewport: size });
  try {
    const page = await ctx.newPage();
    await page.goto(pathToFileURL(tmp).href, { waitUntil: "load" });
    await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
    await page.screenshot({ path: out });
  } finally {
    await ctx.close();
    rmSync(tmp, { force: true });
  }
}

function fitHtml(img: string, size: { width: number; height: number }): string {
  return `<!doctype html><html><head><style>html,body{margin:0;width:${size.width}px;height:${size.height}px;overflow:hidden}img{width:100%;height:100%;object-fit:cover;display:block}</style></head><body><img src="${pathToFileURL(img).href}"></body></html>`;
}

/* ------------------------------------------------------------------ ffmpeg */

function ffmpeg(argv: string[]): boolean {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...argv], { encoding: "utf8" });
  if (r.status !== 0) console.warn(`    ! ffmpeg: ${(r.stderr || "").split("\n")[0]}`);
  return r.status === 0;
}

function convert(webm: string, dir: string): { mp4: boolean; gif: boolean } {
  const mp4 = path.join(dir, "demo.mp4");
  const gif = path.join(dir, "demo.gif");
  // Trim the blank first frames from page load.
  const okMp4 = ffmpeg(["-ss", "0.8", "-i", webm, "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", mp4]);
  let okGif = false;
  for (const [w, fps] of [
    [640, 12],
    [520, 10],
    [420, 8],
  ] as const) {
    okGif = ffmpeg([
      "-ss", "0.8", "-i", webm,
      "-vf", `fps=${fps},scale=${w}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4`,
      "-loop", "0", gif,
    ]);
    if (okGif && statSync(gif).size <= GIF_MAX) break;
  }
  if (okGif && statSync(gif).size > GIF_MAX) {
    rmSync(gif);
    okGif = false;
    failures.push(`${path.relative(OUT, gif)}: still over 8 MB at smallest size, removed`);
  }
  return { mp4: okMp4, gif: okGif };
}

/* ------------------------------------------------------------------ main */

/**
 * Prefer installed Edge/Chrome with the real GPU (WebGL pieces run ~10× faster
 * than on SwiftShader). Fall back to Playwright's bundled Chromium.
 */
async function launch(): Promise<Browser> {
  const gpu = ["--ignore-gpu-blocklist", "--enable-gpu", "--autoplay-policy=no-user-gesture-required"];
  for (const channel of ["msedge", "chrome"]) {
    try {
      const b = await chromium.launch({ channel, args: gpu });
      console.log(`Browser: ${channel} (GPU)`);
      return b;
    } catch {
      /* try the next one */
    }
  }
  console.log("Browser: bundled Chromium (SwiftShader, slower)");
  return chromium.launch({ args: ["--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--use-angle=swiftshader"] });
}

async function main() {
  const manifestFile = path.join(OUT, "manifest.json");
  if (!existsSync(manifestFile)) throw new Error("products/manifest.json not found. Run `npm run products:build` first.");
  let products = JSON.parse(readFileSync(manifestFile, "utf8")) as ManifestProduct[];
  if (only.length) products = products.filter((p) => only.includes(p.slug));
  const ff = hasFfmpeg();
  console.log(`${products.length} products. ffmpeg: ${ff ? "found" : "NOT found (only demo.webm will be written)"}`);

  mkdirSync(CACHE, { recursive: true });
  const browser = await launch();
  let conv = { mp4: 0, gif: 0 };
  try {
    // Singles first so bundle contact sheets can reuse the piece captures.
    // With --only, follow the given order (priority); otherwise singles first so
    // bundle contact sheets can reuse the piece captures.
    const ordered = only.length
      ? only.map((s) => products.find((p) => p.slug === s)).filter((p): p is ManifestProduct => !!p)
      : [...products.filter((p) => p.kind === "single"), ...products.filter((p) => p.kind === "bundle")];
    let i = 0;
    for (const p of ordered) {
      i++;
      const dir = path.join(OUT, p.dir);
      const prev = path.join(dir, "previews");
      mkdirSync(prev, { recursive: true });
      console.log(`[${i}/${ordered.length}] ${p.slug}`);
      const members: Member[] = p.members.map((m) => ({ key: m.key, name: m.name, group: m.group, file: path.join(dir, m.html) }));

      const okMembers: Member[] = [];
      for (const m of members) if (await captureStills(browser, m)) okMembers.push(m);
      if (!okMembers.length) {
        failures.push(`${p.slug}: no member could be captured`);
        continue;
      }
      const shot = (m: Member, f: string) => path.join(CACHE, m.key, f);

      if (p.kind === "single") {
        const m = okMembers[0];
        copyFileSync(shot(m, "cover.png"), path.join(prev, "cover.png"));
        copyFileSync(shot(m, "g1.png"), path.join(prev, "gallery-1.png"));
        copyFileSync(shot(m, "g2.png"), path.join(prev, "gallery-2.png"));
        copyFileSync(shot(m, "g3.png"), path.join(prev, "gallery-3.png"));
      } else {
        await retry(`contact sheet ${p.slug}`, () =>
          renderHtml(
            browser,
            contactSheetHtml(p.title, `${p.members.length} pieces · React + HTML/CSS/JS`, okMembers.map((m) => ({ img: shot(m, "cover.png"), name: m.name }))),
            path.join(prev, "cover.png"),
            COVER,
          ),
        );
        okMembers.slice(0, 3).forEach((m, k) => copyFileSync(shot(m, "cover.png"), path.join(prev, `gallery-${k + 1}.png`)));
      }
      const cover = path.join(prev, "cover.png");
      if (existsSync(cover)) {
        await retry(`codecanyon images ${p.slug}`, async () => {
          await renderHtml(browser, fitHtml(cover, { width: 590, height: 300 }), path.join(prev, "codecanyon-preview-590x300.png"), { width: 590, height: 300 });
          await renderHtml(browser, fitHtml(cover, { width: 80, height: 80 }), path.join(prev, "codecanyon-thumb-80.png"), { width: 80, height: 80 });
        });
      }

      if (!NO_VIDEO) {
        const webm = path.join(prev, "demo.webm");
        const vidMembers = p.kind === "single" ? okMembers : okMembers.slice(0, 4);
        const per = p.kind === "single" ? 4800 : 2600;
        const recorded = await recordVideo(browser, vidMembers, webm, per);
        if (recorded && ff && (FORCE || !existsSync(path.join(prev, "demo.mp4")))) {
          const r = convert(webm, prev);
          conv = { mp4: conv.mp4 + (r.mp4 ? 1 : 0), gif: conv.gif + (r.gif ? 1 : 0) };
        }
      }
    }
  } finally {
    await browser.close();
  }
  console.log(`\nDone. ffmpeg conversions this run: ${conv.mp4} mp4, ${conv.gif} gif${ff ? "" : " (ffmpeg not on PATH)"}.`);
  if (failures.length) {
    console.log(`\nProblems (${failures.length}):`);
    for (const f of failures) console.log(`  - ${f}`);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
