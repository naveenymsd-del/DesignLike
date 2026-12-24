import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { LinkButton } from "@/components/ui/button";
import { Notice, SetupRequired } from "@/components/ui/notice";
import { Badge } from "@/components/ui/badge";
import { getSessionUser } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { getCommission } from "@/features/creator/queries";
import { ApplyForm } from "@/features/creator/apply-form";
import { APPLICATION_STATUS } from "@/features/creator/constants";
import { formatDate } from "@/lib/utils";
import type { CreatorApplicationStatus } from "@/types/database";

export const metadata: Metadata = {
  title: "Become a creator",
  description: "Sell original interface resources on DesignLike. Every submission is reviewed; payouts are manual after verification.",
  alternates: { canonical: "/creators/apply" },
};

export default async function CreatorApplyPage() {
  const commission = await getCommission();
  return (
    <>
      <PageHeader
        title="Sell your work on DesignLike"
        intro="We're a moderated library of original interface resources. If you design and build components, templates, backgrounds or prompts with care, apply to sell them here."
        crumbs={[{ href: "/explore", label: "Library" }]}
      />
      <section className="container-dl grid gap-12 py-12 lg:grid-cols-[1fr_1.2fr]">
        <div className="flex flex-col gap-8 text-ink-2">
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-xl font-semibold text-ink">How it works</h2>
            <ol className="flex list-decimal flex-col gap-2 pl-5">
              <li>Apply with a portfolio. A person on our team reviews every application.</li>
              <li>Once approved, you draft resources in your creator studio and upload a preview and the files.</li>
              <li>Each submission is reviewed before it&apos;s published. We may ask for changes or decline it.</li>
              <li>When your work sells, your share is recorded and clears after a holding period.</li>
            </ol>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-xl font-semibold text-ink">Earnings</h2>
            <p>
              The proposed split is <strong className="text-ink">{commission.creatorPercent}% to you</strong> and {commission.platformPercent}% to DesignLike, calculated
              after payment-processor fees. You propose a price for premium resources; we may suggest changes. The final terms are confirmed in your creator agreement
              before your first resource is published.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-xl font-semibold text-ink">Payouts</h2>
            <p>
              Payouts are reviewed and sent manually by our team once your payout method, country eligibility and identity are verified. They aren&apos;t automatic, and
              earnings from refunded orders are deducted.
            </p>
          </div>
          <p>
            Read the full{" "}
            <Link href="/legal/creator-guidelines" className="text-cobalt underline-offset-4 hover:underline">
              creator guidelines
            </Link>{" "}
            before you apply.
          </p>
        </div>

        <div className="rounded-panel border border-rule bg-sheet p-6 md:p-8">
          {isSupabaseConfigured() ? (
            <Suspense fallback={<ApplySkeleton />}>
              <ApplyPanel />
            </Suspense>
          ) : (
            <SetupRequired feature="Creator applications" vars={["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]} />
          )}
        </div>
      </section>
    </>
  );
}

function ApplySkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-8 w-1/2" />
      <div className="skeleton h-11" />
      <div className="skeleton h-11" />
      <div className="skeleton h-32" />
    </div>
  );
}

interface Application {
  id: string;
  status: CreatorApplicationStatus;
  review_notes: string | null;
  created_at: string;
  reviewed_at: string | null;
}

async function ApplyPanel() {
  const user = await getSessionUser();
  if (!user) {
    return (
      <div className="flex flex-col items-start gap-4">
        <h2 className="font-display text-2xl font-semibold">Apply to sell</h2>
        <p className="text-ink-2">Sign in or create a free account to apply. Applications are tied to your account so we can let you know the outcome.</p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href={`/sign-in?next=${encodeURIComponent("/creators/apply")}`} variant="ink">
            Sign in to apply
          </LinkButton>
          <LinkButton href="/sign-up?next=/creators/apply" variant="outline">
            Create an account
          </LinkButton>
        </div>
      </div>
    );
  }
  if (user.status === "suspended") {
    return (
      <Notice tone="warning" title="Your account is suspended">
        <p>
          Suspended accounts can&apos;t apply. <Link href="/account-suspended" className="underline">Find out more</Link>.
        </p>
      </Notice>
    );
  }
  if (user.role !== "customer") {
    return (
      <div className="flex flex-col items-start gap-4">
        <h2 className="font-display text-2xl font-semibold">You&apos;re already a creator</h2>
        <p className="text-ink-2">Draft resources, track reviews and manage payouts in your creator studio.</p>
        <LinkButton href="/creator" variant="ink">
          Open creator studio
        </LinkButton>
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = supabase
    ? await supabase
        .from("creator_applications")
        .select("id, status, review_notes, created_at, reviewed_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .returns<Application[]>()
    : { data: null, error: { message: "not configured" } };
  if (error) {
    return (
      <Notice tone="danger" title="We couldn't load your application">
        Reload the page. If it keeps happening, <Link href="/contact" className="underline">contact us</Link>.
      </Notice>
    );
  }
  const latest = data?.[0];

  if (latest?.status === "pending") {
    return (
      <div className="flex flex-col items-start gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-display text-2xl font-semibold">Application received</h2>
          <Badge tone={APPLICATION_STATUS.pending.tone}>{APPLICATION_STATUS.pending.label}</Badge>
        </div>
        <p className="text-ink-2">
          You applied on {formatDate(latest.created_at)}. A member of our team will review it and you&apos;ll get a notification in your dashboard with the outcome.
        </p>
        <LinkButton href="/dashboard/notifications" variant="outline">
          View notifications
        </LinkButton>
      </div>
    );
  }

  if (latest?.status === "approved") {
    // Approved, but the account isn't a creator (e.g. role changed later by staff).
    return (
      <Notice tone="info" title="Your application was approved">
        <p>
          Your account doesn&apos;t currently have creator access. <Link href="/contact" className="underline">Contact us</Link> and we&apos;ll sort it out.
        </p>
      </Notice>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="font-display text-2xl font-semibold">{latest ? "Apply again" : "Apply to sell"}</h2>
      {latest?.status === "rejected" && (
        <Notice tone="warning" title={`Your previous application wasn't approved${latest.reviewed_at ? ` (${formatDate(latest.reviewed_at)})` : ""}`}>
          {latest.review_notes ? <p className="whitespace-pre-line">{latest.review_notes}</p> : <p>You can apply again with an updated portfolio.</p>}
        </Notice>
      )}
      <ApplyForm defaultDisplayName={user.displayName ?? ""} />
    </div>
  );
}
