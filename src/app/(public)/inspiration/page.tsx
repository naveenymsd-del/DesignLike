import { Suspense } from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { inspiration } from "@/content/inspiration";
import { InspirationBrowser } from "@/features/inspiration/browser";
import { Poster } from "@/posters";

export const metadata: Metadata = {
  title: "Design inspiration",
  description: "Studio studies on why interfaces, identities and posters work, plus clearly labelled links to external places worth studying.",
  alternates: { canonical: "/inspiration" },
};

export default function InspirationPage() {
  const disciplines = [...new Set(inspiration.map((i) => i.discipline))].sort();
  return (
    <>
      <PageHeader
        title="Inspiration"
        intro="Studio studies written by DesignLike, and a short shelf of external sites worth studying. External references are always labelled and link out; we never present someone else's work as ours."
      />
      <section className="container-dl py-12">
        <Suspense fallback={<div className="skeleton h-96" />}>
          <InspirationBrowser
            items={inspiration}
            disciplines={disciplines}
            posters={Object.fromEntries(inspiration.map((i) => [i.slug, <Poster key={i.slug} posterKey={i.poster} label={i.summary} className="absolute inset-0" />]))}
          />
        </Suspense>
      </section>
    </>
  );
}
