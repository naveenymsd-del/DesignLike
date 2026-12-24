import type { ReactNode } from "react";
import Link from "next/link";

export interface Crumb {
  href: string;
  label: string;
}

/** Plain page header: a very large left-aligned title and a short grey description. */
export function PageHeader({
  title,
  intro,
  crumbs,
  actions,
  aside,
}: {
  title: string;
  intro?: ReactNode;
  crumbs?: Crumb[];
  actions?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className="px-[var(--gutter)] pb-10 pt-12 md:pb-12 md:pt-20">
      <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="flex max-w-4xl flex-col gap-4">
          {crumbs && crumbs.length > 0 && (
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 text-sm lowercase text-graphite">
                {crumbs.map((c, i) => (
                  <li key={c.href} className="flex items-center gap-1.5">
                    {i > 0 && <span aria-hidden>/</span>}
                    <Link href={c.href} className="underline-offset-4 hover:text-ink hover:underline">
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <h1 className="text-[clamp(2.75rem,6vw,5.25rem)] font-semibold leading-[0.95] tracking-[-0.05em]">{title}</h1>
          {intro && <div className="max-w-2xl text-[1.0625rem] leading-[1.55] text-graphite">{intro}</div>}
          {actions && <div className="flex flex-wrap gap-3 pt-1">{actions}</div>}
        </div>
        {aside}
      </div>
    </header>
  );
}
