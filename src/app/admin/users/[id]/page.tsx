import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashHeader, DataTable } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import type { ProfileRow } from "@/types/database";
import { changeAccountStatusAction, changeRoleAction } from "@/features/admin/actions/people";
import { adminPage, zId } from "@/features/admin/server";
import { ROLES, formatDateTime, formatDay, formatMoney, shortId, statusLabel } from "@/features/admin/types";
import { ConfirmAction, SelectField, TextAreaField } from "@/features/admin/ui/form";
import { DefinitionList, Section, StatusBadge, TextLink } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "User" };

interface OrderLite {
  id: string;
  status: string;
  total_minor: number;
  currency: string;
  created_at: string;
}
interface PurchaseLite {
  id: string;
  status: string;
  purchased_at: string;
  order_id: string | null;
  resources: { id: string; title: string } | null;
}

export default async function UserDetailPage({ params }: PageProps<"/admin/users/[id]">) {
  const { id } = await params;
  const { db, user: me } = await adminPage(`/admin/users/${id}`);
  if (!zId.safeParse(id).success) notFound();

  const [{ data: profile }, { data: orders }, { data: purchases }, { count: ticketCount }, { count: resourceCount }] = await Promise.all([
    db.from("profiles").select("*").eq("id", id).maybeSingle(),
    db.from("orders").select("id, status, total_minor, currency, created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(50),
    db.from("purchases").select("id, status, purchased_at, order_id, resources(id, title)").eq("user_id", id).order("purchased_at", { ascending: false }).limit(100),
    db.from("support_tickets").select("id", { count: "exact", head: true }).eq("user_id", id),
    db.from("resources").select("id", { count: "exact", head: true }).eq("creator_id", id),
  ]);
  if (!profile) notFound();
  const p = profile as ProfileRow;
  const self = p.id === me.id;
  const orderRows = (orders ?? []) as OrderLite[];
  const purchaseRows = (purchases ?? []) as unknown as PurchaseLite[];

  return (
    <>
      <DashHeader
        title={p.display_name || p.email || "User"}
        intro={p.email ?? undefined}
        actions={<LinkButton href="/admin/users" variant="outline" size="sm">Back to users</LinkButton>}
      />
      <div className="flex flex-col gap-6">
        <Section title="Account">
          <DefinitionList
            items={[
              { label: "Role", value: <StatusBadge value={p.role} /> },
              { label: "Status", value: <StatusBadge value={p.status} /> },
              { label: "Username", value: p.username ?? "—" },
              { label: "Joined", value: formatDateTime(p.created_at) },
              { label: "Support tickets", value: <TextLink href={`/admin/support?user=${p.id}`}>{String(ticketCount ?? 0)}</TextLink> },
              { label: "Resources owned", value: <TextLink href={`/admin/resources?owner=${p.id}`}>{String(resourceCount ?? 0)}</TextLink> },
              { label: "Audit trail", value: <TextLink href={`/admin/audit?entity=profile&entity_id=${p.id}`}>View entries</TextLink> },
              { label: "User id", value: <code className="font-mono text-xs">{p.id}</code> },
            ]}
          />
        </Section>

        <Section title="Access" intro="Role and status changes take effect on the user's next request and are written to the audit log.">
          {self ? (
            <Notice tone="info" title="This is your own account">
              Admins can&apos;t change their own role or status, so you can&apos;t lock yourself out. Ask another admin if this needs to change.
            </Notice>
          ) : (
            <div className="flex flex-wrap gap-3">
              <ConfirmAction
                action={changeRoleAction}
                hidden={{ userId: p.id }}
                triggerLabel="Change role"
                triggerVariant="outline"
                title="Change this user's role"
                description={
                  <>
                    <p>Customers can buy, creators can also submit resources, admins can do everything in this dashboard. Only promote people you trust to admin.</p>
                  </>
                }
                confirmLabel="Change role"
                confirmVariant="ink"
              >
                <SelectField name="role" label="New role" defaultValue={p.role} options={ROLES.map((r) => ({ value: r, label: statusLabel(r) }))} />
              </ConfirmAction>
              {p.status === "active" ? (
                <ConfirmAction
                  action={changeAccountStatusAction}
                  hidden={{ userId: p.id, status: "suspended" }}
                  triggerLabel="Suspend account"
                  title="Suspend this account?"
                  description="They are signed out of every dashboard and can't buy, download or post until reactivated. Purchases are kept."
                  confirmLabel="Suspend account"
                >
                  <TextAreaField name="reason" label="Reason (kept in the audit log)" required minLength={5} maxLength={500} className="min-h-20" />
                </ConfirmAction>
              ) : (
                <ConfirmAction
                  action={changeAccountStatusAction}
                  hidden={{ userId: p.id, status: "active" }}
                  triggerLabel="Reactivate account"
                  triggerVariant="ink"
                  title="Reactivate this account?"
                  description="They regain access to everything their role allows."
                  confirmLabel="Reactivate"
                  confirmVariant="primary"
                >
                  <TextAreaField name="reason" label="Note (optional)" maxLength={500} className="min-h-20" />
                </ConfirmAction>
              )}
            </div>
          )}
        </Section>

        <Section title="Orders" intro={orderRows.length === 50 ? "Showing the 50 most recent." : undefined}>
          {orderRows.length === 0 ? (
            <p className="text-sm text-graphite">No orders.</p>
          ) : (
            <DataTable caption="Orders">
              <thead>
                <tr>
                  <th scope="col">Order</th>
                  <th scope="col">Status</th>
                  <th scope="col">Total</th>
                  <th scope="col">Created</th>
                </tr>
              </thead>
              <tbody>
                {orderRows.map((o) => (
                  <tr key={o.id}>
                    <td><TextLink href={`/admin/orders/${o.id}`}>{shortId(o.id)}</TextLink></td>
                    <td><StatusBadge value={o.status} /></td>
                    <td className="tabular-nums">{formatMoney(o.total_minor, o.currency)}</td>
                    <td>{formatDay(o.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          )}
        </Section>

        <Section title="Purchases" intro="Entitlements. Revoked rows come from refunds or reversals.">
          {purchaseRows.length === 0 ? (
            <p className="text-sm text-graphite">No purchases.</p>
          ) : (
            <DataTable caption="Purchases">
              <thead>
                <tr>
                  <th scope="col">Resource</th>
                  <th scope="col">Status</th>
                  <th scope="col">Purchased</th>
                  <th scope="col">Order</th>
                </tr>
              </thead>
              <tbody>
                {purchaseRows.map((pu) => (
                  <tr key={pu.id}>
                    <td>{pu.resources ? <TextLink href={`/admin/resources/${pu.resources.id}`}>{pu.resources.title}</TextLink> : "Deleted resource"}</td>
                    <td><StatusBadge value={pu.status} /></td>
                    <td>{formatDay(pu.purchased_at)}</td>
                    <td>{pu.order_id ? <TextLink href={`/admin/orders/${pu.order_id}`}>{shortId(pu.order_id)}</TextLink> : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          )}
        </Section>
      </div>
    </>
  );
}
