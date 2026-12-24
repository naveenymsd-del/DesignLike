import type { Metadata } from "next";
import { DashHeader } from "@/components/dashboard/shell";
import { EmptyState } from "@/components/ui/notice";
import { Badge, TierBadge } from "@/components/ui/badge";
import { RESOURCE_TYPE_LABELS } from "@/types/catalog";
import { moderateResourceAction } from "@/features/admin/actions/resources";
import { adminPage, pageFrom, personLabel, profilesById, rangeFor, serviceDb } from "@/features/admin/server";
import { listSubmissionFiles, type SubmissionFile } from "@/features/admin/submissions";
import { SetupRequired } from "@/components/ui/notice";
import { formatDateTime, formatMoney } from "@/features/admin/types";
import { CheckboxField, ConfirmAction, TextAreaField } from "@/features/admin/ui/form";
import { Pagination, QueryError, TextLink } from "@/features/admin/ui/parts";

export const metadata: Metadata = { title: "Moderation" };

interface Row {
  id: string;
  slug: string;
  title: string;
  summary: string;
  resource_type: string;
  tier: "free" | "premium";
  price_minor: number;
  creator_id: string | null;
  creator_name: string | null;
  updated_at: string;
}

export default async function ModerationPage({ searchParams }: PageProps<"/admin/moderation">) {
  const { db } = await adminPage("/admin/moderation");
  const sp = await searchParams;
  const page = pageFrom(sp.page);
  const [from, to] = rangeFor(page);
  const { data, count, error } = await db
    .from("resources")
    .select("id, slug, title, summary, resource_type, tier, price_minor, creator_id, creator_name, updated_at", { count: "exact" })
    .eq("status", "pending_review")
    .order("updated_at", { ascending: true })
    .range(from, to);
  const rows = (data ?? []) as Row[];
  const people = await profilesById(db, rows.map((r) => r.creator_id));
  // Service role only after requireRole("admin") above: list the private uploads with 60-second signed links.
  const svc = serviceDb();
  const uploads = new Map<string, { files: SubmissionFile[]; error: string | null }>();
  if (svc) {
    await Promise.all(
      rows.filter((r) => r.creator_id).map(async (r) => uploads.set(r.id, await listSubmissionFiles(svc, r.creator_id as string, r.id, { signed: true }))),
    );
  }

  return (
    <>
      <DashHeader
        title="Moderation"
        intro="Submissions waiting for review, oldest first. Approving publishes the resource. Creators get an in-app notification and, if you choose, an email."
      />
      {error ? (
        <QueryError what="the moderation queue" />
      ) : rows.length === 0 ? (
        <EmptyState title="Nothing to review" body="When a creator submits a resource for review it appears here." />
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-col gap-4 rounded-panel border border-rule bg-sheet p-5 md:flex-row md:items-start md:justify-between">
              <div className="min-w-0">
                <h2 className="font-display text-lg font-semibold">
                  <TextLink href={`/admin/resources/${r.id}`}>{r.title}</TextLink>
                </h2>
                <p className="mt-1 max-w-xl text-sm text-ink-2">{r.summary || "No summary provided."}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-graphite">
                  <span>{RESOURCE_TYPE_LABELS[r.resource_type as keyof typeof RESOURCE_TYPE_LABELS] ?? r.resource_type}</span>
                  <TierBadge tier={r.tier} />
                  {r.tier === "premium" && <span>{formatMoney(r.price_minor)}</span>}
                </div>
                <p className="mt-2 text-sm text-graphite">
                  Submitted by {r.creator_id ? <TextLink href={`/admin/users/${r.creator_id}`}>{personLabel(people.get(r.creator_id), r.creator_name ?? "a creator")}</TextLink> : (r.creator_name ?? "DesignLike Studio")}, last updated {formatDateTime(r.updated_at)}
                </p>
                {r.creator_id && (
                  <div className="mt-3">
                    {!svc ? (
                      <SetupRequired feature="Reviewing submission files" vars={["SUPABASE_SERVICE_ROLE_KEY"]} />
                    ) : (
                      <SubmissionFileList state={uploads.get(r.id)} />
                    )}
                  </div>
                )}
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <ConfirmAction
                  action={moderateResourceAction}
                  hidden={{ id: r.id, decision: "published" }}
                  triggerLabel="Approve"
                  triggerVariant="ink"
                  title={`Approve and publish “${r.title}”?`}
                  description={
                    r.creator_id
                      ? "Its preview is copied to public previews and its files to protected storage, then it goes live in the public library. If a copy fails, nothing is published."
                      : "It goes live in the public library straight away."
                  }
                  confirmLabel="Approve and publish"
                  confirmVariant="primary"
                >
                  <TextAreaField name="notes" label="Note to the creator (optional)" maxLength={4000} className="min-h-20" />
                  <CheckboxField name="email" label="Also email the creator" defaultChecked />
                </ConfirmAction>
                <ConfirmAction
                  action={moderateResourceAction}
                  hidden={{ id: r.id, decision: "changes_requested" }}
                  triggerLabel="Request changes"
                  title={`Request changes to “${r.title}”`}
                  description="The creator can edit and resubmit."
                  confirmLabel="Send back for changes"
                  confirmVariant="ink"
                >
                  <TextAreaField name="notes" label="What needs to change" required minLength={10} maxLength={4000} />
                  <CheckboxField name="email" label="Also email the creator" defaultChecked />
                </ConfirmAction>
                <ConfirmAction
                  action={moderateResourceAction}
                  hidden={{ id: r.id, decision: "rejected" }}
                  triggerLabel="Reject"
                  title={`Reject “${r.title}”?`}
                  description="Rejected submissions can't be resubmitted by the creator."
                  confirmLabel="Reject submission"
                >
                  <TextAreaField name="notes" label="Reason for rejection" required minLength={10} maxLength={4000} />
                  <CheckboxField name="email" label="Also email the creator" defaultChecked />
                </ConfirmAction>
              </div>
            </li>
          ))}
        </ul>
      )}
      {!error && <Pagination basePath="/admin/moderation" params={{}} page={page} total={count ?? 0} />}
    </>
  );
}

function formatBytes(n: number): string {
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  if (n >= 1024) return `${Math.round(n / 1024)} KB`;
  return `${n} B`;
}

function SubmissionFileList({ state }: { state: { files: SubmissionFile[]; error: string | null } | undefined }) {
  if (!state || state.error) return <p className="text-sm text-danger">The uploaded files couldn&apos;t be listed. Reload to try again.</p>;
  if (state.files.length === 0) return <p className="text-sm text-graphite">No uploaded preview or files.</p>;
  return (
    <div className="text-sm">
      <p className="font-medium">Uploaded files</p>
      <ul className="mt-1 flex flex-col gap-1">
        {state.files.map((f) => (
          <li key={f.path} className="flex flex-wrap items-center gap-2">
            <Badge tone={f.kind === "preview" ? "cobalt" : "neutral"}>{f.kind === "preview" ? "Preview" : "File"}</Badge>
            {f.signedUrl ? (
              <a href={f.signedUrl} target="_blank" rel="noopener noreferrer" className="break-all font-medium text-cobalt underline-offset-4 hover:underline">
                {f.name}
              </a>
            ) : (
              <span className="break-all">{f.name}</span>
            )}
            <span className="text-graphite">{formatBytes(f.size)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-xs text-graphite">Links expire after 60 seconds. Reload the page for fresh ones.</p>
    </div>
  );
}
