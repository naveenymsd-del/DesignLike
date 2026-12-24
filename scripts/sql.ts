/**
 * SQL literal helpers for the seed generator.
 *
 * Output assumes `standard_conforming_strings = on` (the PostgreSQL default
 * since 9.1, and what generated seed files set explicitly): inside '...' only
 * the single quote needs escaping and backslashes are literal.
 */

/** Marker that forces a value to be emitted as a jsonb literal. */
export class SqlJson {
  constructor(readonly value: unknown) {}
}

/** Wrap a value (including arrays) so `sqlLiteral` emits it as `'…'::jsonb`. */
export function jsonb(value: unknown): SqlJson {
  return new SqlJson(value);
}

export type SqlValue =
  | string
  | number
  | bigint
  | boolean
  | null
  | undefined
  | Date
  | readonly (string | null)[]
  | SqlJson
  | { readonly [key: string]: unknown };

/** Quote a string as a standard SQL string literal. */
export function quoteString(value: string): string {
  if (value.includes("\u0000")) {
    throw new Error("PostgreSQL text cannot contain NUL (\\u0000) characters");
  }
  return `'${value.replaceAll("'", "''")}'`;
}

/** Quote an identifier ("name"), for completeness. */
export function quoteIdent(name: string): string {
  if (name.includes("\u0000")) throw new Error("Identifiers cannot contain NUL characters");
  return `"${name.replaceAll('"', '""')}"`;
}

function jsonLiteral(value: unknown): string {
  const text = JSON.stringify(value);
  if (text === undefined) throw new Error("Value cannot be serialised as JSON");
  // jsonb rejects the \u0000 escape.
  if (text.includes("\\u0000")) throw new Error("jsonb cannot contain NUL (\\u0000) characters");
  return `${quoteString(text)}::jsonb`;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== "object") return false;
  const proto = Object.getPrototypeOf(value) as unknown;
  return proto === Object.prototype || proto === null;
}

/**
 * Render a JavaScript value as a SQL literal.
 *
 * - null / undefined      -> NULL
 * - string                -> 'text' (quotes doubled)
 * - number / bigint       -> 42 (non-finite numbers throw)
 * - boolean               -> true / false
 * - Date                  -> '2026-01-01T00:00:00.000Z'::timestamptz
 * - string[]              -> ARRAY['a','b']::text[]   (empty: '{}'::text[])
 * - jsonb(x) / plain obj  -> '{"k":"v"}'::jsonb
 */
export function sqlLiteral(value: SqlValue): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "string") return quoteString(value);
  if (typeof value === "bigint") return value.toString();
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error(`Cannot write non-finite number ${value} to SQL`);
    return String(value);
  }
  if (typeof value === "boolean") return value ? "true" : "false";
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) throw new Error("Cannot write an invalid Date to SQL");
    return `${quoteString(value.toISOString())}::timestamptz`;
  }
  if (value instanceof SqlJson) return jsonLiteral(value.value);
  if (Array.isArray(value)) {
    if (value.length === 0) return "'{}'::text[]";
    const items = value.map((item: unknown) => {
      if (item === null) return "NULL";
      if (typeof item !== "string") {
        throw new Error("sqlLiteral arrays must contain strings only; wrap other arrays with jsonb()");
      }
      return quoteString(item);
    });
    return `ARRAY[${items.join(", ")}]::text[]`;
  }
  if (isPlainObject(value)) return jsonLiteral(value);
  throw new Error(`Unsupported SQL value of type ${typeof value}`);
}

/** Render a row of values as `(v1, v2, …)`. */
export function sqlTuple(values: readonly SqlValue[]): string {
  return `(${values.map(sqlLiteral).join(", ")})`;
}
