import { RESOURCE_TYPES, RESOURCE_TYPE_LABELS } from "@/types/catalog";
import type { AnnouncementRow, BlogPostRow, CategoryRow } from "@/types/database";
import { saveAnnouncementAction, saveBlogPostAction, saveCategoryAction } from "../actions/content";
import { ANNOUNCEMENT_TONES, CONTENT_STATUSES, statusLabel, toDateTimeLocal } from "../types";
import { AdminForm, CheckboxField, CheckboxGroup, SelectField, TextAreaField, TextField } from "./form";

export function CategoryForm({ category, parents }: { category?: CategoryRow; parents: { id: string; name: string }[] }) {
  return (
    <AdminForm action={saveCategoryAction} hidden={category ? { id: category.id } : undefined} submitLabel={category ? "Save category" : "Create category"}>
      <div className="grid gap-5 md:grid-cols-2">
        <TextField name="name" label="Name" defaultValue={category?.name} required maxLength={80} />
        <TextField name="slug" label="Slug" defaultValue={category?.slug} required maxLength={80} hint="Lowercase letters, numbers and hyphens." />
        <TextAreaField name="description" label="Description" defaultValue={category?.description ?? ""} maxLength={500} className="min-h-20" fieldClassName="md:col-span-2" />
        <SelectField
          name="parent_id"
          label="Parent category"
          defaultValue={category?.parent_id ?? ""}
          options={[{ value: "", label: "None (top level)" }, ...parents.filter((p) => p.id !== category?.id).map((p) => ({ value: p.id, label: p.name }))]}
        />
        <TextField name="sort_order" label="Sort order" type="number" defaultValue={String(category?.sort_order ?? 0)} hint="Lower numbers come first." />
        <TextField name="href" label="Page path" defaultValue={category?.href ?? ""} maxLength={200} hint="Optional, e.g. /backgrounds." />
        <TextField name="icon" label="Icon name" defaultValue={category?.icon ?? ""} maxLength={60} hint="Optional icon key used by the navigation." />
        <div className="md:col-span-2">
          <CheckboxGroup
            name="resource_types"
            legend="Resource types in this category"
            options={RESOURCE_TYPES.map((t) => ({ value: t, label: RESOURCE_TYPE_LABELS[t] }))}
            selected={category?.resource_types ?? []}
          />
        </div>
      </div>
    </AdminForm>
  );
}

export function AnnouncementForm({ announcement }: { announcement?: AnnouncementRow }) {
  return (
    <AdminForm
      action={saveAnnouncementAction}
      hidden={announcement ? { id: announcement.id } : undefined}
      submitLabel={announcement ? "Save announcement" : "Create announcement"}
      resetOnSuccess={!announcement}
    >
      <div className="grid gap-5 md:grid-cols-2">
        <TextAreaField name="message" label="Message" defaultValue={announcement?.message} required maxLength={280} className="min-h-20" fieldClassName="md:col-span-2" />
        <TextField name="link" label="Link" defaultValue={announcement?.link ?? ""} maxLength={500} hint="Optional: /pricing or https://…" />
        <SelectField name="tone" label="Tone" defaultValue={announcement?.tone ?? "info"} options={ANNOUNCEMENT_TONES.map((t) => ({ value: t, label: statusLabel(t) }))} />
        <TextField name="starts_at" label="Starts (UTC)" type="datetime-local" defaultValue={toDateTimeLocal(announcement?.starts_at)} hint="Leave empty to start immediately." />
        <TextField name="ends_at" label="Ends (UTC)" type="datetime-local" defaultValue={toDateTimeLocal(announcement?.ends_at)} hint="Leave empty to run until turned off." />
        <CheckboxField name="active" label="Active" defaultChecked={announcement?.active ?? false} />
      </div>
    </AdminForm>
  );
}

export function BlogPostForm({ post }: { post?: BlogPostRow }) {
  return (
    <AdminForm action={saveBlogPostAction} hidden={post ? { id: post.id } : undefined} submitLabel={post ? "Save post" : "Create post"}>
      <div className="grid gap-5 md:grid-cols-2">
        <TextField name="title" label="Title" defaultValue={post?.title} required maxLength={200} fieldClassName="md:col-span-2" />
        <TextField name="slug" label="Slug" defaultValue={post?.slug} required maxLength={120} hint="Lowercase letters, numbers and hyphens." />
        <SelectField name="status" label="Status" defaultValue={post?.status ?? "draft"} options={CONTENT_STATUSES.map((s) => ({ value: s, label: statusLabel(s) }))} />
        <TextAreaField name="summary" label="Summary" defaultValue={post?.summary} maxLength={500} className="min-h-20" fieldClassName="md:col-span-2" />
        <TextAreaField name="body" label="Body (Markdown)" defaultValue={post?.body} maxLength={100000} className="min-h-96 font-mono text-sm" fieldClassName="md:col-span-2" />
        <TextField name="cover_image" label="Cover image" defaultValue={post?.cover_image ?? ""} maxLength={2048} hint="Optional https:// URL or site path." />
        <TextField name="tags" label="Tags" defaultValue={post?.tags.join(", ")} hint="Comma separated." />
      </div>
    </AdminForm>
  );
}
