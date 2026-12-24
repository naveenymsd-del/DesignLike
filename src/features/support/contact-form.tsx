"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createTicketAction, type SupportState } from "./actions";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";

export function ContactForm() {
  const [state, action, pending] = useActionState<SupportState, FormData>(createTicketAction, { ok: false });
  if (state.ok)
    return (
      <Notice tone="success" title={state.message ?? "Request opened"}>
        <Link href="/dashboard/support" className="underline">Go to Support</Link>
      </Notice>
    );
  return (
    <form action={action} className="flex flex-col gap-5">
      {state.message && <Notice tone="danger" title={state.message} />}
      <Field id="category" label="Topic">
        <Select id="category" name="category" defaultValue="order">
          <option value="order">An order or payment</option>
          <option value="download">A download that isn&apos;t working</option>
          <option value="refund">A refund</option>
          <option value="creator">Selling as a creator</option>
          <option value="account">My account</option>
          <option value="other">Licensing or something else</option>
        </Select>
      </Field>
      <Field id="subject" label="Subject">
        <Input id="subject" name="subject" required maxLength={120} />
      </Field>
      <Field id="message" label="Message">
        <Textarea id="message" name="message" required minLength={20} maxLength={5000} className="min-h-40" />
      </Field>
      <Button type="submit" variant="ink" disabled={pending} className="self-start">
        {pending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
