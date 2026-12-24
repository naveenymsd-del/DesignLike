import type { ReactNode } from "react";
import { Notice } from "@/components/ui/notice";
import { Badge } from "@/components/ui/badge";
import type { FormState } from "./actions";

export function FormMessage({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <div aria-live="polite">
      <Notice tone={state.ok ? "success" : "danger"} title={state.message} />
    </div>
  );
}

export function fieldError(state: FormState, name: string): string | undefined {
  return state.fieldErrors?.[name];
}

/** id/name plus aria wiring that matches Field's `${id}-error` / `${id}-hint` ids. */
export function fieldProps(state: FormState, name: string, hasHint = false) {
  const e = fieldError(state, name);
  return {
    id: name,
    name,
    "aria-invalid": e ? true : undefined,
    "aria-describedby": e ? `${name}-error` : hasHint ? `${name}-hint` : undefined,
  } as const;
}

/** Value to show after a failed submit (echoed by the action), else the initial value. */
export function valueOf(state: FormState, name: string, fallback = ""): string {
  return state.values?.[name] ?? fallback;
}

export function StatusBadge({ label, tone }: { label: string; tone: Parameters<typeof Badge>[0]["tone"] }) {
  return <Badge tone={tone}>{label}</Badge>;
}

export function Section({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        {intro && <p className="mt-1 max-w-2xl text-sm text-ink-2">{intro}</p>}
      </div>
      {children}
    </section>
  );
}
