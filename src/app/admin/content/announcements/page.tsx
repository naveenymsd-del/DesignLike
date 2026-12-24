import type { Metadata } from "next";
import { DashHeader } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState, Notice } from "@/components/ui/notice";
import type { AnnouncementRow } from "@/types/database";
import { deleteAnnouncementAction } from "@/features/admin/actions/content";
import { adminPage, pageFrom, rangeFor } from "@/features/admin/server";
import { formatDateTime, statusLabel } from "@/features/admin/types";
import { AnnouncementForm } from "@/features/admin/ui/content-forms";
import { ConfirmAction } from "@/features/admin/ui/form";
import { Pagination, QueryError, Section, TextLink } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Announcements" };

export default async function AnnouncementsPage({ searchParams }: PageProps<"/admin/content/announcements">) {
  const { db } = await adminPage("/admin/content/announcements");
  const sp = await searchParams;
  const page = pageFrom(sp.page);
  const [from, to] = rangeFor(page);
  const { data, count, error } = await db.from("announcements").select("*", { count: "exact" }).order("created_at", { ascending: false }).range(from, to);
  const rows = (data ?? []) as AnnouncementRow[];
  return (
    <>
      <DashHeader title="Announcements" actions={<LinkButton href="/admin/content" variant="outline" size="sm">Back to content</LinkButton>} />
      <Notice tone="warning" title="Not shown on the site yet" className="mb-6">
        Announcements are stored and publicly readable while active, but no public component renders them yet. They need wiring into the site header before visitors see them.
      </Notice>
      <div className="flex flex-col gap-6">
        <Section title="Create an announcement">
          <AnnouncementForm />
        </Section>
        {error ? (
          <QueryError what="announcements" />
        ) : rows.length === 0 ? (
          <EmptyState title="No announcements" body="Create one above." />
        ) : (
          <ul className="flex flex-col gap-3">
            {rows.map((a) => (
              <li key={a.id} className="flex flex-col gap-3 rounded-panel border border-rule bg-sheet p-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="flex flex-wrap items-center gap-2">
                    <Badge tone={a.active ? "success" : "neutral"}>{a.active ? "Active" : "Off"}</Badge>
                    <Badge tone={a.tone === "warning" ? "warning" : a.tone === "promo" ? "premium" : "cobalt"}>{statusLabel(a.tone)}</Badge>
                  </p>
                  <p className="mt-2">
                    <TextLink href={`/admin/content/announcements/${a.id}`}>{a.message}</TextLink>
                  </p>
                  <p className="text-sm text-graphite">
                    {a.starts_at || a.ends_at ? `From ${formatDateTime(a.starts_at)} to ${formatDateTime(a.ends_at)}` : "No schedule"}
                  </p>
                </div>
                <ConfirmAction
                  action={deleteAnnouncementAction}
                  hidden={{ id: a.id }}
                  triggerLabel="Delete"
                  triggerVariant="ghost"
                  title="Delete this announcement?"
                  description="This can't be undone. Turn it off instead if you may reuse it."
                  confirmLabel="Delete announcement"
                />
              </li>
            ))}
          </ul>
        )}
        {!error && <Pagination basePath="/admin/content/announcements" params={{}} page={page} total={count ?? 0} />}
      </div>
    </>
  );
}
