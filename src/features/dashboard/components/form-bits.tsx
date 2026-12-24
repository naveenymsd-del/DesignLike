"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import type { FormState } from "../actions";

/** Submit button that shows progress while its form's action runs. */
export function SubmitButton({
  children,
  pendingLabel,
  variant = "ink",
  size = "md",
  className,
  name,
  value,
}: {
  children: ReactNode;
  pendingLabel: string;
  variant?: "primary" | "ink" | "outline" | "ghost" | "danger";
  size?: "sm" | "md";
  className?: string;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} size={size} disabled={pending} aria-disabled={pending} className={className} name={name} value={value}>
      {pending ? pendingLabel : children}
    </Button>
  );
}

/** Props that wire an input to its <Field> hint/error text for screen readers. */
export function fieldProps(state: FormState, name: string, hasHint = false) {
  const error = state.fieldErrors?.[name];
  return {
    id: name,
    name,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${name}-error` : hasHint ? `${name}-hint` : undefined,
  } as const;
}

/** Announces the form-level result. Field errors are announced by <Field>. */
export function FormMessage({ state }: { state: FormState }) {
  return (
    <div aria-live="polite">
      {state.message && <Notice tone={state.ok ? "success" : "danger"} title={state.message} />}
    </div>
  );
}
