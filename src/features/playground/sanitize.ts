import type { ControlDef, ControlValues } from "@/types/catalog";

/** Coerce untrusted values to the control definitions; unknown keys are dropped. */
export function sanitizeValues(controls: ControlDef[], input: unknown): ControlValues {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out: ControlValues = {};
  for (const c of controls) {
    const v = raw[c.name];
    switch (c.type) {
      case "range": {
        const n = typeof v === "number" ? v : Number(v);
        out[c.name] = Number.isFinite(n) ? Math.min(c.max, Math.max(c.min, n)) : c.default;
        break;
      }
      case "color":
        out[c.name] = typeof v === "string" && /^#[0-9a-fA-F]{3,8}$/.test(v) ? v : c.default;
        break;
      case "select":
        out[c.name] = typeof v === "string" && c.options.some((o) => o.value === v) ? v : c.default;
        break;
      case "text":
        out[c.name] = typeof v === "string" ? v.slice(0, c.maxLength ?? 120) : c.default;
        break;
      case "toggle":
        out[c.name] = typeof v === "boolean" ? v : c.default;
        break;
    }
  }
  return out;
}

