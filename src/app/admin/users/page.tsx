import type { Metadata } from "next";
import { DashHeader, DataTable } from "@/components/dashboard/shell";
import { EmptyState } from "@/components/ui/notice";
import type { ProfileRow } from "@/types/database";
import { adminPage, firstParam, oneOf, pageFrom, rangeFor, sanitizeSearch } from "@/features/admin/server";
import { ROLES, formatDay, statusLabel } from "@/features/admin/types";
import { FilterBar, Pagination, QueryError, StatusBadge, TextLink } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage({ searchParams }: PageProps<"/admin/users">) {
  const { db, user } = await adminPage("/admin/users");
  const sp = await searchParams;
  const q = sanitizeSearch(firstParam(sp.q));
  const role = oneOf(ROLES, sp.role);
  const status = oneOf(["active", "suspended"] as const, sp.status);
  const page = pageFrom(sp.page);
  const [from, to] = rangeFor(page);

  let query = db
    .from("profiles")
    .select("id, email, display_name, username, role, status, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);
  if (q) query = query.or(`email.ilike.%${q}%,display_name.ilike.%${q}%,username.ilike.%${q}%`);
  if (role) query = query.eq("role", role);
  if (status) query = query.eq("status", status);
  const { data, count, error } = await query;
  const rows = (data ?? []) as ProfileRow[];

  return (
    <>
      <DashHeader title="Users" intro="Search accounts by email, display name or username. Open a user to change their role or suspend them." />
      <FilterBar
        action="/admin/users"
        fields={[
          { kind: "search", name: "q", label: "Search", value: q, placeholder: "Email or name" },
          { kind: "select", name: "role", label: "Role", value: role, options: ROLES.map((r) => ({ value: r, label: statusLabel(r) })) },
          { kind: "select", name: "status", label: "Status", value: status, options: [{ value: "active", label: "Active" }, { value: "suspended", label: "Suspended" }] },
        ]}
      />
      {error ? (
        <QueryError what="users" />
      ) : rows.length === 0 ? (
        <EmptyState title="No users match" body="Try a different email fragment or clear the filters." />
      ) : (
        <DataTable caption="Users">
          <thead>
            <tr>
              <th scope="col">User</th>
              <th scope="col">Role</th>
              <th scope="col">Status</th>
              <th scope="col">Joined</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>
                  <TextLink href={`/admin/users/${p.id}`}>{p.display_name || p.email || "Unnamed account"}</TextLink>
                  <p className="text-xs text-graphite">
                    {p.email ?? "No email"}
                    {p.id === user.id ? " (you)" : ""}
                  </p>
                </td>
                <td><StatusBadge value={p.role} /></td>
                <td><StatusBadge value={p.status} /></td>
                <td className="whitespace-nowrap">{formatDay(p.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
      {!error && <Pagination basePath="/admin/users" params={{ q, role, status }} page={page} total={count ?? 0} />}
    </>
  );
}
