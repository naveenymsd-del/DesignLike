/**
 * Helpers shared by library entries (server-safe, no React).
 * Entries read control values through these so a missing or mistyped value
 * falls back to the control default instead of leaking `undefined` into code.
 */
import type { ControlDef, ControlValues } from "@/types/catalog";

export function defaultsOf(controls: ControlDef[]): ControlValues {
  return Object.fromEntries(controls.map((c) => [c.name, c.default]));
}

export function num(values: ControlValues, name: string, fallback: number): number {
  const v = values[name];
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

export function str(values: ControlValues, name: string, fallback: string): string {
  const v = values[name];
  return typeof v === "string" ? v : fallback;
}

export function bool(values: ControlValues, name: string, fallback: boolean): boolean {
  const v = values[name];
  return typeof v === "boolean" ? v : fallback;
}

/** Accepts only #rgb / #rrggbb colours, so values are always safe to inline into CSS/JS. */
export function color(values: ControlValues, name: string, fallback: string): string {
  const v = values[name];
  return typeof v === "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v) ? v : fallback;
}

/** A JS string literal that is also safe inside an inline <script>. */
export function lit(value: string): string {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

/** Escapes text for HTML element content and attribute values. */
export function html(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Rounds a number for code output so floats like 0.30000000000000004 never appear. */
export function n(value: number, digits = 3): string {
  return String(Number(value.toFixed(digits)));
}
