/**
 * Binary helpers: a GPOS `kern` feature (PairPos format 1) spliced into the sfnt
 * that opentype.js writes (it cannot write GPOS lookups itself), and a small ZIP
 * writer for the download bundles.
 */
import { crc32, deflateRawSync } from "node:zlib";

class Buf {
  bytes: number[] = [];
  u16(v: number) {
    this.bytes.push((v >> 8) & 0xff, v & 0xff);
    return this;
  }
  i16(v: number) {
    return this.u16(v < 0 ? v + 0x10000 : v);
  }
  u32(v: number) {
    this.bytes.push((v >>> 24) & 0xff, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff);
    return this;
  }
  tag(t: string) {
    for (let i = 0; i < 4; i++) this.bytes.push(t.charCodeAt(i));
    return this;
  }
  get length() {
    return this.bytes.length;
  }
  append(b: Buf | number[]) {
    this.bytes.push(...(b instanceof Buf ? b.bytes : b));
    return this;
  }
}

/** pairs: map of left glyph index -> (right glyph index -> x advance adjustment). */
export function makeGpos(pairs: Map<number, Map<number, number>>): Uint8Array {
  const lefts = [...pairs.keys()].sort((a, b) => a - b);

  // PairPos format 1 subtable
  const pairSets = lefts.map((l) => {
    const rights = [...pairs.get(l)!.entries()].sort((a, b) => a[0] - b[0]);
    const b = new Buf().u16(rights.length);
    for (const [r, v] of rights) b.u16(r).i16(v);
    return b;
  });
  const coverage = new Buf().u16(1).u16(lefts.length);
  for (const l of lefts) coverage.u16(l);
  const headLen = 10 + lefts.length * 2;
  const sub = new Buf().u16(1);
  const coverageOffset = headLen + pairSets.reduce((n, p) => n + p.length, 0);
  sub.u16(coverageOffset).u16(0x0004).u16(0).u16(lefts.length);
  let off = headLen;
  for (const p of pairSets) {
    sub.u16(off);
    off += p.length;
  }
  for (const p of pairSets) sub.append(p);
  sub.append(coverage);

  // Lookup + LookupList
  const lookup = new Buf().u16(2).u16(0).u16(1).u16(8).append(sub);
  const lookupList = new Buf().u16(1).u16(4).append(lookup);

  // Feature + FeatureList
  const featureList = new Buf().u16(1).tag("kern").u16(8).u16(0).u16(1).u16(0);

  // ScriptList: DFLT and latn, each with a default LangSys using feature 0.
  const langSys = () => new Buf().u16(0).u16(0xffff).u16(1).u16(0);
  const script = () => new Buf().u16(4).u16(0).append(langSys());
  const scriptList = new Buf().u16(2);
  const s1 = script();
  const s2 = script();
  scriptList.tag("DFLT").u16(2 + 12).tag("latn").u16(2 + 12 + s1.length);
  scriptList.append(s1).append(s2);

  const header = new Buf().u16(1).u16(0);
  const so = 10;
  const fo = so + scriptList.length;
  const lo = fo + featureList.length;
  header.u16(so).u16(fo).u16(lo).append(scriptList).append(featureList).append(lookupList);
  return Uint8Array.from(header.bytes);
}

function checksum(data: Uint8Array): number {
  const padded = new Uint8Array(Math.ceil(data.length / 4) * 4);
  padded.set(data);
  const dv = new DataView(padded.buffer);
  let sum = 0;
  for (let i = 0; i < padded.length; i += 4) sum = (sum + dv.getUint32(i)) >>> 0;
  return sum;
}

/** Rebuilds an sfnt with extra tables added (sorted directory, aligned, fresh checksums). */
export function addTables(font: Uint8Array, extra: Record<string, Uint8Array>): Uint8Array {
  const dv = new DataView(font.buffer, font.byteOffset, font.byteLength);
  const sfntVersion = dv.getUint32(0);
  const numTables = dv.getUint16(4);
  const tables = new Map<string, Uint8Array>();
  for (let i = 0; i < numTables; i++) {
    const rec = 12 + i * 16;
    const tag = String.fromCharCode(font[rec], font[rec + 1], font[rec + 2], font[rec + 3]);
    const offset = dv.getUint32(rec + 8);
    const length = dv.getUint32(rec + 12);
    tables.set(tag, font.slice(offset, offset + length));
  }
  for (const [tag, data] of Object.entries(extra)) tables.set(tag, data);
  const tags = [...tables.keys()].sort();
  const n = tags.length;
  let pow = 1;
  let log = 0;
  while (pow * 2 <= n) {
    pow *= 2;
    log++;
  }
  const headerLen = 12 + n * 16;
  let total = headerLen;
  for (const t of tags) total += Math.ceil(tables.get(t)!.length / 4) * 4;
  const out = new Uint8Array(total);
  const o = new DataView(out.buffer);
  o.setUint32(0, sfntVersion);
  o.setUint16(4, n);
  o.setUint16(6, pow * 16);
  o.setUint16(8, log);
  o.setUint16(10, n * 16 - pow * 16);
  let offset = headerLen;
  let headOffset = -1;
  tags.forEach((t, i) => {
    const data = tables.get(t)!;
    if (t === "head") {
      // checkSumAdjustment is computed over the font with this field zeroed.
      data[8] = data[9] = data[10] = data[11] = 0;
      headOffset = offset;
    }
    const rec = 12 + i * 16;
    for (let k = 0; k < 4; k++) out[rec + k] = t.charCodeAt(k);
    o.setUint32(rec + 4, checksum(data));
    o.setUint32(rec + 8, offset);
    o.setUint32(rec + 12, data.length);
    out.set(data, offset);
    offset += Math.ceil(data.length / 4) * 4;
  });
  const adj = (0xb1b0afba - checksum(out)) >>> 0;
  o.setUint32(headOffset + 8, adj);
  return out;
}

/** Minimal deflate ZIP writer with a fixed timestamp so rebuilds are byte-stable. */
export function makeZip(files: { name: string; data: Uint8Array }[]): Uint8Array {
  const local: number[] = [];
  const central: number[] = [];
  const dosTime = 0;
  const dosDate = ((2026 - 1980) << 9) | (12 << 5) | 1;
  const w16 = (a: number[], v: number) => a.push(v & 0xff, (v >> 8) & 0xff);
  const w32 = (a: number[], v: number) => a.push(v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff);
  for (const f of files) {
    const name = Buffer.from(f.name, "utf8");
    const comp = deflateRawSync(f.data, { level: 9 });
    const crc = crc32(f.data);
    const offset = local.length;
    w32(local, 0x04034b50);
    w16(local, 20);
    w16(local, 0x0800);
    w16(local, 8);
    w16(local, dosTime);
    w16(local, dosDate);
    w32(local, crc);
    w32(local, comp.length);
    w32(local, f.data.length);
    w16(local, name.length);
    w16(local, 0);
    local.push(...name);
    for (const b of comp) local.push(b);

    w32(central, 0x02014b50);
    w16(central, 20);
    w16(central, 20);
    w16(central, 0x0800);
    w16(central, 8);
    w16(central, dosTime);
    w16(central, dosDate);
    w32(central, crc);
    w32(central, comp.length);
    w32(central, f.data.length);
    w16(central, name.length);
    w16(central, 0);
    w16(central, 0);
    w16(central, 0);
    w16(central, 0);
    w32(central, 0);
    w32(central, offset);
    central.push(...name);
  }
  const end: number[] = [];
  w32(end, 0x06054b50);
  w16(end, 0);
  w16(end, 0);
  w16(end, files.length);
  w16(end, files.length);
  w32(end, central.length);
  w32(end, local.length);
  w16(end, 0);
  return Uint8Array.from([...local, ...central, ...end]);
}
