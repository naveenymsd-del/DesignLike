import type { Metadata } from "next";
import Link from "next/link";
import { helpArticles } from "@/content/editorial";
import { PageHeader } from "@/components/layout/page-header";
import { LinkButton } from "@/components/ui/button";

export const metadata: Metadata = { title: "Help centre", description: "Guides for copying, downloading, licences, payments, refunds and selling on DesignLike.", alternates: { canonical: "/help" } };

export default function HelpPage() {
  return (
    <>
      <PageHeader
        title="Help centre"
        intro="Short guides to everything from copying a prompt to getting paid as a creator."
        actions={
          <>
            <LinkButton href="/faq" variant="outline">Read the FAQ</LinkButton>
            <LinkButton href="/contact" variant="ghost">Contact support</LinkButton>
          </>
        }
      />
      <section className="container-dl py-12">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {helpArticles.map((a) => (
            <li key={a.slug}>
              <Link href={`/help/${a.slug}`} className="flex h-full flex-col gap-2 rounded-panel border border-rule bg-sheet p-5 hover:border-ink">
                <span className="font-display text-lg font-semibold">{a.title}</span>
                <span className="text-sm text-ink-2">{a.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
