import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { DashHeader, Stat } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { EmptyState, Notice } from "@/components/ui/notice";
import { Badge } from "@/components/ui/badge";
import { creatorDb, fail, getAvailableBalance } from "@/features/creator/queries";
import { RESOURCE_STATUS, formatMinor } from "@/features/creator/constants";
import { formatDate } from "@/lib/utils";
import type { ResourceStatus } from "@/types/database";

export const metadata: Metadata = { title: "Overview" };

interface ResourceSummary {
  id: string;
  title: string;
  slug: string;
  status: ResourceStatus;
  review_notes: string | null;
  updated_at: string;
  published_at: string | null;
}

export default async function CreatorOverview() {
  const user = await requireRole("creator", "/creator");
  const db = await creatorDb();

  const [resources, sales, pending, balance] = await Promise.all([
    db
      .from("resources")
      .select("id, title, slug, status, review_notes, updated_at, published_at")
      .eq("creator_id", user.id)
      .order("updated_at", { ascending: false })
      .returns<ResourceSummary[]>(),
    db.from("creator_earnings").select("id", { count: "exact", head: true }).eq("creator_id", user.id).neq("status", "reversed"),
    db.from("creator_earnings").select("net_minor").eq("creator_id", user.id).eq("status", "pending").returns<{ net_minor: number }[]>(),
    getAvailableBalance(db, user.id),
  ]);
  if (resources.error) fail("your resources", resources.error);
  if (sales.error) fail("your sales", sales.error);
  if (pending.error) fail("your earnings", pending.error);

  const rows = resources.data ?? [];
  const count = (s: ResourceStatus) => rows.filter((r) => r.status === s).length;
  const pendingMinor = (pending.data ?? []).reduce((sum, e) => sum + e.net_minor, 0);
  const decisions = rows.filter((r) => r.status === "changes_requested" || r.status === "rejected" || r.status === "published").slice(0, 5);
  const name = user.displayName ?? user.username ?? "there";

  return (
    <div className="flex flex-col gap-10">
      <DashHeader
        title={`Hi, ${name}`}
        intro="Your submissions, sales and payouts. Every resource is reviewed by a person before it's published."
        actions={
          <LinkButton href="/creator/submit" variant="ink">
            Submit a resource
          </LinkButton>
        }
      />

      {!user.username && (
        <Notice tone="warning" title="Set a username before you submit">
          <p>
            Your username is your public creator page address and the byline on your resources.{" "}
            <Link href="/creator/profile" className="underline">
              Add it in your profile
            </Link>
            .
          </p>
        </Notice>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Published" value={count("published")} />
        <Stat label="In review" value={count("pending_review")} hint={count("changes_requested") ? `${count("changes_requested")} need changes` : undefined} />
        <Stat label="Sales" value={sales.count ?? 0} hint="Paid order lines, excluding reversals" />
        <Stat
          label="Available to pay out"
          value={balance === null ? "Unavailable" : formatMinor(balance)}
          hint={pendingMinor > 0 ? `${formatMinor(pendingMinor)} still clearing` : "Cleared earnings minus payout requests"}
        />
      </div>

      <section className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-xl font-semibold">Recent moderation decisions</h2>
          <Link href="/creator/resources" className="text-sm text-cobalt underline-offset-4 hover:underline">
            All resources
          </Link>
        </div>
        {decisions.length === 0 ? (
          <EmptyState
            title={rows.length === 0 ? "Nothing submitted yet" : "No decisions yet"}
            body={
              rows.length === 0
                ? "Submit your first resource. You'll see review decisions and any notes from our team here."
                : "When a reviewer publishes your work, asks for changes or declines it, you'll see it here with their notes."
            }
            action={
              rows.length === 0 ? (
                <LinkButton href="/creator/submit" variant="outline">
                  Submit a resource
                </LinkButton>
              ) : undefined
            }
          />
        ) : (
          <ul className="flex flex-col divide-y divide-rule-soft rounded-panel border border-rule bg-sheet">
            {decisions.map((r) => (
              <li key={r.id} className="flex flex-col gap-2 p-5 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0">
                  <p className="font-medium">{r.title}</p>
                  {r.review_notes && <p className="mt-1 max-w-prose whitespace-pre-line text-sm text-ink-2">{r.review_notes}</p>}
                  <p className="mt-1 text-xs text-graphite">Updated {formatDate(r.published_at ?? r.updated_at)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <Badge tone={RESOURCE_STATUS[r.status].tone}>{RESOURCE_STATUS[r.status].label}</Badge>
                  {r.status === "changes_requested" && (
                    <Link href={`/creator/resources/${r.id}/edit`} className="text-sm text-cobalt underline-offset-4 hover:underline">
                      Make changes
                    </Link>
                  )}
                  {r.status === "published" && (
                    <Link href={`/resources/${r.slug}`} className="text-sm text-cobalt underline-offset-4 hover:underline">
                      View listing
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
