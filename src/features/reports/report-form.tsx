"use client";

import { useActionState } from "react";
import { submitReportAction, type ReportState } from "./actions";
import { REPORT_REASONS } from "./reasons";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";

export function ReportForm({ slug }: { slug: string }) {
  const [state, action, pending] = useActionState<ReportState, FormData>(submitReportAction, { ok: false });
  if (state.ok) return <Notice tone="success" title={state.message ?? "Report sent"} />;
  return (
    <form action={action} className="flex flex-col gap-5">
      {state.message && <Notice tone="danger" title={state.message} />}
      <Field id="slug" label="Resource" hint="The last part of the resource's address, e.g. aurora-field.">
        <Input id="slug" name="slug" defaultValue={slug} required pattern="[a-z0-9-]+" />
      </Field>
      <Field id="reason" label="What's wrong?">
        <Select id="reason" name="reason" defaultValue="broken">
          {REPORT_REASONS.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="details" label="Details" hint="Steps to reproduce, or a link to the original work for copyright reports.">
        <Textarea id="details" name="details" required minLength={10} maxLength={2000} />
      </Field>
      <Button type="submit" variant="ink" disabled={pending} className="self-start">
        {pending ? "Sending…" : "Send report"}
      </Button>
    </form>
  );
}
