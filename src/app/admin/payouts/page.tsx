import type { Metadata } from "next";
import { DashHeader } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { EmptyState, Notice } from "@/components/ui/notice";
import type { PayoutRequestRow } from "@/types/database";
import { updatePayoutAction } from "@/features/admin/actions/commerce";
import { adminPage, oneOf, pageFrom, personLabel, profilesById, rangeFor } from "@/features/admin/server";
import { PAYOUT_STATUSES, formatDateTime, formatMoney, statusLabel } from "@/features/admin/types";
import { ConfirmAction, TextAreaField, TextField } from "@/features/admin/ui/form";
import { FilterBar, Pagination, QueryError, StatusBadge, TextLink } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Payouts" };

export default async function PayoutsPage({ searchParams }: PageProps<"/admin/payouts">) {
  const { db } = await adminPage("/admin/payouts");
  const sp = await searchParams;
  const status = oneOf(PAYOUT_STATUSES, sp.status);
  const page = pageFrom(sp.page);
  const [from, to] = rangeFor(page);
  let query = db.from("payout_requests").select("*", { count: "exact" }).order("requested_at", { ascending: false }).range(from, to);
  if (status) query = query.eq("status", status);
  const { data, count, error } = await query;
  const rows = (data ?? []) as PayoutRequestRow[];
  const creatorIds = rows.map((r) => r.creator_id);
  const [people, { data: settings }] = await Promise.all([
    profilesById(db, [...creatorIds, ...rows.map((r) => r.processed_by)]),
    creatorIds.length ? db.from("payout_settings").select("creator_id, payout_method, paypal_email, country_code, verified").in("creator_id", creatorIds) : Promise.resolve({ data: [] }),
  ]);
  const settingsMap = new Map(
    ((settings ?? []) as { creator_id: string; payout_method: string; paypal_email: string | null; country_code: string | null; verified: boolean }[]).map((s) => [s.creator_id, s]),
  );

  return (
    <>
      <DashHeader
        title="Payouts"
        intro="Creator payout requests. Requests are created by creators against their cleared balance."
        actions={<LinkButton href="/admin/payouts/accounts" variant="outline" size="sm">Verify payout details</LinkButton>}
      />
      <Notice tone="info" title="Payouts are sent manually" className="mb-6">
        DesignLike doesn&apos;t send money automatically. Approve the request, send the amount from the business PayPal account (or by bank transfer for manual
        accounts) to the destination shown, then mark it paid with the PayPal transaction id or bank reference. Rejecting returns the amount to the
        creator&apos;s withdrawable balance.
      </Notice>
      <FilterBar
        action="/admin/payouts"
        fields={[{ kind: "select", name: "status", label: "Status", value: status, options: PAYOUT_STATUSES.map((s) => ({ value: s, label: statusLabel(s) })) }]}
      />
      {error ? (
        <QueryError what="payout requests" />
      ) : rows.length === 0 ? (
        <EmptyState title="No payout requests" body="Creators request payouts from their studio once they have a cleared balance and verified payout details." />
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map((r) => {
            const s = settingsMap.get(r.creator_id);
            const open = r.status === "requested" || r.status === "approved";
            return (
              <li key={r.id} className="flex flex-col gap-3 rounded-panel border border-rule bg-sheet p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-xl font-semibold tabular-nums">{formatMoney(r.amount_minor, r.currency)}</p>
                    <p className="text-sm">
                      <TextLink href={`/admin/users/${r.creator_id}`}>{personLabel(people.get(r.creator_id))}</TextLink>
                    </p>
                    <p className="text-sm text-graphite">Requested {formatDateTime(r.requested_at)}</p>
                  </div>
                  <StatusBadge value={r.status} />
                </div>
                <p className="text-sm">
                  Send to:{" "}
                  {r.payout_method === "paypal"
                    ? `PayPal ${s?.paypal_email ?? "(no PayPal email on file)"}`
                    : `Bank transfer (manual)${s?.country_code ? `, ${s.country_code}` : ""}`}
                  {s && !s.verified && <span className="ml-2 font-medium text-warning">Details not verified</span>}
                </p>
                {(r.reference || r.admin_notes || r.processed_at) && (
                  <p className="text-sm text-graphite">
                    {r.reference && <>Reference {r.reference}. </>}
                    {r.admin_notes && <>Note: {r.admin_notes}. </>}
                    {r.processed_at && <>Last processed {formatDateTime(r.processed_at)} by {personLabel(people.get(r.processed_by ?? ""), "an admin")}.</>}
                  </p>
                )}
                {open && (
                  <div className="flex flex-wrap gap-2">
                    {r.status === "requested" && (
                      <ConfirmAction
                        action={updatePayoutAction}
                        hidden={{ id: r.id, to: "approved" }}
                        triggerLabel="Approve"
                        triggerVariant="outline"
                        title="Approve this payout?"
                        description="Marks it as approved so the team knows to send it. No money moves yet."
                        confirmLabel="Approve payout"
                        confirmVariant="ink"
                      >
                        <TextAreaField name="notes" label="Note (optional)" maxLength={2000} className="min-h-20" />
                      </ConfirmAction>
                    )}
                    <ConfirmAction
                      action={updatePayoutAction}
                      hidden={{ id: r.id, to: "paid" }}
                      triggerLabel="Mark paid"
                      triggerVariant="ink"
                      title={`Mark ${formatMoney(r.amount_minor, r.currency)} as paid`}
                      description="Only do this after the money has been sent. The creator sees the reference."
                      confirmLabel="Mark as paid"
                      confirmVariant="primary"
                    >
                      <TextField name="reference" label="PayPal transaction id or bank reference" required minLength={3} maxLength={200} />
                      <TextAreaField name="notes" label="Note (optional)" maxLength={2000} className="min-h-20" />
                    </ConfirmAction>
                    <ConfirmAction
                      action={updatePayoutAction}
                      hidden={{ id: r.id, to: "rejected" }}
                      triggerLabel="Reject"
                      title="Reject this payout?"
                      description="The amount returns to the creator's withdrawable balance."
                      confirmLabel="Reject payout"
                    >
                      <TextAreaField name="notes" label="Reason (shared with the creator)" required minLength={5} maxLength={2000} />
                    </ConfirmAction>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {!error && <Pagination basePath="/admin/payouts" params={{ status }} page={page} total={count ?? 0} />}
    </>
  );
}
