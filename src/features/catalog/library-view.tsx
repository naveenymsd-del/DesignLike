import Link from "next/link";
import { LIBRARY_GROUP_LABELS, type LibraryGroup, type ResourceType, type Tier } from "@/types/catalog";
import { getLibraryEntry } from "@/library";
import { getCatalog } from "./queries";
import { facets, filterResources, parseQuery, toSearch } from "./filters";
import { FilterBar } from "./filter-bar";
import { CreatorBanner } from "./creator-banner";
import { ResourceGrid } from "@/components/resource/resource-card";
import { EmptyState } from "@/components/ui/notice";
import { buttonClass } from "@/components/ui/button";

type SP = Promise<Record<string, string | string[] | undefined>>;

/** Async server view: reads searchParams, so render it inside <Suspense>. */
export async function LibraryView({
  searchParams,
  types,
  tier,
  basePath,
  autoFocus,
  banner = true,
}: {
  searchParams: SP;
  types?: ResourceType[];
  tier?: Tier;
  basePath: string;
  autoFocus?: boolean;
  banner?: boolean;
}) {
  const params = await searchParams;
  const { resources, popularity } = await getCatalog();
  const scoped = resources.filter((r) => (!types || types.includes(r.type)) && (!tier || r.tier === tier));
  const query = parseQuery(params);
  if (types && query.types.some((t) => !types.includes(t))) query.types = query.types.filter((t) => types.includes(t));
  if (tier) query.tier = tier;
  const groupOf = (r: (typeof scoped)[number]) => (r.libraryKey ? getLibraryEntry(r.libraryKey)?.group : undefined);
  // Prompts read as plain text and mostly pair with a design card, so the mixed grid shows designs
  // only. They stay one filter away (type: prompt), on /prompts and on each design's own page.
  const showPrompts = query.types.includes("prompt") || Boolean(types?.includes("prompt"));
  const result = filterResources(showPrompts ? scoped : scoped.filter((r) => r.type !== "prompt"), query, popularity, groupOf);
  const groups = [...new Set(scoped.map(groupOf).filter((g): g is LibraryGroup => Boolean(g)))].sort((a, b) => LIBRARY_GROUP_LABELS[a].localeCompare(LIBRARY_GROUP_LABELS[b]));
  const f = facets(scoped);

  return (
    <div className="flex flex-col gap-6">
      <div className="px-[var(--gutter)]">
        <FilterBar
        query={query}
        typeOptions={f.types}
        showTypes={f.types.length > 1}
        showTier={!tier}
        facets={f}
          groups={groups}
        total={result.total}
        autoFocus={autoFocus}
        />
      </div>
      {result.items.length ? (
        <div className="px-3">
          {banner && <CreatorBanner />}
          <ResourceGrid resources={result.items} />
        </div>
      ) : (
        <div className="px-[var(--gutter)]">
        <EmptyState
          title="Nothing matches yet"
          body="Try fewer filters or a broader word. Searching for a technology (React, Canvas) or a mood (editorial, dark) often works well."
          action={
            <Link href={basePath} className={buttonClass("outline", "sm")}>
              Clear search and filters
            </Link>
          }
        />
        </div>
      )}
      {result.pages > 1 && (
        <nav aria-label="Pagination" className="mx-[var(--gutter)] flex items-center justify-between gap-4 border-t border-rule pt-6">
          {result.page > 1 ? (
            <Link href={`${basePath}${toSearch({ ...query, page: result.page - 1 })}`} className={buttonClass("outline", "sm")} rel="prev">
              previous page
            </Link>
          ) : (
            <span />
          )}
          <p className="text-sm text-graphite">
            Page {result.page} of {result.pages}
          </p>
          {result.page < result.pages ? (
            <Link href={`${basePath}${toSearch({ ...query, page: result.page + 1 })}`} className={buttonClass("outline", "sm")} rel="next">
              next page
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}

export function LibrarySkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading resources">
      <div className="flex gap-2 px-[var(--gutter)] pb-4">
        <div className="skeleton h-10 w-32 rounded-full" />
        <div className="skeleton h-10 w-full max-w-xl rounded-full" />
      </div>
      <div className="grid grid-cols-1 gap-x-3 gap-y-8 px-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex flex-col gap-3">
            <div className="skeleton aspect-[16/10] rounded-card" />
            <div className="skeleton h-5 w-2/3" />
          </div>
        ))}
      </div>
    </div>
  );
}
