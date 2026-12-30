/**
 * Captures a still of every live library card, so the grid shows a real frame of each piece
 * at once instead of its poster while the live preview loads.
 *
 *   node scripts/capture-card-stills.mjs                       (every card on /explore)
 *   node scripts/capture-card-stills.mjs --only a-key,b-key    (just these library keys)
 *   node scripts/capture-card-stills.mjs --missing             (skip keys that already have a still)
 *   node scripts/capture-card-stills.mjs --last x-key,y-key    (capture these after all the others)
 *   node scripts/capture-card-stills.mjs --base http://localhost:3001
 *
 * Needs `next dev` (or `next start`) running; it does not start one. It walks every page of
 * /explore in Microsoft Edge at 1440×900 and device scale 2, scrolls each live card into view,
 * waits for the preview to mount and settle, screenshots the card's media, and writes
 * public/media/library-stills/<libraryKey>.webp (720×450, quality stepped down until < 60 KB).
 * Then it rewrites the key list in src/library/card-stills.ts from the files on disk.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "media", "library-stills");
const MANIFEST = path.join(ROOT, "src", "library", "card-stills.ts");

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.findIndex((a) => a === name || a.startsWith(`${name}=`));
  if (i < 0) return undefined;
  return args[i].includes("=") ? args[i].slice(name.length + 1) : args[i + 1];
};
const list = (name) => (opt(name) ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const BASE = opt("--base") ?? "http://localhost:3000";
const ONLY = new Set(list("--only"));
const LAST = list("--last");
const MISSING = args.includes("--missing");

const SIZE = { width: 720, height: 450 };
const MAX_BYTES = 60 * 1024;
/** Time after the preview reports it is mounted, so intro animations land on a composed frame. */
const SETTLE_MS = Number(opt("--settle") ?? 4500);
const READY_TIMEOUT = 60_000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Card chrome that is not part of the piece: save button, hover sheen and zoom. */
const CLEAN_CSS = `
  article .z-30 { visibility: hidden !important; }
  .tile-frame { border-radius: 0 !important; }
  .tile-frame::after { display: none !important; }
  .tile-media { transform: none !important; transition: none !important; }
  .still-frame { display: none !important; }
`;

async function encode(png) {
  for (const quality of [74, 66, 58, 50, 42, 34]) {
    const buf = await sharp(png).resize(SIZE.width, SIZE.height, { fit: "cover" }).webp({ quality, effort: 6, smartSubsample: true }).toBuffer();
    if (buf.length <= MAX_BYTES || quality === 34) return { buf, quality };
  }
  throw new Error("unreachable");
}

function writeManifest() {
  const keys = readdirSync(OUT)
    .filter((f) => f.endsWith(".webp"))
    .map((f) => f.slice(0, -5))
    .sort();
  const src = readFileSync(MANIFEST, "utf8");
  const nl = src.includes("\r\n") ? "\r\n" : "\n";
  const body = keys.length ? `[${nl}${keys.map((k) => `  ${JSON.stringify(k)},`).join(nl)}${nl}]` : "[]";
  const next = src.replace(/\/\/ <generated>[\s\S]*?\/\/ <\/generated>/, `// <generated>${nl}const keys: readonly string[] = ${body};${nl}// </generated>`);
  writeFileSync(MANIFEST, next);
  return keys.length;
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: "msedge" });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "no-preference" });
  const page = await ctx.newPage();
  page.on("dialog", (d) => void d.dismiss().catch(() => {}));

  /** key -> explore page it appears on, in grid order. */
  const found = new Map();
  for (let n = 1; ; n++) {
    await page.goto(`${BASE}/explore?page=${n}`, { waitUntil: "domcontentloaded", timeout: 180_000 });
    await page.waitForSelector("[data-preview]", { timeout: 60_000 }).catch(() => {});
    const keys = await page.$$eval("[data-preview]", (els) => els.map((e) => e.getAttribute("data-preview") ?? ""));
    for (const k of keys) if (k && !found.has(k)) found.set(k, n);
    const hasNext = await page.$('a[rel="next"]');
    if (!hasNext) break;
  }

  let todo = [...found.keys()].filter((k) => (!ONLY.size || ONLY.has(k)) && !(MISSING && existsSync(path.join(OUT, `${k}.webp`))));
  todo = [...todo.filter((k) => !LAST.includes(k)), ...todo.filter((k) => LAST.includes(k))];
  console.log(`${found.size} live cards on /explore; capturing ${todo.length}.`);

  const failures = [];
  let current = 0;
  for (const [i, key] of todo.entries()) {
    const n = found.get(key);
    if (n !== current) {
      await page.goto(`${BASE}/explore?page=${n}`, { waitUntil: "domcontentloaded", timeout: 180_000 });
      await page.addStyleTag({ content: CLEAN_CSS });
      await page.mouse.move(0, 0);
      current = n;
    }
    const card = page.locator(`[data-preview="${key}"]`).first();
    try {
      await card.scrollIntoViewIfNeeded();
      await card.evaluate((el) => el.scrollIntoView({ block: "center" }));
      await page.waitForSelector(`[data-preview="${key}"] .live-layer[data-ready="true"]`, { timeout: READY_TIMEOUT });
      await sleep(SETTLE_MS);
      const png = await card.screenshot({ animations: "allow", timeout: 30_000 });
      const { buf, quality } = await encode(png);
      writeFileSync(path.join(OUT, `${key}.webp`), buf);
      console.log(`[${i + 1}/${todo.length}] ${key}  ${(buf.length / 1024).toFixed(1)} KB  q${quality}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message.split("\n")[0] : String(err);
      failures.push(`${key}: ${msg}`);
      console.warn(`[${i + 1}/${todo.length}] ${key}  FAILED ${msg}`);
    }
  }

  await browser.close();
  const count = writeManifest();
  const total = readdirSync(OUT).reduce((s, f) => s + statSync(path.join(OUT, f)).size, 0);
  console.log(`\n${count} stills, ${(total / 1024).toFixed(0)} KB in all.`);
  if (failures.length) {
    console.warn(`\n${failures.length} failed:\n  ${failures.join("\n  ")}`);
    process.exitCode = 1;
  }
}

await main();
