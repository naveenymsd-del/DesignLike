import { describe, expect, it } from "vitest";
import ts from "typescript";
import type { ControlDef, ControlValues, LibraryEntry } from "@/types/catalog";
import { library } from "@/library";
import { previewLoaders } from "@/library/preview-registry";

function defaultsOf(entry: LibraryEntry): ControlValues {
  return Object.fromEntries(entry.controls.map((c) => [c.name, c.default]));
}

/** Returns a different valid value for the control. */
function altered(c: ControlDef): string | number | boolean {
  switch (c.type) {
    case "range": {
      const next = c.default + c.step;
      return next <= c.max ? next : c.default - c.step;
    }
    case "color":
      return c.default.toLowerCase() === "#123456" ? "#654321" : "#123456";
    case "select": {
      const other = c.options.find((o) => o.value !== c.default);
      if (!other) throw new Error(`${c.name}: select needs at least two options`);
      return other.value;
    }
    case "text":
      return `${c.default} changed`.slice(0, c.maxLength ?? 200).trim() === c.default ? "Changed" : `${c.default} changed`.slice(0, c.maxLength ?? 200);
    case "toggle":
      return !c.default;
  }
}

function syntaxErrors(source: string, fileName: string): string[] {
  const out = ts.transpileModule(source, {
    fileName,
    reportDiagnostics: true,
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext },
  });
  return (out.diagnostics ?? []).map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n"));
}

describe("library registry", () => {
  it("has entries", () => {
    expect(library.length).toBeGreaterThan(0);
  });

  it("has unique keys", () => {
    const keys = library.map((e) => e.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("registers a preview loader for every entry and an entry for every loader", () => {
    const entryKeys = library.map((e) => e.key).sort();
    const loaderKeys = Object.keys(previewLoaders).sort();
    expect(loaderKeys).toEqual(entryKeys);
  });
});

describe.each(library.map((e) => [e.key, e] as const))("%s", (_key, entry) => {
  it("has complete metadata", () => {
    expect(entry.summary.length).toBeGreaterThan(10);
    expect(entry.description.split(/\n\s*\n/).length).toBeGreaterThanOrEqual(2);
    expect(entry.controls.length).toBeGreaterThanOrEqual(3);
    expect(entry.controls.length).toBeLessThanOrEqual(8);
    expect(entry.tags.length).toBeGreaterThan(0);
    for (const t of entry.tags) expect(t).toBe(t.toLowerCase());
    expect(entry.install.length).toBeGreaterThan(0);
    expect(entry.usage.length).toBeGreaterThan(0);
    expect(entry.accessibility.length).toBeGreaterThan(0);
    if (entry.tier === "premium") {
      expect(entry.price?.currency).toBe("USD");
      expect(entry.price?.amountMinor).toBeGreaterThanOrEqual(300);
    } else {
      expect(entry.price).toBeUndefined();
    }
  });

  it("has unique control names and valid defaults", () => {
    const names = entry.controls.map((c) => c.name);
    expect(new Set(names).size).toBe(names.length);
    for (const c of entry.controls) {
      switch (c.type) {
        case "range":
          expect(c.min).toBeLessThan(c.max);
          expect(c.step).toBeGreaterThan(0);
          expect(c.default).toBeGreaterThanOrEqual(c.min);
          expect(c.default).toBeLessThanOrEqual(c.max);
          break;
        case "color":
          expect(c.default).toMatch(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
          break;
        case "select":
          expect(c.options.length).toBeGreaterThanOrEqual(2);
          expect(c.options.map((o) => o.value)).toContain(c.default);
          break;
        case "text":
          expect(typeof c.default).toBe("string");
          if (c.maxLength !== undefined) expect(c.default.length).toBeLessThanOrEqual(c.maxLength);
          break;
        case "toggle":
          expect(typeof c.default).toBe("boolean");
          break;
      }
    }
  });

  it("generates syntactically valid TSX from defaults", () => {
    const code = entry.generate(defaultsOf(entry));
    expect(code.react).toContain('"use client"');
    expect(syntaxErrors(code.react, `${entry.key}.tsx`)).toEqual([]);
    expect(entry.generate(defaultsOf(entry))).toEqual(code);
  });

  it.each(entry.controls.map((c) => [c.name, c] as const))("reflects a change to %s in the generated code", (_name, control) => {
    const base = defaultsOf(entry);
    const next = { ...base, [control.name]: altered(control) };
    const a = entry.generate(base);
    const b = entry.generate(next);
    expect(syntaxErrors(b.react, `${entry.key}.tsx`)).toEqual([]);
    expect(b.react).not.toBe(a.react);
    if (a.html !== undefined) expect(b.html).not.toBe(a.html);
  });

  it("escapes hostile text values", () => {
    const hostile = 'He said "hi" </script><b>`${x}`\\';
    const values = defaultsOf(entry);
    for (const c of entry.controls) if (c.type === "text") values[c.name] = hostile;
    const code = entry.generate(values);
    expect(syntaxErrors(code.react, `${entry.key}.tsx`)).toEqual([]);
    if (code.html) expect(code.html).not.toContain("</script><b>");
  });
});
