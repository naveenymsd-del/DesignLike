"use client";

import { useActionState, useEffect, useRef } from "react";
import { Field, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { replyTicketAction, type SupportState } from "@/features/support/actions";
import { SubmitButton } from "./form-bits";

export function TicketReplyForm({ ticketId }: { ticketId: string }) {
  const [state, action] = useActionState<SupportState, FormData>(replyTicketAction, { ok: false });
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);
  return (
    <form ref={formRef} action={action} className="flex flex-col gap-4">
      <input type="hidden" name="ticketId" value={ticketId} />
      <div aria-live="polite">{state.message && <Notice tone={state.ok ? "success" : "danger"} title={state.message} />}</div>
      <Field id="body" label="Your reply">
        <Textarea id="body" name="body" required minLength={2} maxLength={5000} className="min-h-32" />
      </Field>
      <SubmitButton pendingLabel="Sending…" className="self-start">
        Send reply
      </SubmitButton>
    </form>
  );
}
