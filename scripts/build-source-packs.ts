/**
 * Builds the private source packs that buyers download from
 * /api/resources/[slug]/download (file source "pack").
 *
 *   npx tsx scripts/build-source-packs.ts
 *
 * Output goes to private/packs/, which is NOT under public/: the files are only
 * served through the entitlement-checked download route. Keep each archive
 * under 4 MB so it fits a single serverless response.
 */
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, deflateRawSync } from "node:zlib";
import { getLibraryEntry } from "@/library";
import { licenses } from "@/content/licenses";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "private", "packs");
const MAX_BYTES = 4 * 1024 * 1024;

interface Entry {
  path: string;
  data: Buffer;
}

/** Minimal ZIP writer (deflate), so the build has no extra dependency. */
function zip(entries: Entry[]): Buffer {
  const DOS_DATE = ((2026 - 1980) << 9) | (12 << 5) | 28;
  const locals: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;
  for (const e of entries) {
    const name = Buffer.from(e.path, "utf8");
    const packed = deflateRawSync(e.data, { level: 9 });
    const useDeflate = packed.length < e.data.length;
    const body = useDeflate ? packed : e.data;
    const crc = crc32(e.data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // UTF-8 names
    local.writeUInt16LE(useDeflate ? 8 : 0, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(DOS_DATE, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(body.length, 18);
    local.writeUInt32LE(e.data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    locals.push(local, name, body);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(useDeflate ? 8 : 0, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(DOS_DATE, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(body.length, 20);
    central.writeUInt32LE(e.data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, name);
    offset += local.length + name.length + body.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cd.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}

function walk(dir: string, skip: (rel: string) => boolean, base = dir): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    const abs = path.join(dir, name);
    const rel = path.relative(base, abs).replaceAll("\\", "/");
    if (skip(rel)) continue;
    if (statSync(abs).isDirectory()) out.push(...walk(abs, skip, base));
    else out.push(rel);
  }
  return out;
}

const text = (s: string) => Buffer.from(s, "utf8");

/* ------------------------------------------------------------ HITEC City */

function hitecCity() {
  const PACK = "hitec-city-source";
  const film = path.join(ROOT, "media-src", "city-film");
  const entries: Entry[] = [];
  const add = (p: string, data: Buffer) => entries.push({ path: `${PACK}/${p}`, data });

  // Live hero, generated exactly as the site's own download does.
  const entry = getLibraryEntry("hitec-city-live-hero");
  if (!entry) throw new Error("hitec-city-live-hero is not in the library");
  const code = entry.generate(Object.fromEntries(entry.controls.map((c) => [c.name, c.default])));
  add("live-hero/hitec-city-live-hero.tsx", text(code.react));
  if (code.css) add("live-hero/styles.css", text(code.css));
  if (code.html) add("live-hero/hitec-city-live-hero.html", text(code.html));
  for (const f of ["hitec-footprints.json", "hitec-streets.json"]) add(`live-hero/media/city/${f}`, readFileSync(path.join(ROOT, "public", "media", "city", f)));

  // Film project: source, scripts, models and font. Not node_modules, renders, raw OSM, or the 40 MB people models.
  const skipFilm = (rel: string) =>
    /^(node_modules|out|data)(\/|$)/.test(rel) ||
    /^public\/people\/.+\.glb$/.test(rel) ||
    rel === "README.md" ||
    rel === "BUILD-PROMPT.md" ||
    rel === "PROGRESS.md";
  for (const rel of walk(film, skipFilm)) add(`film/${rel}`, readFileSync(path.join(film, rel)));

  add("blender/vehicles.py", readFileSync(path.join(ROOT, "media-src", "blender", "vehicles", "vehicles.py")));
  add("blender/rocketbox_convert.py", readFileSync(path.join(ROOT, "media-src", "blender", "characters", "rocketbox_convert.py")));

  add("README.md", readFileSync(path.join(film, "README.md")));
  add("BUILD-PROMPT.md", readFileSync(path.join(film, "BUILD-PROMPT.md")));
  // Production notes, minus the internal owner-decision line.
  const progress = readFileSync(path.join(film, "PROGRESS.md"), "utf8")
    .split("\n")
    .filter((l) => !l.startsWith("Owner decisions"))
    .join("\n");
  add("PROGRESS.md", text(progress));

  const lic = licenses["dl-standard"];
  add(
    "LICENSES.md",
    text(`# Licences and credits

## This product
${lic.name}: ${lic.short}
${lic.points.map((p) => `- ${p}`).join("\n")}

## Map data
Map data © OpenStreetMap contributors, available under the Open Database Licence (ODbL), openstreetmap.org/copyright.
Keep this credit visible wherever the city is shown. Most building heights are estimates from footprint size.

## 3D people
Microsoft Rocketbox avatars and animations, MIT licence, github.com/microsoft/Microsoft-Rocketbox.
The models are not included; the full MIT notice is in film/public/people/LICENSE-ROCKETBOX.txt.

## Vehicles, scenes, shaders, camera, HUD
Original work by DesignLike Studio, covered by the product licence above.

## Font
IBM Plex Mono, SIL Open Font Licence 1.1.

## Libraries
three.js (MIT), React (MIT), React Three Fiber, drei and postprocessing (MIT), Remotion (Remotion licence:
free for individuals and companies of up to 3 people, otherwise a company licence is needed, remotion.dev/license).
`),
  );

  const archive = zip(entries);
  if (archive.length > MAX_BYTES) throw new Error(`${PACK}.zip is ${archive.length} bytes, over the ${MAX_BYTES} byte limit`);
  writeFileSync(path.join(OUT, `${PACK}.zip`), archive);
  writeFileSync(path.join(OUT, "hitec-city-build-prompt.md"), readFileSync(path.join(film, "BUILD-PROMPT.md")));
  console.log(`${PACK}.zip: ${entries.length} files, ${(archive.length / 1024).toFixed(0)} KB`);
}

mkdirSync(OUT, { recursive: true });
hitecCity();
