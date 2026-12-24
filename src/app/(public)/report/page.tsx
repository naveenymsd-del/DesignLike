import { Suspense } from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ReportForm } from "@/features/reports/report-form";

export const metadata: Metadata = { title: "Report a resource", robots: { index: false } };

export default function ReportPage({ searchParams }: PageProps<"/report">) {
  return (
    <>
      <PageHeader
        title="Report a problem"
        intro="Broken code, a misleading description, or work that isn't the creator's to sell: tell us and a moderator will review it. Copyright owners can also use the takedown process in our copyright policy."
      />
      <section className="container-dl max-w-2xl py-12">
        <Suspense fallback={<div className="skeleton h-72" />}>
          <WithResource searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}

async function WithResource({ searchParams }: { searchParams: PageProps<"/report">["searchParams"] }) {
  const sp = await searchParams;
  const slug = typeof sp.resource === "string" && /^[a-z0-9-]{1,120}$/.test(sp.resource) ? sp.resource : "";
  return <ReportForm slug={slug} />;
}
