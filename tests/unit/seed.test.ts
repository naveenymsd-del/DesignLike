import { describe, expect, it } from "vitest";
import { jsonb, quoteIdent, sqlLiteral, sqlTuple } from "../../scripts/sql";

describe("sqlLiteral", () => {
  it("renders null and undefined as NULL", () => {
    expect(sqlLiteral(null)).toBe("NULL");
    expect(sqlLiteral(undefined)).toBe("NULL");
  });

  it("doubles single quotes", () => {
    expect(sqlLiteral("it's")).toBe("'it''s'");
    expect(sqlLiteral("''")).toBe("''''''");
    expect(sqlLiteral("'; drop table users; --")).toBe("'''; drop table users; --'");
  });

  it("keeps backslashes literal (standard_conforming_strings)", () => {
    expect(sqlLiteral("C:\\path\\n")).toBe("'C:\\path\\n'");
    expect(sqlLiteral("\\'")).toBe("'\\'''");
  });

  it("keeps newlines, tabs and unicode as-is", () => {
    expect(sqlLiteral("a\nb\tc")).toBe("'a\nb\tc'");
    expect(sqlLiteral("Café — 日本語 🎨")).toBe("'Café — 日本語 🎨'");
  });

  it("rejects NUL characters", () => {
    expect(() => sqlLiteral("a\u0000b")).toThrow(/NUL/);
    expect(() => sqlLiteral(jsonb({ a: "a\u0000b" }))).toThrow(/NUL/);
  });

  it("renders numbers, bigints and booleans", () => {
    expect(sqlLiteral(0)).toBe("0");
    expect(sqlLiteral(-12)).toBe("-12");
    expect(sqlLiteral(1.5)).toBe("1.5");
    expect(sqlLiteral(BigInt(10))).toBe("10");
    expect(sqlLiteral(true)).toBe("true");
    expect(sqlLiteral(false)).toBe("false");
    expect(() => sqlLiteral(Number.NaN)).toThrow();
    expect(() => sqlLiteral(Number.POSITIVE_INFINITY)).toThrow();
  });

  it("renders dates as timestamptz", () => {
    expect(sqlLiteral(new Date("2026-12-01T00:00:00.000Z"))).toBe("'2026-12-01T00:00:00.000Z'::timestamptz");
    expect(() => sqlLiteral(new Date("nope"))).toThrow();
  });

  it("renders string arrays as text[]", () => {
    expect(sqlLiteral([])).toBe("'{}'::text[]");
    expect(sqlLiteral(["a", "b"])).toBe("ARRAY['a', 'b']::text[]");
    expect(sqlLiteral(["it's", null, "x,y", "{z}"])).toBe("ARRAY['it''s', NULL, 'x,y', '{z}']::text[]");
  });

  it("refuses non-string arrays unless wrapped in jsonb()", () => {
    expect(() => sqlLiteral([1, 2] as unknown as string[])).toThrow(/jsonb/);
    expect(sqlLiteral(jsonb([1, "two", null]))).toBe(`'[1,"two",null]'::jsonb`);
  });

  it("renders objects and jsonb() values as escaped jsonb", () => {
    expect(sqlLiteral({ a: 1 })).toBe(`'{"a":1}'::jsonb`);
    expect(sqlLiteral(jsonb({ quote: "it's", slash: "a\\b", nl: "x\ny" }))).toBe(
      `'{"quote":"it''s","slash":"a\\\\b","nl":"x\\ny"}'::jsonb`,
    );
    expect(sqlLiteral(jsonb({ emoji: "🎨" }))).toBe(`'{"emoji":"🎨"}'::jsonb`);
    expect(sqlLiteral(jsonb([]))).toBe("'[]'::jsonb");
  });

  it("rejects values JSON cannot represent", () => {
    expect(() => sqlLiteral(jsonb(undefined))).toThrow();
  });
});

describe("helpers", () => {
  it("sqlTuple joins literals", () => {
    expect(sqlTuple(["a", 1, null, true])).toBe("('a', 1, NULL, true)");
  });

  it("quoteIdent doubles double quotes", () => {
    expect(quoteIdent('we"ird')).toBe('"we""ird"');
  });
});
