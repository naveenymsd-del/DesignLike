import type { Metadata } from "next";
import Link from "next/link";
import { DashHeader } from "@/components/dashboard/shell";
import { adminPage } from "@/features/admin/server";

export const metadata: Metadata = { title: "Content" };

const sections = [
  { href: "/admin/content/categories", title: "Categories", body: "Library sections, their order and the resource types they hold." },
  { href: "/admin/content/tags", title: "Tags", body: "Labels attached to resources for search and filtering." },
  { href: "/admin/content/announcements", title: "Announcements", body: "Short site-wide messages with an optional link and schedule." },
  { href: "/admin/content/blog", title: "Blog posts", body: "Drafts and published posts stored in the database." },
];

export default async function ContentPage() {
  const { db } = await adminPage("/admin/content");
  const counts = await Promise.all(
    ["categories", "tags", "announcements", "blog_posts"].map(async (t) => {
      const { count, error } = await db.from(t).select("id", { count: "exact", head: true });
      return error ? null : (count ?? 0);
    }),
  );
  return (
    <>
      <DashHeader title="Content" intro="Catalogue structure and editorial content." />
      <ul className="grid gap-4 md:grid-cols-2">
        {sections.map((s, i) => (
          <li key={s.href}>
            <Link href={s.href} className="flex h-full flex-col gap-1 rounded-panel border border-rule bg-sheet p-5 transition-shadow hover:shadow-lift-1">
              <span className="font-display text-lg font-semibold">{s.title}</span>
              <span className="text-sm text-ink-2">{s.body}</span>
              <span className="mt-2 text-sm text-graphite">{counts[i] === null ? "Count unavailable" : `${counts[i]} in the database`}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
