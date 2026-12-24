import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { DashHeader, DataTable } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { EmptyState, Notice } from "@/components/ui/notice";
import { Badge, TierBadge } from "@/components/ui/badge";
import { creatorDb, fail } from "@/features/creator/queries";
import { EDITABLE_STATUSES, RESOURCE_STATUS, formatMinor } from "@/features/creator/constants";
import { RESOURCE_TYPE_LABELS, type ResourceType } from "@/types/catalog";
import { formatDate } from "@/lib/utils";
import type { DbTier, ResourceStatus } from "@/types/database";

export const metadata: Metadata = { title: "Resources" };

interface Row {
  id: string;
  title: string;
  slug: string;
  resource_type: ResourceType;
  status: ResourceStatus;
  tier: DbTier;
  price_minor: number;
  currency: string;
  review_notes: string | null;
  updated_at: string;
}

export default async function CreatorResources({ searchParams }: PageProps<"/creator/resources">) {
  const user = await requireRole("creator", "/creator/resources");
  const sp = await searchParams;
  const db = await creatorDb();
  const { data, error } = await db
    .from("resources")
    .select("id, title, slug, resource_type, status, tier, price_minor, currency, review_notes, updated_at")
    .eq("creator_id", user.id)
    .order("updated_at", { ascending: false })
    .returns<Row[]>();
  if (error) fail("your resources", error);
  const rows = data ?? [];

  return (
    <div className="flex flex-col gap-8">
      <DashHeader
        title="Resources"
        intro="Everything you've drafted or submitted. You can edit drafts, resources in review and ones where we've asked for changes."
        actions={
          <LinkButton href="/creator/submit" variant="ink">
            Submit a resource
          </LinkButton>
        }
      />
      {sp.submitted === "1" && (
        <div aria-live="polite">
          <Notice tone="success" title="Submitted for review">
            A member of our team will review it. You&apos;ll get a notification when there&apos;s a decision.
          </Notice>
        </div>
      )}

      {rows.length === 0 ? (
        <EmptyState
          title="No resources yet"
          body="Start a draft with the title, description and price, then upload a preview and the files buyers will download."
          action={
            <LinkButton href="/creator/submit" variant="outline">
              Start a draft
            </LinkButton>
          }
        />
      ) : (
        <DataTable caption="Your resources">
          <thead>
            <tr>
              <th scope="col">Resource</th>
              <th scope="col">Status</th>
              <th scope="col">Price</th>
              <th scope="col">Updated</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const editable = EDITABLE_STATUSES.includes(r.status);
              return (
                <tr key={r.id} className="align-top">
                  <td>
                    <p className="font-medium text-ink">{r.title}</p>
                    <p className="text-xs text-graphite">{RESOURCE_TYPE_LABELS[r.resource_type] ?? r.resource_type}</p>
                    {r.review_notes && (
                      <div className="mt-2 max-w-md rounded-control bg-sheet-2 p-3 text-xs text-ink-2">
                        <p className="font-medium text-ink">Reviewer notes</p>
                        <p className="mt-1 whitespace-pre-line">{r.review_notes}</p>
                      </div>
                    )}
                  </td>
                  <td>
                    <Badge tone={RESOURCE_STATUS[r.status].tone}>{RESOURCE_STATUS[r.status].label}</Badge>
                  </td>
                  <td className="whitespace-nowrap">
                    {r.tier === "premium" ? formatMinor(r.price_minor, r.currency) : <TierBadge tier="free" />}
                  </td>
                  <td className="whitespace-nowrap text-graphite">{formatDate(r.updated_at)}</td>
                  <td className="whitespace-nowrap text-right">
                    {editable ? (
                      <Link href={`/creator/resources/${r.id}/edit`} className="text-cobalt underline-offset-4 hover:underline">
                        Edit <span className="sr-only">{r.title}</span>
                      </Link>
                    ) : r.status === "published" ? (
                      <Link href={`/resources/${r.slug}`} className="text-cobalt underline-offset-4 hover:underline">
                        View <span className="sr-only">{r.title}</span>
                      </Link>
                    ) : (
                      <span className="text-xs text-graphite">Locked</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      )}
      <p className="text-sm text-graphite">
        Need to change a published, rejected or archived resource?{" "}
        <Link href="/creator/support" className="text-cobalt underline-offset-4 hover:underline">
          Open a support request
        </Link>
        .
      </p>
    </div>
  );
}
