"use client";

import { useActionState, useEffect, useRef } from "react";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { createCollectionAction, type CollectionFormState } from "@/features/collections/actions";
import { addCollectionItemAction, updateCollectionAction, type FormState } from "../actions";
import { FormMessage, SubmitButton, fieldProps } from "./form-bits";

export function CreateCollectionForm() {
  const [state, action] = useActionState<CollectionFormState, FormData>(createCollectionAction, { ok: false });
  const nameRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (state.ok) nameRef.current?.focus();
  }, [state]);
  return (
    <form action={action} className="flex flex-col gap-4">
      <div aria-live="polite">{state.message && <Notice tone={state.ok ? "success" : "danger"} title={state.message} />}</div>
      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <Field id="new-name" label="Name">
          <Input ref={nameRef} id="new-name" name="name" required minLength={2} maxLength={60} placeholder="e.g. Hero sections for the relaunch" />
        </Field>
        <Field id="new-visibility" label="Who can see it">
          <Select id="new-visibility" name="visibility" defaultValue="private">
            <option value="private">Only me</option>
            <option value="public">Public</option>
          </Select>
        </Field>
      </div>
      <Field id="new-description" label="Description" hint="Optional, up to 280 characters.">
        <Input id="new-description" name="description" maxLength={280} aria-describedby="new-description-hint" />
      </Field>
      <SubmitButton pendingLabel="Creating…" className="self-start">
        Create collection
      </SubmitButton>
    </form>
  );
}

export function EditCollectionForm({
  collection,
}: {
  collection: { id: string; name: string; description: string; visibility: "private" | "public" };
}) {
  const [state, action] = useActionState<FormState, FormData>(updateCollectionAction, { ok: false });
  const err = state.fieldErrors ?? {};
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="id" value={collection.id} />
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <Field id="name" label="Name" error={err.name}>
          <Input {...fieldProps(state, "name")} defaultValue={state.values?.name ?? collection.name} required minLength={2} maxLength={60} />
        </Field>
        <Field id="visibility" label="Who can see it" error={err.visibility}>
          <Select {...fieldProps(state, "visibility")} defaultValue={state.values?.visibility ?? collection.visibility}>
            <option value="private">Only me</option>
            <option value="public">Public</option>
          </Select>
        </Field>
      </div>
      <Field id="description" label="Description" hint="Optional, up to 280 characters." error={err.description}>
        <Textarea {...fieldProps(state, "description", true)} defaultValue={state.values?.description ?? collection.description} maxLength={280} className="min-h-20" />
      </Field>
      <SubmitButton pendingLabel="Saving…" variant="outline" className="self-start">
        Save changes
      </SubmitButton>
    </form>
  );
}

export function AddToCollectionForm({ collectionId, options }: { collectionId: string; options: { slug: string; title: string; group: string }[] }) {
  const [state, action] = useActionState<FormState, FormData>(addCollectionItemAction, { ok: false });
  const groups = [...new Set(options.map((o) => o.group))];
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="collectionId" value={collectionId} />
      <FormMessage state={state} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Field id="slug" label="Resource" error={state.fieldErrors?.slug} className="flex-1">
          <Select {...fieldProps(state, "slug")} defaultValue="" required>
            <option value="" disabled>
              Choose from your saved and recently viewed
            </option>
            {groups.map((g) => (
              <optgroup key={g} label={g}>
                {options
                  .filter((o) => o.group === g)
                  .map((o) => (
                    <option key={`${g}-${o.slug}`} value={o.slug}>
                      {o.title}
                    </option>
                  ))}
              </optgroup>
            ))}
          </Select>
        </Field>
        <SubmitButton pendingLabel="Adding…" variant="outline">
          Add to collection
        </SubmitButton>
      </div>
    </form>
  );
}
