"use client";

import { IconFolderPlus } from "@/components/icons";
import { useActionState } from "react";
import { addCollectionItemAction, type FormState } from "@/features/dashboard/actions";
import { buttonClass } from "@/components/ui/button";
import { inputClass } from "@/components/ui/field";
import { cn } from "@/lib/utils";

/** Adds the current resource to one of the signed-in user's collections. */
export function AddToCollection({ slug, collections }: { slug: string; collections: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(addCollectionItemAction, { ok: false });
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="slug" value={slug} />
      <label htmlFor="add-to-collection" className="text-sm font-medium">
        Add to a collection
      </label>
      <div className="flex gap-2">
        <select id="add-to-collection" name="collectionId" className={cn(inputClass, "h-10 flex-1")} required defaultValue={collections[0]?.id}>
          {collections.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button type="submit" disabled={pending} className={buttonClass("outline", "md")}>
          <IconFolderPlus aria-hidden className="size-4" /> {pending ? "Adding…" : "Add"}
        </button>
      </div>
      <p role="status" aria-live="polite" className={cn("text-sm", state.ok ? "text-success" : "text-danger")}>
        {state.message ?? state.fieldErrors?.slug ?? ""}
      </p>
    </form>
  );
}
