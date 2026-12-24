"use client";

import { useActionState, useState } from "react";
import { Field, Select, Textarea } from "@/components/ui/field";
import { requestRefundAction, type FormState } from "../actions";
import { FormMessage, SubmitButton, fieldProps } from "./form-bits";

export interface RefundableOrder {
  id: string;
  label: string;
  items: { id: string; label: string }[];
}

export function RefundRequestForm({ orders }: { orders: RefundableOrder[] }) {
  const [state, action] = useActionState<FormState, FormData>(requestRefundAction, { ok: false });
  const [orderId, setOrderId] = useState(state.values?.orderId ?? orders[0]?.id ?? "");
  const err = state.fieldErrors ?? {};
  const order = orders.find((o) => o.id === orderId);

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="orderId" label="Order" error={err.orderId}>
          <Select {...fieldProps(state, "orderId")} value={orderId} onChange={(e) => setOrderId(e.target.value)} required>
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="orderItemId" label="Item" hint="Choose one item, or the whole order." error={err.orderItemId}>
          <Select {...fieldProps(state, "orderItemId", true)} key={orderId} defaultValue={state.values?.orderItemId ?? ""}>
            <option value="">Whole order</option>
            {order?.items.map((i) => (
              <option key={i.id} value={i.id}>
                {i.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field id="reason" label="What went wrong?" hint="At least 10 characters. Include anything that helps us check, like a file that won't open." error={err.reason}>
        <Textarea {...fieldProps(state, "reason", true)} defaultValue={state.values?.reason ?? ""} minLength={10} maxLength={2000} required />
      </Field>
      <SubmitButton pendingLabel="Sending…" className="self-start">
        Send refund request
      </SubmitButton>
    </form>
  );
}
