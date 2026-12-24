import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/notice";
import { buttonClass } from "@/components/ui/button";
import { isSupabaseConfigured, publicEnv } from "@/lib/env";

export const metadata: Metadata = { title: "Collections", description: "Public collections curated by DesignLike members.", alternates: { canonical: "/collections" } };

export default function CollectionsPage() {
  return (
    <>
      <PageHeader
        title="Collections"
        intro="Shelves of resources put together by members. Make your own from any resource page, keep it private, or share it here."
        actions={<Link href="/dashboard/collections" className={buttonClass("ink")}>Your collections</Link>}
      />
      <section className="container-dl py-12">
        <Suspense fallback={<div className="skeleton h-48" />}>
          <PublicCollections />
        </Suspense>
      </section>
    </>
  );
}

async function PublicCollections() {
  if (!isSupabaseConfigured()) {
    return <EmptyState title="No public collections yet" body="Public collections appear here once accounts are enabled." />;
  }
  const db = createClient(publicEnv.supabaseUrl, publicEnv.supabaseKey, { auth: { persistSession: false } });
  const { data } = await db
    .from("collections")
    .select("id, name, slug, description, collection_items(count)")
    .eq("visibility", "public")
    .order("created_at", { ascending: false })
    .limit(48)
    .returns<{ id: string; name: string; slug: string; description: string | null; collection_items: { count: number }[] }[]>();
  if (!data?.length) return <EmptyState title="No public collections yet" body="Be the first: save a few resources into a collection and set it to public." />;
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {data.map((c) => (
        <li key={c.id} className="rounded-panel border border-rule bg-sheet p-5">
          <p className="font-display text-lg font-semibold">{c.name}</p>
          {c.description && <p className="mt-1 text-sm text-ink-2">{c.description}</p>}
          <p className="mt-3 text-xs text-graphite">{c.collection_items[0]?.count ?? 0} resources</p>
        </li>
      ))}
    </ul>
  );
}
