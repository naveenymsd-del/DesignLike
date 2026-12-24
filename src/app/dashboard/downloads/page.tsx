import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { DashHeader, DataTable } from "@/components/dashboard/shell";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/notice";
import { catalogBySlug, downloadHref, fail, formatDateTime, userDb } from "@/features/dashboard/data";

export const metadata: Metadata = { title: "Downloads" };

const LIMIT = 100;

export default async function DownloadsPage() {
  const user = await requireUser("/dashboard/downloads");
  const db = await userDb();
  const [downloads, catalog] = await Promise.all([
    db
      .from("downloads")
      .select("id, file_name, created_at, resources(slug, title)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(LIMIT)
      .returns<{ id: string; file_name: string; created_at: string; resources: { slug: string; title: string } | null }[]>(),
    catalogBySlug(),
  ]);
  if (downloads.error) fail("your downloads", downloads.error);
  const rows = downloads.data ?? [];

  return (
    <div>
      <DashHeader title="Downloads" intro="Every file you've downloaded while signed in, newest first." />
      {rows.length === 0 ? (
        <EmptyState
          title="No downloads yet"
          body="Files you download from a resource page or from Purchases are listed here so you can grab them again."
          action={
            <LinkButton href="/free" variant="outline" size="sm">
              Browse free resources
            </LinkButton>
          }
        />
      ) : (
        <>
          <DataTable caption="Download history">
            <thead>
              <tr>
                <th scope="col">Resource</th>
                <th scope="col">File</th>
                <th scope="col">Downloaded</th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => {
                const resource = d.resources ? catalog.get(d.resources.slug) : undefined;
                const available = resource?.files.some((f) => f.name === d.file_name);
                return (
                  <tr key={d.id}>
                    <td className="font-medium">
                      {resource ? (
                        <Link href={`/resources/${resource.slug}`} className="underline-offset-4 hover:underline">
                          {resource.title}
                        </Link>
                      ) : (
                        (d.resources?.title ?? "Removed resource")
                      )}
                    </td>
                    <td className="text-ink-2">{d.file_name}</td>
                    <td className="whitespace-nowrap text-graphite">{formatDateTime(d.created_at)}</td>
                    <td className="text-right">
                      {resource && available ? (
                        <a
                          href={downloadHref(resource.slug, d.file_name)}
                          className="font-medium text-cobalt underline-offset-4 hover:underline"
                          aria-label={`Download ${d.file_name} again`}
                        >
                          Download again
                        </a>
                      ) : (
                        <span className="text-graphite">No longer available</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </DataTable>
          {rows.length === LIMIT && <p className="mt-4 text-sm text-graphite">Showing your latest {LIMIT} downloads.</p>}
        </>
      )}
    </div>
  );
}
