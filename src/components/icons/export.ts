/**
 * File export for Quire: standalone SVGs, a JSX snippet and a ZIP of the whole set.
 * The ZIP writer is a minimal, dependency-free "stored" (uncompressed) archive,
 * which every unzip tool and OS opens.
 */
import { iconToSvg, ICON_CATEGORY_LABELS, type IconDef } from "./core";
import { animatedDefs, animatedToSvg } from "./animated";
import { licenses } from "@/content/licenses";

export const QUIRE_VERSION = "1.0.0";

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export interface ZipEntry {
  path: string;
  content: string;
}

/** Build a stored ZIP archive. Fixed timestamp (2026-12-01) so the output is reproducible. */
export function createZip(entries: ZipEntry[]): Uint8Array {
  const enc = new TextEncoder();
  const DOS_TIME = 0;
  const DOS_DATE = ((2026 - 1980) << 9) | (12 << 5) | 1;
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;
  for (const e of entries) {
    const name = enc.encode(e.path);
    const data = enc.encode(e.content);
    const crc = crc32(data);
    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8 names
    lv.setUint16(8, 0, true);
    lv.setUint16(10, DOS_TIME, true);
    lv.setUint16(12, DOS_DATE, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, name.length, true);
    local.set(name, 30);
    const central = new Uint8Array(46 + name.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(12, DOS_TIME, true);
    cv.setUint16(14, DOS_DATE, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true);
    cv.setUint32(42, offset, true);
    central.set(name, 46);
    locals.push(local, data);
    centrals.push(central);
    offset += local.length + data.length;
  }
  const centralSize = centrals.reduce((s, c) => s + c.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  const out = new Uint8Array(offset + centralSize + 22);
  let p = 0;
  for (const part of [...locals, ...centrals, end]) {
    out.set(part, p);
    p += part.length;
  }
  return out;
}

export function quireLicenseText(): string {
  const l = licenses["dl-free"];
  return `Quire icons ${QUIRE_VERSION}
Designed and drawn by DesignLike Studio. https://designlike.app/icons

${l.name}
${l.short}

${l.points.map((p) => `- ${p}`).join("\n")}

In plain words: use Quire icons in any website, app, product, print or video you make,
for yourself or a client, free of charge. Do not sell or give away the icon set itself
(or a lightly modified copy of it) as an icon pack, font or library.
`;
}

export function quireReadme(icons: IconDef[]): string {
  return `Quire icons ${QUIRE_VERSION} — ${icons.length} icons, ${animatedDefs.length} animated

outline/   1.5 stroke, round caps and joins, currentColor
solid/     filled silhouettes with knocked-out details, currentColor
animated/  outline icons with an embedded CSS micro-animation; it plays on hover when the
           SVG is inlined in HTML, and respects prefers-reduced-motion

Grid: 24 x 24, 2 px padding. Circles r 9, squares 17 with r 3.
Every icon uses currentColor, so it takes the colour of the text around it.

Categories: ${Object.values(ICON_CATEGORY_LABELS).join(", ")}.
`;
}

/** Every file in the "download all" archive. */
export function quireZipEntries(icons: IconDef[]): ZipEntry[] {
  return [
    { path: "quire-icons/LICENSE.txt", content: quireLicenseText() },
    { path: "quire-icons/README.txt", content: quireReadme(icons) },
    ...icons.map((d) => ({ path: `quire-icons/outline/${d.name}.svg`, content: iconToSvg(d, { variant: "outline" }) })),
    ...icons.map((d) => ({ path: `quire-icons/solid/${d.name}.svg`, content: iconToSvg(d, { variant: "solid" }) })),
    ...animatedDefs.map((a) => ({ path: `quire-icons/animated/${a.name}.svg`, content: animatedToSvg(a) })),
  ];
}
