// Mirrors the photos and fonts the website templates use into public/media/websites,
// for the live preview only (the DesignLike CSP allows images and fonts from 'self').
// Downloads keep pointing at Pexels and Google Fonts.
//
//   node src/library/sets/website-templates/fetch-media.mjs [key ...]
//
// Photos: Pexels (pexels.com/license, free for commercial use). Fonts: Google Fonts (OFL),
// latin subset only. Existing files are kept.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "../../../../public/media/websites");
const fontsOut = join(out, "fonts");
mkdirSync(fontsOut, { recursive: true });
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const only = process.argv.slice(2);

async function get(url, binary) {
  const res = await fetch(url, { headers: { "user-agent": UA } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return binary ? Buffer.from(await res.arrayBuffer()) : res.text();
}

for (const file of readdirSync(join(here, "engines"))) {
  if (file.startsWith("_") || !file.endsWith(".ts")) continue;
  const key = file.replace(/\.ts$/, "");
  if (only.length && !only.includes(key)) continue;
  const engine = readFileSync(join(here, "engines", file), "utf8");
  const ids = [...new Set((/PHOTOS = \[([^\]]*)\]/.exec(engine)?.[1] ?? "").match(/\d+/g) ?? [])];
  for (const id of ids) {
    const target = join(out, `${id}.jpg`);
    if (existsSync(target)) continue;
    writeFileSync(target, await get(`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1400`, true));
    console.log(`photo ${id}`);
  }
  const entry = readFileSync(join(here, "entries", file), "utf8");
  const q = /fonts: "([^"]+)"/.exec(entry)?.[1];
  if (!q) continue;
  const css = await get(`https://fonts.googleapis.com/css2?${q}&display=swap`, false);
  const blocks = css.split(/(?=\/\* [a-z-]+ \*\/)/).filter((b) => b.startsWith("/* latin */"));
  let local = "";
  for (const b of blocks) {
    const url = /url\((https:[^)]+\.woff2)\)/.exec(b)?.[1];
    if (!url) continue;
    const name = url.split("/").slice(-2).join("-");
    const target = join(fontsOut, name);
    if (!existsSync(target)) writeFileSync(target, await get(url, true));
    local += b.replace(url, name).replace("/* latin */\n", "");
  }
  writeFileSync(join(fontsOut, `${key}.css`), `/* Google Fonts (SIL OFL), latin subset, mirrored for the DesignLike preview. */\n${local}`);
  console.log(`fonts ${key}`);
}
