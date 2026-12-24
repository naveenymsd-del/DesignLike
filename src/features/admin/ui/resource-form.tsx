import { RESOURCE_TYPES, RESOURCE_TYPE_LABELS } from "@/types/catalog";
import type { ResourceRow } from "@/types/database";
import { createResourceAction, updateResourceAction } from "../actions/resources";
import { LICENSE_TYPES, RESOURCE_STATUSES, minorToInput, statusLabel } from "../types";
import { AdminForm, CheckboxField, CheckboxGroup, SelectField, TextAreaField, TextField } from "./form";

const licenseLabels: Record<(typeof LICENSE_TYPES)[number], string> = {
  "dl-free": "Free license",
  "dl-standard": "Standard license",
  "dl-extended": "Extended license",
};

export function ResourceForm({
  resource,
  categories,
  tags,
  selectedTagIds,
}: {
  resource?: ResourceRow;
  categories: { id: string; name: string }[];
  tags: { id: string; name: string }[];
  selectedTagIds: string[];
}) {
  const editing = Boolean(resource);
  return (
    <AdminForm
      action={editing ? updateResourceAction : createResourceAction}
      hidden={resource ? { id: resource.id } : undefined}
      submitLabel={editing ? "Save resource" : "Create resource"}
      pendingLabel={editing ? "Saving…" : "Creating…"}
    >
      <div className="grid gap-5 md:grid-cols-2">
        <TextField name="title" label="Title" defaultValue={resource?.title} required maxLength={160} fieldClassName="md:col-span-2" />
        {editing ? (
          <TextField name="slug_display" label="Slug" defaultValue={resource?.slug} readOnly disabled hint="Slugs are permanent because links and purchases point at them." />
        ) : (
          <TextField name="slug" label="Slug" required maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" hint="Lowercase letters, numbers and hyphens, e.g. aurora-hero." />
        )}
        <SelectField
          name="resource_type"
          label="Type"
          defaultValue={resource?.resource_type ?? "component"}
          options={RESOURCE_TYPES.map((t) => ({ value: t, label: RESOURCE_TYPE_LABELS[t] }))}
        />
        <TextAreaField name="summary" label="Summary" defaultValue={resource?.summary} maxLength={500} hint="One sentence, shown on cards." fieldClassName="md:col-span-2" className="min-h-20" />
        <TextAreaField name="description" label="Description" defaultValue={resource?.description} maxLength={20000} fieldClassName="md:col-span-2" className="min-h-48" />
        <SelectField
          name="tier"
          label="Tier"
          defaultValue={resource?.tier ?? "free"}
          options={[
            { value: "free", label: "Free" },
            { value: "premium", label: "Premium (paid)" },
          ]}
        />
        <TextField
          name="price"
          label="Price (USD)"
          inputMode="decimal"
          defaultValue={resource && resource.tier === "premium" ? minorToInput(resource.price_minor) : ""}
          placeholder="24.00"
          hint="Used only for premium resources. Free resources are always saved at 0."
        />
        <SelectField
          name="status"
          label="Status"
          defaultValue={resource?.status ?? "draft"}
          options={RESOURCE_STATUSES.map((s) => ({ value: s, label: statusLabel(s) }))}
          hint="Published resources appear in the public library. Archive instead of deleting anything that has sales."
        />
        <SelectField name="license_type" label="License" defaultValue={resource?.license_type ?? "dl-free"} options={LICENSE_TYPES.map((l) => ({ value: l, label: licenseLabels[l] }))} />
        <SelectField
          name="category_id"
          label="Category"
          defaultValue={resource?.category_id ?? ""}
          options={[{ value: "", label: "No category" }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
        />
        <div className="flex items-end pb-2">
          <CheckboxField name="is_featured" label="Feature on the homepage and library" defaultChecked={resource?.is_featured} />
        </div>
        <div className="md:col-span-2">
          <CheckboxGroup name="tag_ids" legend="Tags" options={tags.map((t) => ({ value: t.id, label: t.name }))} selected={selectedTagIds} hint="Manage the tag list under Content." />
        </div>
        {editing && (
          <TextAreaField
            name="review_notes"
            label="Review notes"
            defaultValue={resource?.review_notes ?? ""}
            maxLength={4000}
            hint="Visible to the creator on their submission."
            fieldClassName="md:col-span-2"
            className="min-h-20"
          />
        )}
      </div>
    </AdminForm>
  );
}
