"use client";

import { useActionState } from "react";
import { Field, Input, Textarea } from "@/components/ui/field";
import { updateProfileAction, type FormState } from "../actions";
import { FormMessage, SubmitButton, fieldProps } from "./form-bits";

export interface ProfileValues {
  displayName: string;
  username: string;
  bio: string;
  website: string;
  avatarUrl: string;
}

export function ProfileForm({ initial }: { initial: ProfileValues }) {
  const [state, action] = useActionState<FormState, FormData>(updateProfileAction, { ok: false });
  const err = state.fieldErrors ?? {};
  const v = (key: string, fallback: string) => state.values?.[key] ?? fallback;
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="display_name" label="Display name" error={err.display_name}>
          <Input {...fieldProps(state, "display_name")} defaultValue={v("display_name", initial.displayName)} maxLength={80} required autoComplete="name" />
        </Field>
        <Field id="username" label="Username" hint="3–32 letters, numbers, hyphens or underscores." error={err.username}>
          <Input {...fieldProps(state, "username", true)} defaultValue={v("username", initial.username)} maxLength={32} autoComplete="username" spellCheck={false} />
        </Field>
      </div>
      <Field id="bio" label="Bio" hint="Optional. A sentence or two about what you make." error={err.bio}>
        <Textarea {...fieldProps(state, "bio", true)} defaultValue={v("bio", initial.bio)} maxLength={2000} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="website" label="Website" hint="Optional. Starts with https://" error={err.website}>
          <Input {...fieldProps(state, "website", true)} type="url" defaultValue={v("website", initial.website)} maxLength={2048} placeholder="https://" autoComplete="url" />
        </Field>
        <Field id="avatar_url" label="Avatar image link" hint="Optional. A link to an image you host, starting with https://" error={err.avatar_url}>
          <Input {...fieldProps(state, "avatar_url", true)} type="url" defaultValue={v("avatar_url", initial.avatarUrl)} maxLength={2048} placeholder="https://" />
        </Field>
      </div>
      <SubmitButton pendingLabel="Saving…" className="self-start">
        Save profile
      </SubmitButton>
    </form>
  );
}
