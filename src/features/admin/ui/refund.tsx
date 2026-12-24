import "server-only";
import { SetupRequired } from "@/components/ui/notice";
import { isPayPalConfigured, isServiceRoleConfigured } from "@/lib/env.server";
import { refundOrderAction } from "../actions/commerce";
import { formatMoney, minorToInput } from "../types";
import { CheckboxField, ConfirmAction, TextAreaField, TextField } from "./form";

/** Refund control: only rendered as a working action when PayPal and the service role are configured. */
export function RefundControl({
  orderId,
  requestId,
  remainingMinor,
  currency,
  triggerLabel = "Refund",
}: {
  orderId: string;
  requestId?: string;
  remainingMinor: number;
  currency: string;
  triggerLabel?: string;
}) {
  if (!isPayPalConfigured()) return <SetupRequired feature="PayPal refunds" vars={["PAYPAL_CLIENT_ID", "PAYPAL_CLIENT_SECRET", "PAYPAL_API_BASE_URL"]} />;
  if (!isServiceRoleConfigured()) return <SetupRequired feature="Refund bookkeeping" vars={["SUPABASE_SERVICE_ROLE_KEY"]} />;
  if (remainingMinor <= 0) return <p className="text-sm text-graphite">Nothing left to refund on this order.</p>;
  return (
    <ConfirmAction
      action={refundOrderAction}
      hidden={{ orderId, ...(requestId ? { requestId } : {}) }}
      triggerLabel={triggerLabel}
      triggerVariant="ink"
      title="Refund through PayPal"
      description={
        <p>
          The money goes back to the customer&apos;s PayPal payment method straight away. Up to {formatMoney(remainingMinor, currency)} can be refunded. Refunding the
          full remaining amount revokes their access to the files.
        </p>
      }
      confirmLabel="Send refund"
    >
      <TextField
        name="amount"
        label={`Amount (${currency})`}
        inputMode="decimal"
        required
        defaultValue={minorToInput(remainingMinor)}
        hint={`Maximum ${formatMoney(remainingMinor, currency)}. Lower it for a partial refund.`}
      />
      <TextAreaField name="note" label="Note to the customer" required minLength={3} maxLength={255} className="min-h-20" hint="Shown by PayPal and kept in the audit log." />
      <CheckboxField name="email" label="Email the customer" defaultChecked />
    </ConfirmAction>
  );
}
