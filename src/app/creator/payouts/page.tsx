import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/session";
import { DashHeader, DataTable, Stat } from "@/components/dashboard/shell";
import { EmptyState, Notice } from "@/components/ui/notice";
import { Badge } from "@/components/ui/badge";
import { creatorDb, fail, getAvailableBalance } from "@/features/creator/queries";
import { PAYOUT_STATUS, formatMinor } from "@/features/creator/constants";
import { PayoutRequestForm, PayoutSettingsForm } from "@/features/creator/payout-forms";
import { Section } from "@/features/creator/form-bits";
import { formatDate } from "@/lib/utils";
import type { PayoutMethod, PayoutRequestStatus } from "@/types/database";

export const metadata: Metadata = { title: "Payouts" };

interface Settings {
  payout_method: PayoutMethod;
  paypal_email: string | null;
  country_code: string | null;
  verified: boolean;
  verified_at: string | null;
}

interface RequestRow {
  id: string;
  amount_minor: number;
  currency: string;
  payout_method: PayoutMethod;
  status: PayoutRequestStatus;
  reference: string | null;
  requested_at: string;
  processed_at: string | null;
}

const METHOD_LABEL: Record<PayoutMethod, string> = { paypal: "PayPal", bank_manual: "Bank transfer" };

export default async function CreatorPayouts() {
  const user = await requireRole("creator", "/creator/payouts");
  const db = await creatorDb();
  const [settings, requests, balance] = await Promise.all([
    db.from("payout_settings").select("payout_method, paypal_email, country_code, verified, verified_at").eq("creator_id", user.id).maybeSingle<Settings>(),
    db
      .from("payout_requests")
      .select("id, amount_minor, currency, payout_method, status, reference, requested_at, processed_at")
      .eq("creator_id", user.id)
      .order("requested_at", { ascending: false })
      .limit(100)
      .returns<RequestRow[]>(),
    getAvailableBalance(db, user.id),
  ]);
  if (settings.error) fail("your payout details", settings.error);
  if (requests.error) fail("your payout requests", requests.error);

  const s = settings.data;
  const rows = requests.data ?? [];
  const open = rows.filter((r) => r.status === "requested" || r.status === "approved");

  return (
    <div className="flex flex-col gap-10">
      <DashHeader
        title="Payouts"
        intro="Payouts are reviewed and sent manually by our team once your payout details and identity are verified. They aren't automatic."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Available to pay out" value={balance === null ? "Unavailable" : formatMinor(balance)} hint="Cleared earnings minus payout requests" />
        <Stat label="Requests in progress" value={open.length} hint={open.length ? formatMinor(open.reduce((t, r) => t + r.amount_minor, 0)) : undefined} />
        <Stat
          label="Payout details"
          value={!s ? "Not set" : s.verified ? "Verified" : "Awaiting check"}
          hint={s?.verified && s.verified_at ? `Verified ${formatDate(s.verified_at)}` : undefined}
        />
      </div>

      <Section
        title="Payout details"
        intro="Changing your method, PayPal email or country sends your details back for verification before the next payout."
      >
        {s && !s.verified && (
          <Notice tone="info" title="Waiting for verification">
            Our team checks new payout details, your country&apos;s eligibility and your identity. We&apos;ll contact you by email if we need anything.
          </Notice>
        )}
        <div className="rounded-panel border border-rule bg-sheet p-6">
          <PayoutSettingsForm
            initial={{ method: s?.payout_method ?? "paypal", paypalEmail: s?.paypal_email ?? "", countryCode: s?.country_code ?? "" }}
          />
        </div>
      </Section>

      <Section title="Request a payout" intro="There's no automatic schedule. Request what you'd like paid; we review each request and send it by your chosen method.">
        {balance === null ? (
          <Notice tone="danger" title="Your balance couldn't be loaded">
            Reload the page. If it keeps happening, contact support.
          </Notice>
        ) : !s ? (
          <Notice tone="info" title="Add payout details first">
            Save your payout details above. Once our team has verified them you can request a payout.
          </Notice>
        ) : !s.verified ? (
          <Notice tone="info" title="Your payout details aren't verified yet">
            You can request a payout as soon as they are.
          </Notice>
        ) : balance <= 0 ? (
          <Notice tone="info" title="Nothing to pay out yet">
            Earnings become available once they clear the holding period.
          </Notice>
        ) : (
          <div className="rounded-panel border border-rule bg-sheet p-6">
            <PayoutRequestForm availableMinor={balance} />
          </div>
        )}
      </Section>

      <Section title="Payout history">
        {rows.length === 0 ? (
          <EmptyState title="No payout requests yet" body="Requests you make appear here with their status and payment reference once sent." />
        ) : (
          <DataTable caption="Payout requests">
            <thead>
              <tr>
                <th scope="col">Requested</th>
                <th scope="col">Amount</th>
                <th scope="col">Method</th>
                <th scope="col">Status</th>
                <th scope="col">Reference</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="whitespace-nowrap text-graphite">{formatDate(r.requested_at)}</td>
                  <td className="tabular-nums">{formatMinor(r.amount_minor, r.currency)}</td>
                  <td>{METHOD_LABEL[r.payout_method]}</td>
                  <td>
                    <Badge tone={PAYOUT_STATUS[r.status].tone}>{PAYOUT_STATUS[r.status].label}</Badge>
                    {r.processed_at && <p className="mt-1 text-xs text-graphite">{formatDate(r.processed_at)}</p>}
                  </td>
                  <td className="break-all text-graphite">{r.reference ?? "None yet"}</td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
