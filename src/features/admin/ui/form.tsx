"use client";

import {
  createContext,
  startTransition,
  useActionState,
  useContext,
  useEffect,
  useId,
  useRef,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { initialActionState, type ActionState, type AdminAction } from "../types";

type Variant = "primary" | "ink" | "outline" | "ghost" | "danger";

const FormCtx = createContext<{ errors: Record<string, string>; pending: boolean }>({ errors: {}, pending: false });

/** Announces the result of the last submission. */
export function ActionMessage({ state, className }: { state: ActionState; className?: string }) {
  return (
    <div aria-live="polite" className={cn("text-sm", className)}>
      {state.message && (
        <p
          role={state.ok ? "status" : "alert"}
          className={cn(
            "rounded-control border px-3 py-2",
            state.ok ? "border-success/20 bg-success-wash text-ink" : "border-danger/25 bg-danger-wash text-ink",
          )}
        >
          <span className="font-semibold">{state.ok ? "Done. " : "Not saved. "}</span>
          {state.message}
        </p>
      )}
    </div>
  );
}

function HiddenInputs({ hidden }: { hidden?: Record<string, string> }) {
  if (!hidden) return null;
  return (
    <>
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
    </>
  );
}

/**
 * Admin form bound to a server action through useActionState. Submits without
 * React's automatic form reset, so values survive validation errors.
 */
export function AdminForm({
  action,
  children,
  submitLabel = "Save changes",
  pendingLabel = "Saving…",
  submitVariant = "ink",
  hidden,
  className,
  resetOnSuccess = false,
  inline = false,
  extraActions,
}: {
  action: AdminAction;
  children?: ReactNode;
  submitLabel?: string;
  pendingLabel?: string;
  submitVariant?: Variant;
  hidden?: Record<string, string>;
  className?: string;
  resetOnSuccess?: boolean;
  inline?: boolean;
  extraActions?: ReactNode;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, initialActionState);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
    const fd = new FormData(e.currentTarget, submitter);
    startTransition(() => formAction(fd));
  }

  return (
    <form ref={ref} action={formAction} onSubmit={onSubmit} className={cn(inline ? "flex flex-wrap items-end gap-3" : "flex flex-col gap-5", className)} noValidate={false}>
      <HiddenInputs hidden={hidden} />
      <FormCtx.Provider value={{ errors: state.fieldErrors ?? {}, pending }}>{children}</FormCtx.Provider>
      <div className={cn("flex flex-wrap items-center gap-3", inline ? "" : "pt-1")}>
        <Button type="submit" variant={submitVariant} size={inline ? "sm" : "md"} disabled={pending} aria-disabled={pending}>
          {pending ? pendingLabel : submitLabel}
        </Button>
        {extraActions}
      </div>
      <ActionMessage state={state} className={inline ? "basis-full" : undefined} />
    </form>
  );
}

function useFieldProps(name: string, hint?: string) {
  const { errors } = useContext(FormCtx);
  const id = `${useId()}-${name}`;
  const error = errors[name];
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return { id, error, describedBy };
}

type InputProps = Omit<ComponentProps<"input">, "id" | "name"> & { name: string; label: string; hint?: string; fieldClassName?: string };

export function TextField({ name, label, hint, fieldClassName, ...rest }: InputProps) {
  const { id, error, describedBy } = useFieldProps(name, hint);
  return (
    <Field id={id} label={label} hint={hint} error={error} className={fieldClassName}>
      <Input id={id} name={name} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...rest} />
    </Field>
  );
}

type TextAreaProps = Omit<ComponentProps<"textarea">, "id" | "name"> & { name: string; label: string; hint?: string; fieldClassName?: string };

export function TextAreaField({ name, label, hint, fieldClassName, ...rest }: TextAreaProps) {
  const { id, error, describedBy } = useFieldProps(name, hint);
  return (
    <Field id={id} label={label} hint={hint} error={error} className={fieldClassName}>
      <Textarea id={id} name={name} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...rest} />
    </Field>
  );
}

type SelectProps = Omit<ComponentProps<"select">, "id" | "name" | "children"> & {
  name: string;
  label: string;
  hint?: string;
  options: { value: string; label: string }[];
  fieldClassName?: string;
};

export function SelectField({ name, label, hint, options, fieldClassName, ...rest }: SelectProps) {
  const { id, error, describedBy } = useFieldProps(name, hint);
  return (
    <Field id={id} label={label} hint={hint} error={error} className={fieldClassName}>
      <Select id={id} name={name} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
    </Field>
  );
}

export function CheckboxField({
  name,
  label,
  hint,
  defaultChecked,
  value = "on",
}: {
  name: string;
  label: string;
  hint?: string;
  defaultChecked?: boolean;
  value?: string;
}) {
  const { id, error, describedBy } = useFieldProps(`${name}-${value}`, hint);
  const { errors } = useContext(FormCtx);
  const err = error ?? errors[name];
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="inline-flex items-center gap-2 text-sm font-medium text-ink">
        <input id={id} type="checkbox" name={name} value={value} defaultChecked={defaultChecked} aria-describedby={describedBy} className="size-4 accent-cobalt" />
        {label}
      </label>
      {hint && !err && (
        <p id={`${id}-hint`} className="pl-6 text-xs text-graphite">
          {hint}
        </p>
      )}
    </div>
  );
}

/** A group of checkboxes sharing one name (multi-value). */
export function CheckboxGroup({
  name,
  legend,
  options,
  selected,
  hint,
}: {
  name: string;
  legend: string;
  options: { value: string; label: string }[];
  selected: string[];
  hint?: string;
}) {
  const { errors } = useContext(FormCtx);
  const error = errors[name];
  const id = useId();
  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-1 text-sm font-medium text-ink">{legend}</legend>
      {options.length === 0 ? (
        <p className="text-sm text-graphite">None available yet.</p>
      ) : (
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {options.map((o) => (
            <label key={o.value} className="inline-flex items-center gap-2 text-sm text-ink-2">
              <input type="checkbox" name={name} value={o.value} defaultChecked={selected.includes(o.value)} className="size-4 accent-cobalt" />
              {o.label}
            </label>
          ))}
        </div>
      )}
      {hint && !error && <p className="text-xs text-graphite">{hint}</p>}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}

/**
 * Two-step confirmation for destructive or consequential actions: the trigger
 * opens a modal <dialog>; the action only runs from the dialog's form.
 */
export function ConfirmAction({
  action,
  hidden,
  triggerLabel,
  triggerVariant = "outline",
  title,
  description,
  confirmLabel,
  confirmVariant = "danger",
  children,
  size = "sm",
}: {
  action: AdminAction;
  hidden?: Record<string, string>;
  triggerLabel: string;
  triggerVariant?: Variant;
  title: string;
  description?: ReactNode;
  confirmLabel: string;
  confirmVariant?: Variant;
  /** Extra fields (notes, amounts) rendered inside the dialog form. */
  children?: ReactNode;
  size?: "sm" | "md";
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, initialActionState);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (state.ok) dialogRef.current?.close();
  }, [state]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => formAction(fd));
  }

  return (
    <div className="flex flex-col gap-2">
      <Button type="button" variant={triggerVariant} size={size} onClick={() => dialogRef.current?.showModal()}>
        {triggerLabel}
      </Button>
      {state.ok && <ActionMessage state={state} />}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-panel border border-rule bg-sheet p-0 text-ink shadow-lift-2 backdrop:bg-ink/40"
      >
        <form action={formAction} onSubmit={onSubmit} className="flex flex-col gap-4 p-6">
          <HiddenInputs hidden={hidden} />
          <h2 id={titleId} className="font-display text-xl font-semibold">
            {title}
          </h2>
          {description && <div className="text-sm text-ink-2">{description}</div>}
          <FormCtx.Provider value={{ errors: state.fieldErrors ?? {}, pending }}>{children}</FormCtx.Provider>
          {!state.ok && <ActionMessage state={state} />}
          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => dialogRef.current?.close()}>
              Cancel
            </Button>
            <Button type="submit" variant={confirmVariant} disabled={pending} aria-disabled={pending}>
              {pending ? "Working…" : confirmLabel}
            </Button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
