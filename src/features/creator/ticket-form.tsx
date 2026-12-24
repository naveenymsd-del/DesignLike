"use client";

import { useActionState } from "react";
import { createTicketAction, type SupportState } from "@/features/support/actions";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";

/** Creator-flavoured ticket form; uses the shared support action (RLS: own tickets). */
export function CreatorTicketForm() {
  const [state, action, pending] = useActionState<SupportState, FormData>(createTicketAction, { ok: false });
  return (
    <form action={action} className="flex flex-col gap-5">
      <div aria-live="polite">{state.message && <Notice tone={state.ok ? "success" : "danger"} title={state.message} />}</div>
      <Field id="category" label="Topic">
        <Select id="category" name="category" defaultValue="creator">
          <option value="creator">A submission, review or payout</option>
          <option value="account">My account</option>
          <option value="other">Something else</option>
        </Select>
      </Field>
      <Field id="subject" label="Subject">
        <Input id="subject" name="subject" required minLength={4} maxLength={120} />
      </Field>
      <Field id="message" label="Message" hint="Include the resource title if your question is about one.">
        <Textarea id="message" name="message" required minLength={20} maxLength={5000} aria-describedby="message-hint" className="min-h-40" />
      </Field>
      <Button type="submit" variant="ink" disabled={pending} className="self-start">
        {pending ? "Sending…" : "Send request"}
      </Button>
    </form>
  );
}
