"use client";

import { useActionState } from "react";
import { Field, Input } from "@/components/ui/field";
import { completeOnboardingAction, type FormState } from "../actions";
import { FormMessage, SubmitButton, fieldProps } from "./form-bits";

export function OnboardingForm({ initial }: { initial: { displayName: string; username: string } }) {
  const [state, action] = useActionState<FormState, FormData>(completeOnboardingAction, { ok: false });
  const err = state.fieldErrors ?? {};
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      <Field id="display_name" label="Your name" hint="Shown on reviews and public collections." error={err.display_name}>
        <Input
          {...fieldProps(state, "display_name", true)}
          defaultValue={state.values?.display_name ?? initial.displayName}
          maxLength={80}
          required
          autoComplete="name"
        />
      </Field>
      <Field id="username" label="Username" hint="3–32 letters, numbers, hyphens or underscores. You can change it later." error={err.username}>
        <Input
          {...fieldProps(state, "username", true)}
          defaultValue={state.values?.username ?? initial.username}
          maxLength={32}
          required
          autoComplete="username"
          spellCheck={false}
        />
      </Field>
      <SubmitButton pendingLabel="Saving…" className="self-start">
        Save and go to your library
      </SubmitButton>
    </form>
  );
}
