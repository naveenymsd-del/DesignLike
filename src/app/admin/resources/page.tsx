import type { Metadata } from "next";
import { DashHeader, DataTable } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { EmptyState, Notice } from "@/components/ui/notice";
import { Badge, TierBadge } from "@/components/ui/badge";
import { RESOURCE_TYPES, RESOURCE_TYPE_LABELS } from "@/types/catalog";
import { adminPage, firstParam, oneOf, pageFrom, rangeFor, sanitizeSearch, zId } from "@/features/admin/server";
import { RESOURCE_STATUSES, formatDay, formatMoney, statusLabel } from "@/features/admin/types";
import { FilterBar, Pagination, QueryError, StatusBadge, TextLink } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Resources" };

interface Row {
  id: string;
  slug: string;
  title: string;
  resource_type: string;
  status: string;
  tier: "free" | "premium";
  price_minor: number;
  is_featured: boolean;
  creator_name: string | null;
  creator_id: string | null;
  updated_at: string;
  categories: { name: string } | null;
}

export default async function AdminResourcesPage({ searchParams }: PageProps<"/admin/resources">) {
  const { db } = await adminPage("/admin/resources");
  const sp = await searchParams;
  const q = sanitizeSearch(firstParam(sp.q));
  const status = oneOf(RESOURCE_STATUSES, sp.status);
  const type = oneOf(RESOURCE_TYPES, sp.type);
  const tier = oneOf(["free", "premium"] as const, sp.tier);
  const featured = firstParam(sp.featured) === "yes" ? "yes" : undefined;
  const ownerParam = firstParam(sp.owner);
  const owner = ownerParam && zId.safeParse(ownerParam).success ? ownerParam : undefined;
  const page = pageFrom(sp.page);
  const [from, to] = rangeFor(page);

  let query = db
    .from("resources")
    .select("id, slug, title, resource_type, status, tier, price_minor, is_featured, creator_name, creator_id, updated_at, categories(name)", { count: "exact" })
    .order("updated_at", { ascending: false })
    .range(from, to);
  if (q) query = query.or(`title.ilike.%${q}%,slug.ilike.%${q}%`);
  if (status) query = query.eq("status", status);
  if (type) query = query.eq("resource_type", type);
  if (tier) query = query.eq("tier", tier);
  if (featured) query = query.eq("is_featured", true);
  if (owner) query = query.eq("creator_id", owner);
  const { data, count, error } = await query;
  const rows = (data ?? []) as unknown as Row[];

  return (
    <>
      <DashHeader
        title="Resources"
        intro="Every resource in the database, in any status."
        actions={<LinkButton href="/admin/resources/new" variant="ink" size="sm">Create resource</LinkButton>}
      />
      <Notice tone="info" title="Studio resources come from the repository" className="mb-6">
        DesignLike Studio items are defined in <code className="font-mono text-[0.85em]">src/content</code> and seeded into the database. Editing a row here
        overrides what the site shows, but re-running the seed resets studio items to the repository values.
      </Notice>
      {owner && (
        <p className="mb-4 text-sm text-graphite">
          Showing resources owned by one creator. <TextLink href="/admin/resources">Show all owners</TextLink>
        </p>
      )}
      <FilterBar
        action="/admin/resources"
        hidden={{ owner }}
        fields={[
          { kind: "search", name: "q", label: "Search", value: q, placeholder: "Title or slug" },
          { kind: "select", name: "status", label: "Status", value: status, options: RESOURCE_STATUSES.map((s) => ({ value: s, label: statusLabel(s) })) },
          { kind: "select", name: "type", label: "Type", value: type, options: RESOURCE_TYPES.map((t) => ({ value: t, label: RESOURCE_TYPE_LABELS[t] })) },
          { kind: "select", name: "tier", label: "Tier", value: tier, options: [{ value: "free", label: "Free" }, { value: "premium", label: "Premium" }] },
          { kind: "select", name: "featured", label: "Featured", value: featured, options: [{ value: "yes", label: "Featured only" }] },
        ]}
      />
      {error ? (
        <QueryError what="resources" />
      ) : rows.length === 0 ? (
        <EmptyState title="No resources match" body="Change or clear the filters, or create a resource." />
      ) : (
        <DataTable caption="Resources">
          <thead>
            <tr>
              <th scope="col">Title</th>
              <th scope="col">Type</th>
              <th scope="col">Status</th>
              <th scope="col">Price</th>
              <th scope="col">Category</th>
              <th scope="col">Creator</th>
              <th scope="col">Updated</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <TextLink href={`/admin/resources/${r.id}`}>{r.title}</TextLink>
                  <p className="flex items-center gap-2 text-xs text-graphite">{r.slug}{r.is_featured && <Badge tone="cobalt">Featured</Badge>}</p>
                </td>
                <td>{RESOURCE_TYPE_LABELS[r.resource_type as keyof typeof RESOURCE_TYPE_LABELS] ?? r.resource_type}</td>
                <td><StatusBadge value={r.status} /></td>
                <td>
                  <span className="flex items-center gap-2">
                    <TierBadge tier={r.tier} />
                    {r.tier === "premium" && <span className="tabular-nums">{formatMoney(r.price_minor)}</span>}
                  </span>
                </td>
                <td>{r.categories?.name ?? "—"}</td>
                <td>{r.creator_name ?? (r.creator_id ? <TextLink href={`/admin/users/${r.creator_id}`}>Creator account</TextLink> : "—")}</td>
                <td className="whitespace-nowrap">{formatDay(r.updated_at)}</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
      {!error && <Pagination basePath="/admin/resources" params={{ q, status, type, tier, featured, owner }} page={page} total={count ?? 0} />}
    </>
  );
}
