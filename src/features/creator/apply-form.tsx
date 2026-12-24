"use client";

import { useActionState } from "react";
import Link from "next/link";
import { applyAction, type FormState } from "./actions";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { FormMessage, fieldError, fieldProps, valueOf } from "./form-bits";

const initial: FormState = { ok: false };

export function ApplyForm({ defaultDisplayName }: { defaultDisplayName: string }) {
  const [state, action, pending] = useActionState(applyAction, initial);

  if (state.ok) {
    return (
      <div aria-live="polite">
        <Notice tone="success" title={state.message ?? "Application sent"}>
          <p>
            You can check its status on this page at any time, or in{" "}
            <Link href="/dashboard" className="underline">
              your dashboard
            </Link>
            .
          </p>
        </Notice>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      <Field id="displayName" label="Display name" hint="Shown on your creator page and resource bylines." error={fieldError(state, "displayName")}>
        <Input {...fieldProps(state, "displayName", true)} defaultValue={valueOf(state, "displayName", defaultDisplayName)} maxLength={80} required autoComplete="name" />
      </Field>
      <Field id="portfolioUrl" label="Portfolio link" hint="Dribbble, Behance, GitHub, your own site: wherever your best work lives." error={fieldError(state, "portfolioUrl")}>
        <Input {...fieldProps(state, "portfolioUrl", true)} defaultValue={valueOf(state, "portfolioUrl")} type="url" inputMode="url" placeholder="https://" maxLength={2048} required />
      </Field>
      <Field id="specialties" label="Specialties" hint="Comma separated, up to 8. For example: landing pages, animated components, Figma kits." error={fieldError(state, "specialties")}>
        <Input {...fieldProps(state, "specialties", true)} defaultValue={valueOf(state, "specialties")} maxLength={400} required />
      </Field>
      <Field id="sampleLinks" label="Sample links (optional)" hint="Up to 5 links to work you'd like us to look at, one per line." error={fieldError(state, "sampleLinks")}>
        <Textarea {...fieldProps(state, "sampleLinks", true)} defaultValue={valueOf(state, "sampleLinks")} className="min-h-24" />
      </Field>
      <Field id="message" label="What would you sell on DesignLike?" hint="The kinds of resources, how you build them, and anything we should know." error={fieldError(state, "message")}>
        <Textarea {...fieldProps(state, "message", true)} defaultValue={valueOf(state, "message")} minLength={40} maxLength={4000} required className="min-h-40" />
      </Field>

      <fieldset className="flex flex-col gap-3 rounded-control border border-rule bg-sheet p-4">
        <legend className="px-1 text-sm font-medium">Declarations</legend>
        <div className="flex flex-col gap-1">
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              {...fieldProps(state, "ownership")}
              defaultChecked={valueOf(state, "ownership") === "on"}
              required
              className="mt-0.5 size-4 accent-cobalt"
            />
            <span>I created the work I&apos;ll submit, or I have the right to license it, and I&apos;ll declare any third-party code, fonts or images.</span>
          </label>
          {fieldError(state, "ownership") && (
            <p id="ownership-error" role="alert" className="text-xs font-medium text-danger">
              {fieldError(state, "ownership")}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" {...fieldProps(state, "guidelines")} defaultChecked={valueOf(state, "guidelines") === "on"} required className="mt-0.5 size-4 accent-cobalt" />
            <span>
              I&apos;ve read and agree to the{" "}
              <Link href="/legal/creator-guidelines" className="text-cobalt underline" target="_blank">
                creator guidelines
              </Link>
              .
            </span>
          </label>
          {fieldError(state, "guidelines") && (
            <p id="guidelines-error" role="alert" className="text-xs font-medium text-danger">
              {fieldError(state, "guidelines")}
            </p>
          )}
        </div>
      </fieldset>

      <Button type="submit" variant="ink" size="lg" disabled={pending} className="self-start">
        {pending ? "Sending…" : "Send application"}
      </Button>
    </form>
  );
}
