import { LIBRARY_GROUP_LABELS, RESOURCE_TYPES, type LibraryGroup, type Resource, type ResourceType } from "@/types/catalog";
import { showcaseRank } from "@/content/showcase";

export const SORTS = ["featured", "newest", "popular", "price-asc", "price-desc"] as const;
export type Sort = (typeof SORTS)[number];

export interface CatalogQuery {
  q: string;
  types: ResourceType[];
  /** Library group (buttons, cards, cursors…), for live library pieces. Empty = any. */
  group: LibraryGroup | "";
  tier: "all" | "free" | "premium";
  tone: "all" | "light" | "dark";
  tech: string;
  style: string;
  industry: string;
  sort: Sort;
  page: number;
}

export const PAGE_SIZE = 24;

export const defaultQuery: CatalogQuery = {
  q: "",
  types: [],
  group: "",
  tier: "all",
  tone: "all",
  tech: "",
  style: "",
  industry: "",
  sort: "featured",
  page: 1,
};

type Params = Record<string, string | string[] | undefined>;

function one(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

/** Parse URL search params defensively; unknown values fall back to defaults. */
export function parseQuery(params: Params, fixedTypes?: ResourceType[]): CatalogQuery {
  const typeParam = one(params.type)
    .split(",")
    .filter((t): t is ResourceType => (RESOURCE_TYPES as readonly string[]).includes(t));
  const tier = one(params.tier);
  const tone = one(params.tone);
  const sort = one(params.sort);
  const page = Number.parseInt(one(params.page), 10);
  const group = one(params.group);
  return {
    q: one(params.q).slice(0, 100),
    types: fixedTypes ?? typeParam,
    group: group in LIBRARY_GROUP_LABELS ? (group as LibraryGroup) : "",
    tier: tier === "free" || tier === "premium" ? tier : "all",
    tone: tone === "light" || tone === "dark" ? tone : "all",
    tech: one(params.tech).slice(0, 40),
    style: one(params.style).slice(0, 40),
    industry: one(params.industry).slice(0, 40),
    sort: (SORTS as readonly string[]).includes(sort) ? (sort as Sort) : "featured",
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 500) : 1,
  };
}

/** Serialize a query back into a URL search string, omitting defaults. */
export function toSearch(q: Partial<CatalogQuery>, base: CatalogQuery = defaultQuery): string {
  const m = { ...base, ...q };
  const sp = new URLSearchParams();
  if (m.q) sp.set("q", m.q);
  if (m.types.length) sp.set("type", m.types.join(","));
  if (m.group) sp.set("group", m.group);
  if (m.tier !== "all") sp.set("tier", m.tier);
  if (m.tone !== "all") sp.set("tone", m.tone);
  if (m.tech) sp.set("tech", m.tech);
  if (m.style) sp.set("style", m.style);
  if (m.industry) sp.set("industry", m.industry);
  if (m.sort !== "featured") sp.set("sort", m.sort);
  if (m.page > 1) sp.set("page", String(m.page));
  const s = sp.toString();
  return s ? `?${s}` : "";
}

function norm(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
}

/** Relevance score for a search term. 0 = no match. Title matches weigh most. */
export function scoreResource(r: Resource, q: string): number {
  const terms = norm(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return 1;
  const title = norm(r.title);
  const summary = norm(r.summary);
  const body = norm(r.description);
  const meta = norm([r.type, r.category, ...r.tags, ...r.tech, ...r.styles, ...r.industries, r.creator.name].join(" "));
  let score = 0;
  for (const t of terms) {
    let s = 0;
    if (title.includes(t)) s += title.startsWith(t) ? 12 : 8;
    if (meta.includes(t)) s += 5;
    if (summary.includes(t)) s += 3;
    if (body.includes(t)) s += 1;
    if (s === 0) return 0; // every term must match somewhere
    score += s;
  }
  return score;
}

function ci(list: string[], v: string) {
  const n = norm(v);
  return list.some((x) => norm(x) === n);
}

export interface Popularity {
  [slug: string]: number;
}

/**
 * @param groupOf maps a resource to its library group. Only the server knows the library,
 * so callers that support the `group` filter pass it in; without it the group filter is ignored.
 */
export function filterResources(all: Resource[], query: CatalogQuery, popularity: Popularity = {}, groupOf?: (r: Resource) => LibraryGroup | undefined) {
  const scored: { r: Resource; s: number }[] = [];
  for (const r of all) {
    if (query.types.length && !query.types.includes(r.type)) continue;
    if (query.group && groupOf && groupOf(r) !== query.group) continue;
    if (query.tier !== "all" && r.tier !== query.tier) continue;
    if (query.tone !== "all" && r.tone !== query.tone && r.tone !== "both") continue;
    if (query.tech && !ci(r.tech, query.tech)) continue;
    if (query.style && !ci(r.styles, query.style)) continue;
    if (query.industry && !ci(r.industries, query.industry)) continue;
    const s = scoreResource(r, query.q);
    if (s > 0) scored.push({ r, s });
  }

  const price = (r: Resource) => (r.tier === "free" ? 0 : (r.price?.amountMinor ?? 0));
  scored.sort((a, b) => {
    if (query.q && query.sort === "featured" && b.s !== a.s) return b.s - a.s;
    switch (query.sort) {
      case "newest":
        return b.r.publishedAt.localeCompare(a.r.publishedAt) || a.r.title.localeCompare(b.r.title);
      case "popular":
        return (popularity[b.r.slug] ?? 0) - (popularity[a.r.slug] ?? 0) || a.r.title.localeCompare(b.r.title);
      case "price-asc":
        return price(a.r) - price(b.r) || a.r.title.localeCompare(b.r.title);
      case "price-desc":
        return price(b.r) - price(a.r) || a.r.title.localeCompare(b.r.title);
      default: {
        const ra = showcaseRank(a.r.slug);
        const rb = showcaseRank(b.r.slug);
        if (ra !== rb) return ra < rb ? -1 : 1;
        return Number(Boolean(b.r.featured)) - Number(Boolean(a.r.featured)) || a.r.title.localeCompare(b.r.title);
      }
    }
  });

  const total = scored.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(query.page, pages);
  const items = scored.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((x) => x.r);
  return { items, total, page, pages };
}

/** Distinct facet values present in a set, for filter dropdowns. */
export function facets(all: Resource[]) {
  const set = (pick: (r: Resource) => string[]) => [...new Set(all.flatMap(pick))].sort((a, b) => a.localeCompare(b));
  return {
    tech: set((r) => r.tech),
    styles: set((r) => r.styles),
    industries: set((r) => r.industries),
    types: [...new Set(all.map((r) => r.type))],
  };
}
