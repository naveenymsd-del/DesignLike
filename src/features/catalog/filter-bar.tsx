"use client";

import { IconChevronDown, IconClose, IconSearch } from "@/components/icons";
import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LIBRARY_GROUP_LABELS, RESOURCE_TYPE_LABELS, type LibraryGroup, type ResourceType } from "@/types/catalog";
import { toSearch, type CatalogQuery } from "./filters";
import { cn } from "@/lib/utils";

interface Props {
  query: CatalogQuery;
  typeOptions: ResourceType[];
  showTypes: boolean;
  showTier: boolean;
  facets: { tech: string[]; styles: string[]; industries: string[] };
  /** Library groups present in this listing, for the "kind" chips. */
  groups?: LibraryGroup[];
  total: number;
  autoFocus?: boolean;
}

const selectClass = "h-9 w-full rounded-full border-0 bg-sheet-2 px-3.5 text-sm lowercase text-ink hover:bg-rule focus-visible:bg-mat";

/**
 * Controls row: "show filters", a wide search pill, the result count and a sort pill.
 * Every control writes to the URL, so a filtered view can be shared and survives reload.
 */
export function FilterBar({ query, typeOptions, showTypes, showTier, facets, groups = [], total, autoFocus }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [text, setText] = useState(query.q);
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  // Keep the box in sync when navigating back/forward
  const [lastQ, setLastQ] = useState(query.q);
  if (query.q !== lastQ) {
    setLastQ(query.q);
    setText(query.q);
  }

  function go(patch: Partial<CatalogQuery>) {
    const next = toSearch({ ...query, page: 1, ...patch }, { ...query, types: [], group: "", tier: "all", tone: "all", tech: "", style: "", industry: "", q: "", sort: "featured", page: 1 });
    start(() => router.replace(`${pathname}${next}`, { scroll: false }));
  }

  function onText(v: string) {
    setText(v);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => go({ q: v.trim() }), 280);
  }
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const activeCount =
    (showTypes ? query.types.length : 0) +
    (query.group ? 1 : 0) +
    (showTier && query.tier !== "all" ? 1 : 0) +
    (query.tone !== "all" ? 1 : 0) +
    (query.tech ? 1 : 0) +
    (query.style ? 1 : 0) +
    (query.industry ? 1 : 0);

  const toggleType = (t: ResourceType) => go({ types: query.types.includes(t) ? query.types.filter((x) => x !== t) : [...query.types, t] });

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3 pb-4 md:flex-row md:items-center">
        <div className="flex flex-1 items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="catalog-filters"
            className={cn("inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[0.95rem] transition-colors", open ? "bg-ink text-white" : "bg-sheet-2 text-ink hover:bg-rule")}
          >
            {open ? "hide filters" : "show filters"}
            {activeCount > 0 && <span className={cn("font-medium tabular-nums", open ? "text-cobalt-wash" : "text-cobalt")}>{activeCount}</span>}
          </button>
          <div className="relative w-full max-w-xl">
            <IconSearch aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-graphite" />
            <label htmlFor="catalog-search" className="sr-only">
              Search resources
            </label>
            <input
              id="catalog-search"
              type="search"
              value={text}
              autoFocus={autoFocus}
              onChange={(e) => onText(e.target.value)}
              placeholder="search by name, style or technology"
              className="h-10 w-full rounded-full border-0 bg-sheet-2 pl-10 pr-10 text-[0.95rem] text-ink placeholder:text-graphite hover:bg-rule/70 focus-visible:bg-mat [&::-webkit-search-cancel-button]:hidden"
            />
            {text && (
              <button
                type="button"
                onClick={() => onText("")}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-graphite hover:bg-rule hover:text-ink"
              >
                <IconClose aria-hidden className="size-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 md:justify-end">
          <p aria-live="polite" className="text-[0.95rem] text-graphite">
            {pending ? "updating…" : `${total} ${total === 1 ? "resource" : "resources"}${query.q ? ` for “${query.q}”` : ""}`}
          </p>
          <div className="relative">
            <label htmlFor="catalog-sort" className="sr-only">
              Sort
            </label>
            <span aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[0.95rem] text-graphite">
              sort:
            </span>
            <select
              id="catalog-sort"
              value={query.sort}
              onChange={(e) => go({ sort: e.target.value as CatalogQuery["sort"] })}
              className="h-10 appearance-none rounded-full border-0 bg-sheet-2 pl-[3.1rem] pr-9 text-[0.95rem] text-ink hover:bg-rule"
            >
              <option value="featured">{query.q ? "best match" : "featured"}</option>
              <option value="popular">popular</option>
              <option value="newest">newest</option>
              <option value="price-asc">price: low to high</option>
              <option value="price-desc">price: high to low</option>
            </select>
            <IconChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-graphite" />
          </div>
        </div>
      </div>

      <div id="catalog-filters" hidden={!open} className="border-t border-rule py-5">
        <div className="flex flex-col gap-5">
          {showTypes && (
            <ChipRow label="type">
              <Chip active={query.types.length === 0} onClick={() => go({ types: [] })}>
                all
              </Chip>
              {typeOptions.map((t) => (
                <Chip key={t} active={query.types.includes(t)} onClick={() => toggleType(t)}>
                  {RESOURCE_TYPE_LABELS[t].toLowerCase()}
                </Chip>
              ))}
            </ChipRow>
          )}
          {(groups.length > 1 || query.group) && (
            <ChipRow label="kind">
              <Chip active={!query.group} onClick={() => go({ group: "" })}>
                any
              </Chip>
              {groups.map((g) => (
                <Chip key={g} active={query.group === g} onClick={() => go({ group: query.group === g ? "" : g })}>
                  {LIBRARY_GROUP_LABELS[g].toLowerCase()}
                </Chip>
              ))}
            </ChipRow>
          )}
          {showTier && (
            <ChipRow label="price">
              {(["all", "free", "premium"] as const).map((t) => (
                <Chip key={t} active={query.tier === t} onClick={() => go({ tier: t })}>
                  {t === "all" ? "free and premium" : t}
                </Chip>
              ))}
            </ChipRow>
          )}
          <ChipRow label="theme">
            {(["all", "light", "dark"] as const).map((t) => (
              <Chip key={t} active={query.tone === t} onClick={() => go({ tone: t })}>
                {t === "all" ? "light and dark" : t}
              </Chip>
            ))}
          </ChipRow>
          <div className="grid gap-4 sm:grid-cols-3 lg:max-w-3xl">
            <FilterSelect id="f-tech" label="technology" value={query.tech} onChange={(v) => go({ tech: v })}>
              <option value="">any technology</option>
              {facets.tech.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </FilterSelect>
            <FilterSelect id="f-style" label="design style" value={query.style} onChange={(v) => go({ style: v })}>
              <option value="">any style</option>
              {facets.styles.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </FilterSelect>
            <FilterSelect id="f-industry" label="industry" value={query.industry} onChange={(v) => go({ industry: v })}>
              <option value="">any industry</option>
              {facets.industries.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </FilterSelect>
          </div>
          {activeCount > 0 && (
            <button
              type="button"
              onClick={() => go({ types: [], group: "", tier: "all", tone: "all", tech: "", style: "", industry: "" })}
              className="self-start text-sm font-medium text-cobalt underline-offset-4 hover:underline"
            >
              clear filters
            </button>
          )}
        </div>
      </div>
      <hr className="border-rule" />
    </div>
  );
}

function ChipRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span aria-hidden className="w-16 shrink-0 text-sm text-graphite">
        {label}
      </span>
      {children}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn("h-9 shrink-0 whitespace-nowrap rounded-full px-3.5 text-sm transition-colors", active ? "bg-cobalt text-white" : "bg-sheet-2 text-ink-2 hover:bg-rule hover:text-ink")}
    >
      {children}
    </button>
  );
}

function FilterSelect({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs text-graphite">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
        {children}
      </select>
    </div>
  );
}
