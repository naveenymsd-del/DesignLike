"use client";

import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && "digest" in error ? String((error as Error & { digest?: string }).digest ?? "") : "";
  return (
    <div role="alert" className="flex flex-col items-start gap-4 rounded-panel border border-rule bg-sheet p-8">
      <h1 className="text-[length:var(--text-h3)] font-bold">This page didn&apos;t load</h1>
      <p className="max-w-prose text-ink-2">
        We couldn&apos;t reach your account data just now. Try again in a moment. If it keeps happening, contact support
        {digest ? " and quote the reference below" : ""}.
      </p>
      {digest && <p className="text-sm text-graphite">Reference: {digest}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => retry()} className={buttonClass("ink")}>
          Try again
        </button>
        <Link href="/contact" className={buttonClass("outline")}>
          Contact support
        </Link>
      </div>
    </div>
  );
}
