import type { Metadata } from "next";
import { DashHeader, DataTable } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/notice";
import { Badge } from "@/components/ui/badge";
import type { PayoutSettingsRow } from "@/types/database";
import { setPayoutVerifiedAction } from "@/features/admin/actions/commerce";
import { adminPage, oneOf, pageFrom, personLabel, profilesById, rangeFor } from "@/features/admin/server";
import { formatDateTime } from "@/features/admin/types";
import { ConfirmAction } from "@/features/admin/ui/form";
import { FilterBar, Pagination, QueryError, TextLink } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Payout details" };

export default async function PayoutAccountsPage({ searchParams }: PageProps<"/admin/payouts/accounts">) {
  const { db } = await adminPage("/admin/payouts/accounts");
  const sp = await searchParams;
  const verified = oneOf(["yes", "no"] as const, sp.verified) ?? (sp.verified === undefined ? "no" : undefined);
  const page = pageFrom(sp.page);
  const [from, to] = rangeFor(page);
  let query = db.from("payout_settings").select("*", { count: "exact" }).order("updated_at", { ascending: false }).range(from, to);
  if (verified) query = query.eq("verified", verified === "yes");
  const { data, count, error } = await query;
  const rows = (data ?? []) as PayoutSettingsRow[];
  const people = await profilesById(db, rows.flatMap((r) => [r.creator_id, r.verified_by]));

  return (
    <>
      <DashHeader
        title="Payout details"
        intro="Creators can only request payouts once their destination is verified. Changing the destination resets verification automatically."
        actions={<LinkButton href="/admin/payouts" variant="outline" size="sm">Back to payouts</LinkButton>}
      />
      <FilterBar
        action="/admin/payouts/accounts"
        fields={[{ kind: "select", name: "verified", label: "Verification", value: verified, options: [{ value: "no", label: "Not verified" }, { value: "yes", label: "Verified" }] }]}
      />
      {error ? (
        <QueryError what="payout details" />
      ) : rows.length === 0 ? (
        <EmptyState title="Nothing here" body="Creators add payout details from their studio." />
      ) : (
        <DataTable caption="Creator payout details">
          <thead>
            <tr>
              <th scope="col">Creator</th>
              <th scope="col">Method</th>
              <th scope="col">Destination</th>
              <th scope="col">Status</th>
              <th scope="col"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.creator_id}>
                <td><TextLink href={`/admin/users/${s.creator_id}`}>{personLabel(people.get(s.creator_id))}</TextLink></td>
                <td>{s.payout_method === "paypal" ? "PayPal" : "Bank (manual)"}</td>
                <td className="break-all">{s.payout_method === "paypal" ? (s.paypal_email ?? "—") : `Country ${s.country_code ?? "not set"}`}</td>
                <td>
                  <Badge tone={s.verified ? "success" : "warning"}>{s.verified ? "Verified" : "Not verified"}</Badge>
                  {s.verified && <p className="text-xs text-graphite">{formatDateTime(s.verified_at)} by {personLabel(people.get(s.verified_by ?? ""), "an admin")}</p>}
                </td>
                <td>
                  {s.verified ? (
                    <ConfirmAction
                      action={setPayoutVerifiedAction}
                      hidden={{ creatorId: s.creator_id, verified: "false" }}
                      triggerLabel="Remove verification"
                      title="Remove verification?"
                      description="The creator can't request payouts until the details are verified again."
                      confirmLabel="Remove verification"
                    />
                  ) : (
                    <ConfirmAction
                      action={setPayoutVerifiedAction}
                      hidden={{ creatorId: s.creator_id, verified: "true" }}
                      triggerLabel="Verify"
                      triggerVariant="ink"
                      title="Verify these payout details?"
                      description="Confirm you've checked that the destination belongs to this creator (for example with a small test payment or ID check)."
                      confirmLabel="Mark verified"
                      confirmVariant="primary"
                    />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
      {!error && <Pagination basePath="/admin/payouts/accounts" params={{ verified }} page={page} total={count ?? 0} />}
    </>
  );
}
