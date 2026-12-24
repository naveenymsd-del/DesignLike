import { describe, expect, it } from "vitest";
import { defaultQuery, filterResources, parseQuery, scoreResource, toSearch, PAGE_SIZE } from "@/features/catalog/filters";
import { catalog } from "@/content/catalog";
import { safeRedirectPath } from "@/lib/utils";
import { sanitizeValues } from "@/features/playground/sanitize";
import type { ControlDef } from "@/types/catalog";

describe("catalogue query parsing", () => {
  it("ignores unknown values and clamps the page", () => {
    const q = parseQuery({ type: "website,bogus", tier: "gold", tone: "dark", sort: "weird", page: "-3" });
    expect(q.types).toEqual(["website"]);
    expect(q.tier).toBe("all");
    expect(q.tone).toBe("dark");
    expect(q.sort).toBe("featured");
    expect(q.page).toBe(1);
  });

  it("round-trips through the URL", () => {
    const q = { ...defaultQuery, q: "aurora", types: ["background" as const], tier: "free" as const, page: 2 };
    const search = toSearch(q);
    const parsed = parseQuery(Object.fromEntries(new URLSearchParams(search.slice(1))));
    expect(parsed).toMatchObject({ q: "aurora", types: ["background"], tier: "free", page: 2 });
    expect(toSearch(defaultQuery)).toBe("");
  });
});

describe("catalogue filtering", () => {
  it("has a populated, uniquely-slugged catalogue", () => {
    expect(catalog.length).toBeGreaterThan(40);
    expect(new Set(catalog.map((r) => r.slug)).size).toBe(catalog.length);
  });

  it("filters by tier and type", () => {
    const free = filterResources(catalog, { ...defaultQuery, tier: "free" });
    expect(free.total).toBeGreaterThan(0);
    const all = filterResources(catalog, defaultQuery).total;
    const premium = filterResources(catalog, { ...defaultQuery, tier: "premium" }).total;
    expect(free.total + premium).toBe(all);
    const prompts = filterResources(catalog, { ...defaultQuery, types: ["prompt"] });
    expect(prompts.items.every((r) => r.type === "prompt")).toBe(true);
  });

  it("requires every search term to match and ranks title matches first", () => {
    const target = catalog[0];
    const res = filterResources(catalog, { ...defaultQuery, q: target.title });
    expect(res.items[0].slug).toBe(target.slug);
    expect(filterResources(catalog, { ...defaultQuery, q: "zzzz-no-such-thing" }).total).toBe(0);
    expect(scoreResource(target, "")).toBe(1);
  });

  it("paginates", () => {
    const res = filterResources(catalog, { ...defaultQuery, page: 99 });
    expect(res.page).toBe(res.pages);
    expect(res.items.length).toBeLessThanOrEqual(PAGE_SIZE);
  });

  it("premium resources always have a price and free ones never do", () => {
    for (const r of catalog) {
      if (r.tier === "premium") expect(r.price?.amountMinor ?? 0).toBeGreaterThan(0);
      else expect(r.price).toBeUndefined();
    }
  });
});

describe("security helpers", () => {
  it("only allows same-origin relative redirects", () => {
    expect(safeRedirectPath("/dashboard/purchases")).toBe("/dashboard/purchases");
    expect(safeRedirectPath("https://evil.example")).toBe("/dashboard");
    expect(safeRedirectPath("//evil.example")).toBe("/dashboard");
    expect(safeRedirectPath("/\\evil.example")).toBe("/dashboard");
    expect(safeRedirectPath("/\t/evil.example")).toBe("/dashboard");
    expect(safeRedirectPath("/resources/a\\b")).toBe("/dashboard");
    expect(safeRedirectPath("/resources/aurora?x=1#y")).toBe("/resources/aurora?x=1#y");
    expect(safeRedirectPath(null, "/x")).toBe("/x");
  });

  it("coerces untrusted playground values to their control definitions", () => {
    const controls: ControlDef[] = [
      { name: "n", label: "N", type: "range", min: 0, max: 10, step: 1, default: 5 },
      { name: "c", label: "C", type: "color", default: "#000000" },
      { name: "s", label: "S", type: "select", options: [{ value: "a", label: "A" }], default: "a" },
      { name: "t", label: "T", type: "text", default: "hi", maxLength: 4 },
      { name: "b", label: "B", type: "toggle", default: false },
    ];
    expect(sanitizeValues(controls, { n: 99, c: "red;}", s: "zzz", t: "<script>", b: "yes", extra: 1 })).toEqual({
      n: 10,
      c: "#000000",
      s: "a",
      t: "<scr",
      b: false,
    });
    expect(sanitizeValues(controls, null)).toEqual({ n: 5, c: "#000000", s: "a", t: "hi", b: false });
  });
});
