import { Suspense, type ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SideNav, type SideNavItem } from "./side-nav";
import { SetupRequired } from "@/components/ui/notice";
import { isSupabaseConfigured } from "@/lib/env";

/**
 * Shared frame for /dashboard, /creator and /admin. Children render inside
 * <Suspense>, so pages may read cookies. IMPORTANT: every page must call
 * requireUser()/requireRole() itself — layouts don't re-run on client navigation
 * and are not an authorization boundary.
 */
export function DashboardShell({
  title,
  nav,
  children,
}: {
  title: string;
  nav: SideNavItem[];
  children: ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <div className="container-dl grid flex-1 grid-cols-1 gap-8 py-8 lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <p className="mb-3 px-3 font-display text-lg font-semibold">{title}</p>
          <SideNav items={nav} />
        </aside>
        <main id="main" className="min-w-0">
          {isSupabaseConfigured() ? (
            <Suspense fallback={<DashboardSkeleton />}>{children}</Suspense>
          ) : (
            <SetupRequired feature={title} vars={["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SERVICE_ROLE_KEY"]} />
          )}
        </main>
      </div>
    </>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-10 w-1/3" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="skeleton h-28" />
        <div className="skeleton h-28" />
        <div className="skeleton h-28" />
      </div>
      <div className="skeleton h-64" />
    </div>
  );
}

export function DashHeader({ title, intro, actions }: { title: string; intro?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 border-b border-rule-soft pb-6 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-[length:var(--text-h3)] font-bold">{title}</h1>
        {intro && <p className="mt-1 max-w-2xl text-ink-2">{intro}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rounded-panel border border-rule bg-sheet p-5">
      <p className="text-sm text-graphite">{label}</p>
      <p className="mt-1 font-display text-3xl font-bold tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-graphite">{hint}</p>}
    </div>
  );
}

/** Responsive table wrapper: scrolls horizontally on small screens instead of breaking layout. */
export function DataTable({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-panel border border-rule bg-sheet">
      <table className="w-full min-w-[640px] text-left text-sm [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3 [&_thead_th]:font-medium [&_thead_th]:text-graphite [&_tbody_tr]:border-t [&_tbody_tr]:border-rule-soft">
        <caption className="sr-only">{caption}</caption>
        {children}
      </table>
    </div>
  );
}
