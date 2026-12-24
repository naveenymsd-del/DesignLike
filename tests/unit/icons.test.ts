import { describe, expect, it } from "vitest";
import { quireIcons } from "@/components/icons/registry";
import { ICON_CATEGORIES, iconToSvg, iconToJsx, componentName } from "@/components/icons/core";
import { animatedDefs, animatedToSvg } from "@/components/icons/animated";
import { createZip, crc32, quireZipEntries } from "@/components/icons/export";
import * as components from "@/components/icons";
import { LUCIDE_TO_QUIRE, swapSource } from "../../scripts/swap-icons";

const parse = (svg: string) => new DOMParser().parseFromString(svg, "image/svg+xml");

describe("Quire icons", () => {
  it("has at least 160 icons with unique kebab-case names and known categories", () => {
    expect(quireIcons.length).toBeGreaterThanOrEqual(160);
    const names = quireIcons.map((d) => d.name);
    expect(new Set(names).size).toBe(names.length);
    for (const d of quireIcons) {
      expect(d.name).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(ICON_CATEGORIES).toContain(d.category);
      expect(d.parts.length).toBeGreaterThan(0);
    }
  });

  it("exports one component per icon with a unique name", () => {
    const comps = quireIcons.map((d) => componentName(d.name));
    expect(new Set(comps).size).toBe(comps.length);
    for (const c of comps) expect(typeof (components as Record<string, unknown>)[c]).toBe("function");
  });

  it.each(["outline", "solid"] as const)("renders every %s icon as a valid 24x24 SVG", (variant) => {
    for (const d of quireIcons) {
      const doc = parse(iconToSvg(d, { variant }));
      expect(doc.querySelector("parsererror"), d.name).toBeNull();
      const svg = doc.documentElement;
      expect(svg.getAttribute("viewBox"), d.name).toBe("0 0 24 24");
      expect(svg.getAttribute("fill")).toBe("none");
      for (const p of Array.from(doc.querySelectorAll("path"))) expect(p.getAttribute("d"), d.name).toMatch(/^M/);
    }
  });

  it("never fills anything in the outline style", () => {
    for (const d of quireIcons) {
      const doc = parse(iconToSvg(d, { variant: "outline" }));
      const filled = Array.from(doc.querySelectorAll("*")).filter((el) => el !== doc.documentElement && el.hasAttribute("fill"));
      expect(filled.map((el) => el.tagName), d.name).toEqual([]);
      expect(doc.querySelector("mask"), d.name).toBeNull();
    }
  });

  it("keeps every coordinate on the canvas", () => {
    for (const d of quireIcons) {
      const svg = iconToSvg(d);
      const abs = [...svg.matchAll(/\bd="([^"]+)"/g)].flatMap((m) => [...m[1].matchAll(/[ML](-?[\d.]+)[ ,](-?[\d.]+)/g)]);
      for (const m of abs) {
        const x = Number(m[1]);
        const y = Number(m[2]);
        expect(x >= 0 && x <= 24 && y >= 0 && y <= 24, `${d.name} ${m[0]}`).toBe(true);
      }
    }
  });

  it("produces parseable JSX snippets", () => {
    for (const d of quireIcons.slice(0, 20)) expect(iconToJsx(d)).toContain(`export function ${componentName(d.name)}`);
  });
});

describe("Quire animated icons", () => {
  it("has at least 24, each based on a static icon, with reduced-motion handled", () => {
    expect(animatedDefs.length).toBeGreaterThanOrEqual(24);
    const statics = new Set(quireIcons.map((d) => d.name));
    for (const a of animatedDefs) {
      expect(statics.has(a.name), a.name).toBe(true);
      expect(a.css).toContain(`.dla-${a.name}`);
      const doc = parse(animatedToSvg(a));
      expect(doc.querySelector("parsererror"), a.name).toBeNull();
      expect(doc.documentElement.getAttribute("viewBox")).toBe("0 0 24 24");
    }
    expect(animatedToSvg(animatedDefs[0])).toContain("prefers-reduced-motion");
  });
});

describe("Quire export", () => {
  it("computes the standard CRC-32", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
  });

  it("builds a ZIP with every SVG and the licence", () => {
    const entries = quireZipEntries(quireIcons);
    expect(entries.map((e) => e.path)).toContain("quire-icons/LICENSE.txt");
    expect(entries.length).toBe(2 + quireIcons.length * 2 + animatedDefs.length);
    const zip = createZip(entries);
    const view = new DataView(zip.buffer);
    expect(view.getUint32(0, true)).toBe(0x04034b50);
    expect(view.getUint32(zip.length - 22, true)).toBe(0x06054b50);
    expect(view.getUint16(zip.length - 12, true)).toBe(entries.length);
  });
});

describe("swap-icons codemod", () => {
  it("maps every lucide name to an existing Quire component", () => {
    for (const target of Object.values(LUCIDE_TO_QUIRE)) expect(typeof (components as Record<string, unknown>)[target], target).toBe("function");
  });

  it("rewrites imports, aliases and JSX usages", () => {
    const src = `"use client";\nimport { useState } from "react";\nimport { X, Image as ImageIcon } from "lucide-react";\nconst icons = [X];\ntype T = typeof X;\nexport const A = () => <button><X className="size-4" /><ImageIcon /></button>;\n`;
    const { code, missing } = swapSource(src);
    expect(missing).toEqual([]);
    expect(code).not.toContain("lucide-react");
    expect(code).toContain(`import { IconClose, IconImage } from "@/components/icons";`);
    expect(code).toContain("<IconClose className");
    expect(code).toContain("<IconImage />");
    expect(code).toContain("[IconClose]");
    expect(code).toContain("typeof IconClose");
  });

  it("refuses to touch a file with an unmapped icon", () => {
    const src = `import { Kangaroo } from "lucide-react";\n`;
    expect(swapSource(src)).toEqual({ code: src, swapped: [], missing: ["Kangaroo"] });
  });
});
