import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { PAGE_SIZE, statusLabel, statusTone } from "../types";

export function StatusBadge({ value }: { value: string }) {
  return <Badge tone={statusTone(value)}>{statusLabel(value)}</Badge>;
}

export function Section({ title, intro, children, actions }: { title: string; intro?: ReactNode; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-panel border border-rule bg-sheet p-5 md:p-6" aria-label={title}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          {intro && <div className="mt-1 max-w-2xl text-sm text-graphite">{intro}</div>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

export function DefinitionList({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
      {items.map((i) => (
        <div key={i.label} className="flex flex-col gap-0.5">
          <dt className="text-graphite">{i.label}</dt>
          <dd className="break-words text-ink">{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}

type FilterField =
  | { kind: "search"; name: string; label: string; placeholder?: string; value?: string }
  | { kind: "select"; name: string; label: string; value?: string; options: { value: string; label: string }[] };

/** GET form that writes filters into searchParams (resets to page 1). */
export function FilterBar({ action, fields, hidden }: { action: string; fields: FilterField[]; hidden?: Record<string, string | undefined> }) {
  return (
    <form method="get" action={action} role="search" className="mb-5 flex flex-wrap items-end gap-3">
      {hidden && Object.entries(hidden).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      {fields.map((f) => {
        const id = `filter-${f.name}`;
        return (
          <div key={f.name} className="flex min-w-40 flex-col gap-1.5">
            <label htmlFor={id} className="text-sm font-medium">
              {f.label}
            </label>
            {f.kind === "search" ? (
              <Input id={id} name={f.name} type="search" defaultValue={f.value ?? ""} placeholder={f.placeholder} className="h-10 py-2" />
            ) : (
              <Select id={id} name={f.name} defaultValue={f.value ?? ""} className="h-10 py-2">
                <option value="">All</option>
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            )}
          </div>
        );
      })}
      <button type="submit" className={buttonClass("ink", "sm", "h-10")}>
        Apply filters
      </button>
      <Link href={action} className={buttonClass("ghost", "sm", "h-10")}>
        Clear
      </Link>
    </form>
  );
}

/** Previous/next pagination that keeps the current filters. */
export function Pagination({
  basePath,
  params,
  page,
  total,
  size = PAGE_SIZE,
}: {
  basePath: string;
  params: Record<string, string | undefined>;
  page: number;
  total: number;
  size?: number;
}) {
  const pages = Math.max(1, Math.ceil(total / size));
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  const from = total === 0 ? 0 : (page - 1) * size + 1;
  const to = Math.min(total, page * size);
  return (
    <nav aria-label="Pagination" className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
      <p className="text-graphite">
        {total === 0 ? "No results" : `Showing ${from}–${to} of ${total}`}
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={href(page - 1)} className={buttonClass("outline", "sm")} rel="prev">
            Previous page
          </Link>
        ) : (
          <span className={buttonClass("outline", "sm", "opacity-50")} aria-disabled="true">
            Previous page
          </span>
        )}
        {page < pages ? (
          <Link href={href(page + 1)} className={buttonClass("outline", "sm")} rel="next">
            Next page
          </Link>
        ) : (
          <span className={buttonClass("outline", "sm", "opacity-50")} aria-disabled="true">
            Next page
          </span>
        )}
      </div>
    </nav>
  );
}

export function QueryError({ what }: { what: string }) {
  return (
    <div role="alert" className="rounded-control border border-danger/25 bg-danger-wash p-4 text-sm">
      <p className="font-semibold">We couldn&apos;t load {what}.</p>
      <p className="mt-1 text-ink-2">The database returned an error. Reload the page; if it keeps happening, check that every migration has been applied.</p>
    </div>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="font-medium text-cobalt underline-offset-4 hover:underline">
      {children}
    </Link>
  );
}
