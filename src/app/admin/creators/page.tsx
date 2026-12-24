import type { Metadata } from "next";
import { DashHeader, DataTable } from "@/components/dashboard/shell";
import { EmptyState } from "@/components/ui/notice";
import { Badge } from "@/components/ui/badge";
import type { ProfileRow } from "@/types/database";
import { adminPage, firstParam, pageFrom, rangeFor, readAll, sanitizeSearch } from "@/features/admin/server";
import { formatMoney } from "@/features/admin/types";
import { FilterBar, Pagination, QueryError, StatusBadge, TextLink } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Creators" };

interface Earning {
  creator_id: string;
  net_minor: number;
  gross_minor: number;
  status: "pending" | "available" | "paid" | "reversed";
  currency: string;
}

export default async function CreatorsPage({ searchParams }: PageProps<"/admin/creators">) {
  const { db } = await adminPage("/admin/creators");
  const sp = await searchParams;
  const q = sanitizeSearch(firstParam(sp.q));
  const page = pageFrom(sp.page);
  const [from, to] = rangeFor(page);

  let query = db
    .from("profiles")
    .select("id, email, display_name, username, role, status, created_at", { count: "exact" })
    .eq("role", "creator")
    .order("created_at", { ascending: false })
    .range(from, to);
  if (q) query = query.or(`email.ilike.%${q}%,display_name.ilike.%${q}%,username.ilike.%${q}%`);
  const { data, count, error } = await query;
  const creators = (data ?? []) as ProfileRow[];
  const ids = creators.map((c) => c.id);

  let earnings: Earning[] = [];
  let earningsFailed = false;
  const settings = new Map<string, { verified: boolean; payout_method: string }>();
  const balances = new Map<string, number | null>();
  const resourceCounts = new Map<string, number>();
  if (ids.length) {
    try {
      earnings = await readAll<Earning>((f, t) =>
        db.from("creator_earnings").select("creator_id, net_minor, gross_minor, status, currency").in("creator_id", ids).eq("currency", "USD").order("id").range(f, t),
      );
    } catch {
      earningsFailed = true;
    }
    const [{ data: ps }, { data: res }] = await Promise.all([
      db.from("payout_settings").select("creator_id, verified, payout_method").in("creator_id", ids),
      db.from("resources").select("creator_id").in("creator_id", ids).eq("status", "published").limit(5000),
    ]);
    for (const s of (ps ?? []) as { creator_id: string; verified: boolean; payout_method: string }[]) settings.set(s.creator_id, s);
    for (const r of (res ?? []) as { creator_id: string }[]) resourceCounts.set(r.creator_id, (resourceCounts.get(r.creator_id) ?? 0) + 1);
    await Promise.all(
      ids.map(async (id) => {
        const { data: bal, error: balError } = await db.rpc("creator_available_balance", { p_creator_id: id, p_currency: "USD" });
        balances.set(id, balError ? null : Number(bal));
      }),
    );
  }

  const totals = new Map<string, { gross: number; pending: number; available: number; paid: number; reversed: number }>();
  for (const e of earnings) {
    const t = totals.get(e.creator_id) ?? { gross: 0, pending: 0, available: 0, paid: 0, reversed: 0 };
    if (e.status !== "reversed") t.gross += e.gross_minor;
    t[e.status] += e.net_minor;
    totals.set(e.creator_id, t);
  }

  return (
    <>
      <DashHeader title="Creators" intro="Creator accounts with lifetime earnings in USD. Net amounts are after the platform share and payment fees." />
      <FilterBar action="/admin/creators" fields={[{ kind: "search", name: "q", label: "Search", value: q, placeholder: "Email or name" }]} />
      {earningsFailed && <div className="mb-4"><QueryError what="creator earnings" /></div>}
      {error ? (
        <QueryError what="creators" />
      ) : creators.length === 0 ? (
        <EmptyState title="No creators yet" body="Approve a creator application, or change a user's role, to add creators." />
      ) : (
        <DataTable caption="Creators and earnings">
          <thead>
            <tr>
              <th scope="col">Creator</th>
              <th scope="col">Published</th>
              <th scope="col">Gross sales</th>
              <th scope="col">Net pending</th>
              <th scope="col">Net cleared</th>
              <th scope="col">Withdrawable</th>
              <th scope="col">Payout details</th>
            </tr>
          </thead>
          <tbody>
            {creators.map((c) => {
              const t = totals.get(c.id);
              const s = settings.get(c.id);
              const bal = balances.get(c.id);
              return (
                <tr key={c.id}>
                  <td>
                    <TextLink href={`/admin/users/${c.id}`}>{c.display_name || c.email || "Unnamed creator"}</TextLink>
                    <p className="flex items-center gap-2 text-xs text-graphite">
                      {c.email}
                      {c.status !== "active" && <StatusBadge value={c.status} />}
                    </p>
                  </td>
                  <td className="tabular-nums">
                    <TextLink href={`/admin/resources?owner=${c.id}`}>{String(resourceCounts.get(c.id) ?? 0)}</TextLink>
                  </td>
                  <td className="tabular-nums">{formatMoney(t?.gross ?? 0)}</td>
                  <td className="tabular-nums">{formatMoney(t?.pending ?? 0)}</td>
                  <td className="tabular-nums">{formatMoney((t?.available ?? 0) + (t?.paid ?? 0))}</td>
                  <td className="tabular-nums">{bal === null || bal === undefined ? "—" : formatMoney(bal)}</td>
                  <td>
                    {s ? (
                      <Badge tone={s.verified ? "success" : "warning"}>{s.verified ? "Verified" : "Not verified"}</Badge>
                    ) : (
                      <span className="text-graphite">Not added</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      )}
      {!error && <Pagination basePath="/admin/creators" params={{ q }} page={page} total={count ?? 0} />}
      <p className="mt-4 text-sm text-graphite">
        Withdrawable = cleared earnings minus payout requests that weren&apos;t rejected (the same calculation creators see). Process requests under <TextLink href="/admin/payouts">Payouts</TextLink>.
      </p>
    </>
  );
}
