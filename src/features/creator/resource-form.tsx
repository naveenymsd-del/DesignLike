"use client";

import { useState } from "react";
import { saveResourceAction } from "./actions";
import { useFormAction } from "./use-form-action";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { FormMessage, fieldError, fieldProps } from "./form-bits";
import { RESOURCE_TYPES, RESOURCE_TYPE_LABELS, type ResourceType } from "@/types/catalog";
import { licenses } from "@/content/licenses";
import { slugify } from "@/lib/utils";
import type { ResourceStatus } from "@/types/database";

export interface ResourceFormValues {
  title: string;
  slug: string;
  type: ResourceType;
  categoryId: string;
  tagIds: string[];
  summary: string;
  description: string;
  tier: "free" | "premium";
  /** Dollars as typed, e.g. "24" or "24.50". */
  price: string;
  license: "dl-free" | "dl-standard";
  tech: string;
}

export interface CategoryOption {
  id: string;
  name: string;
  resourceTypes: string[];
}

export interface TagOption {
  id: string;
  name: string;
}

export const emptyResourceValues: ResourceFormValues = {
  title: "",
  slug: "",
  type: "component",
  categoryId: "",
  tagIds: [],
  summary: "",
  description: "",
  tier: "free",
  price: "",
  license: "dl-free",
  tech: "",
};

export function ResourceForm({
  resourceId,
  status,
  initial,
  categories,
  tags,
}: {
  resourceId?: string;
  status?: ResourceStatus;
  initial: ResourceFormValues;
  categories: CategoryOption[];
  tags: TagOption[];
}) {
  const [state, onSubmit, pending] = useFormAction(saveResourceAction);
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.slug));
  const [type, setType] = useState<ResourceType>(initial.type);
  const [categoryId, setCategoryId] = useState(initial.categoryId);
  const [tier, setTier] = useState(initial.tier);

  const suitable = categories.filter((c) => c.resourceTypes.length === 0 || c.resourceTypes.includes(type));
  const categoryStillSuitable = !categoryId || suitable.some((c) => c.id === categoryId);
  const license = tier === "free" ? "dl-free" : "dl-standard";

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8" noValidate>
      {resourceId && <input type="hidden" name="id" value={resourceId} />}
      <FormMessage state={state} />

      <fieldset className="grid gap-5 md:grid-cols-2">
        <legend className="mb-4 font-display text-xl font-semibold">Basics</legend>
        <Field id="title" label="Title" error={fieldError(state, "title")} className="md:col-span-2">
          <Input
            {...fieldProps(state, "title")}
            value={title}
            maxLength={160}
            required
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
          />
        </Field>
        <Field
          id="slug"
          label="URL slug"
          hint={`Your resource page will be /resources/${slug || "your-slug"}. Lower-case letters, numbers and hyphens.`}
          error={fieldError(state, "slug")}
          className="md:col-span-2"
        >
          <Input
            {...fieldProps(state, "slug", true)}
            value={slug}
            maxLength={120}
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value.toLowerCase());
            }}
            onBlur={() => setSlug((s) => slugify(s))}
          />
        </Field>
        <Field id="type" label="Resource type" error={fieldError(state, "type")}>
          <Select {...fieldProps(state, "type")} value={type} onChange={(e) => setType(e.target.value as ResourceType)}>
            {RESOURCE_TYPES.map((t) => (
              <option key={t} value={t}>
                {RESOURCE_TYPE_LABELS[t]}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          id="categoryId"
          label="Category"
          hint={categoryStillSuitable ? "Required before you submit for review." : "This category doesn't take the selected type. Choose another."}
          error={fieldError(state, "categoryId")}
        >
          <Select {...fieldProps(state, "categoryId", true)} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Choose a category</option>
            {(categoryStillSuitable ? suitable : categories).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="tech" label="Technology" hint="Comma separated, up to 10. For example: React, Tailwind CSS, GSAP." error={fieldError(state, "tech")} className="md:col-span-2">
          <Input {...fieldProps(state, "tech", true)} defaultValue={initial.tech} maxLength={420} />
        </Field>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 font-display text-xl font-semibold">Tags</legend>
        {tags.length === 0 ? (
          <p className="text-sm text-graphite">No tags have been set up yet. Staff can add tags during review.</p>
        ) : (
          <>
            <p id="tags-hint" className="text-sm text-graphite">
              Pick up to 12. Tags are managed by our team; ask in the submission description if one is missing.
            </p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" aria-describedby={fieldError(state, "tags") ? "tags-error" : "tags-hint"}>
              {tags.map((t) => (
                <label key={t.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="tags" value={t.id} defaultChecked={initial.tagIds.includes(t.id)} className="size-4 accent-cobalt" />
                  {t.name}
                </label>
              ))}
            </div>
          </>
        )}
        {fieldError(state, "tags") && (
          <p id="tags-error" role="alert" className="text-xs font-medium text-danger">
            {fieldError(state, "tags")}
          </p>
        )}
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="mb-4 font-display text-xl font-semibold">Description</legend>
        <Field id="summary" label="Short description" hint="One or two sentences for cards and search results. Up to 500 characters." error={fieldError(state, "summary")}>
          <Textarea {...fieldProps(state, "summary", true)} defaultValue={initial.summary} maxLength={500} className="min-h-20" />
        </Field>
        <Field
          id="description"
          label="Full description"
          hint="What's included, how to install or use it, dependencies, browser support, accessibility notes, and any third-party assets with their licences."
          error={fieldError(state, "description")}
        >
          <Textarea {...fieldProps(state, "description", true)} defaultValue={initial.description} maxLength={20000} className="min-h-64" />
        </Field>
      </fieldset>

      <fieldset className="grid gap-5 md:grid-cols-2">
        <legend className="mb-4 font-display text-xl font-semibold">Pricing and licence</legend>
        <fieldset className="flex flex-col gap-2 md:col-span-2">
          <legend className="mb-2 text-sm font-medium">Tier</legend>
          <div className="flex flex-wrap gap-4">
            {(["free", "premium"] as const).map((t) => (
              <label key={t} className="flex items-center gap-2 text-sm">
                <input type="radio" name="tier" value={t} checked={tier === t} onChange={() => setTier(t)} className="size-4 accent-cobalt" />
                {t === "free" ? "Free" : "Premium"}
              </label>
            ))}
          </div>
        </fieldset>
        {tier === "premium" && (
          <Field id="price" label="Price (USD)" hint="Minimum $1. You can propose a price; we may suggest changes in review." error={fieldError(state, "price")}>
            <Input {...fieldProps(state, "price", true)} defaultValue={initial.price} inputMode="decimal" placeholder="24.00" required />
          </Field>
        )}
        <Field id="license" label="Licence" hint={licenses[license].short} error={fieldError(state, "license")}>
          <Select
            {...fieldProps(state, "license", true)}
            value={license}
            onChange={(e) => setTier(e.target.value === "dl-standard" ? "premium" : "free")}
          >
            <option value="dl-free">{licenses["dl-free"].name} (free resources)</option>
            <option value="dl-standard">{licenses["dl-standard"].name} (premium resources)</option>
            <option value="dl-extended" disabled>
              {licenses["dl-extended"].name} (not offered yet)
            </option>
          </Select>
        </Field>
      </fieldset>

      <div className="flex flex-col gap-3 border-t border-rule-soft pt-6">
        {!resourceId && (
          <p className="text-sm text-graphite">Save the draft first. You&apos;ll add the preview image and files on the next screen, then submit for review.</p>
        )}
        {status === "pending_review" && (
          <p className="text-sm text-graphite">This resource is in review. You can still correct details; our reviewers see the latest version.</p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" name="intent" value="save" variant={resourceId && status !== "pending_review" ? "outline" : "ink"} disabled={pending}>
            {pending ? "Saving…" : resourceId ? "Save changes" : "Save draft and add files"}
          </Button>
          {resourceId && status !== "pending_review" && (
            <Button type="submit" name="intent" value="submit" variant="ink" disabled={pending}>
              Submit for review
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
