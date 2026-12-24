"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import type { InspirationEntry } from "@/types/catalog";
import { cn } from "@/lib/utils";

/** Client-side filtering for a small, static set. Discipline/origin live in the URL so views are shareable. */
export function InspirationBrowser({
  items,
  disciplines,
  posters,
}: {
  items: InspirationEntry[];
  disciplines: string[];
  /** Server-rendered poster per slug, so poster code never ships to the client. */
  posters: Record<string, ReactNode>;
}) {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const discipline = sp.get("discipline") ?? "";
  const origin = sp.get("origin") ?? "";
  const [q, setQ] = useState("");

  const set = (k: string, v: string) => {
    const next = new URLSearchParams(sp.toString());
    if (v) next.set(k, v);
    else next.delete(k);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    return items.filter(
      (i) =>
        (!discipline || i.discipline === discipline) &&
        (!origin || i.origin === origin) &&
        (!n || [i.title, i.summary, ...i.tags].join(" ").toLowerCase().includes(n)),
    );
  }, [items, discipline, origin, q]);

  const chip = (active: boolean) =>
    cn("h-9 shrink-0 rounded-full border px-3.5 text-sm", active ? "border-ink bg-ink font-medium text-mat" : "border-transparent bg-sheet-2 text-ink-2 hover:bg-rule hover:text-ink");

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label htmlFor="ins-q" className="sr-only">
          Search inspiration
        </label>
        <input
          id="ins-q"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search studies and references"
          className="h-11 flex-1 rounded-control border border-rule bg-sheet px-3.5"
        />
        <div role="group" aria-label="Source" className="flex gap-2">
          {[
            ["", "All"],
            ["original", "Studio studies"],
            ["external", "External references"],
          ].map(([v, l]) => (
            <button key={v} type="button" aria-pressed={origin === v} className={chip(origin === v)} onClick={() => set("origin", v)}>
              {l}
            </button>
          ))}
        </div>
      </div>
      <div role="group" aria-label="Discipline" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        <button type="button" aria-pressed={!discipline} className={chip(!discipline)} onClick={() => set("discipline", "")}>
          Every discipline
        </button>
        {disciplines.map((d) => (
          <button key={d} type="button" aria-pressed={discipline === d} className={chip(discipline === d)} onClick={() => set("discipline", d)}>
            {d}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="text-sm text-graphite">
        {shown.length} {shown.length === 1 ? "entry" : "entries"}
      </p>
      <ul className="columns-1 gap-6 sm:columns-2 lg:columns-3">
        {shown.map((it) => (
          <li key={it.slug} className="mb-6 break-inside-avoid">
            <Link href={`/inspiration/${it.slug}`} className="group block rounded-panel border border-rule bg-sheet p-3 transition-shadow hover:shadow-lift-2">
              <span className="block overflow-hidden rounded-slide border border-rule-soft">
                <span className="relative block aspect-[4/3]">{posters[it.slug]}</span>
              </span>
              <span className="mt-3 block px-1 font-display text-lg font-semibold">{it.title}</span>
              <span className="block px-1 text-sm text-ink-2">{it.summary}</span>
              <span className="mt-2 block px-1 pb-1 text-xs text-graphite">
                {it.origin === "external" ? `External reference: ${it.externalCredit}` : `Studio study, ${it.discipline}`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
