"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export interface SideNavItem {
  href: string;
  label: string;
  /** Match only the exact path (for index routes like /dashboard). */
  exact?: boolean;
}

export function SideNav({ items }: { items: SideNavItem[] }) {
  return (
    <Suspense fallback={<SideNavList items={items} pathname={null} />}>
      <ActiveSideNav items={items} />
    </Suspense>
  );
}

function ActiveSideNav({ items }: { items: SideNavItem[] }) {
  return <SideNavList items={items} pathname={usePathname()} />;
}

function SideNavList({ items, pathname }: { items: SideNavItem[]; pathname: string | null }) {
  return (
    <nav aria-label="Section">
      <ul className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
        {items.map((item) => {
          const active =
            pathname !== null &&
            (item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`));
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "block whitespace-nowrap rounded-control px-3 py-2 text-sm transition-colors",
                  active ? "bg-ink font-medium text-mat" : "text-ink-2 hover:bg-sheet hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
