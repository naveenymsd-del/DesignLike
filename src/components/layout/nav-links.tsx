"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type Items = readonly { href: string; label: string }[];

/** The pathname is request data, so the active state streams in; the links themselves prerender. */
export function NavLinks({ items }: { items: Items }) {
  return (
    <Suspense fallback={<NavList items={items} pathname={null} />}>
      <ActiveNavLinks items={items} />
    </Suspense>
  );
}

function ActiveNavLinks({ items }: { items: Items }) {
  return <NavList items={items} pathname={usePathname()} />;
}

function NavList({ items, pathname }: { items: Items; pathname: string | null }) {
  return (
    <ul className="flex items-center gap-0.5">
      {items.map((item) => {
        const active = pathname !== null && (pathname === item.href || pathname.startsWith(`${item.href}/`));
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative rounded-full px-3 py-1.5 text-[0.9375rem] transition-colors",
                active ? "text-ink after:absolute after:inset-x-3 after:-bottom-[13px] after:h-[2px] after:rounded-full after:bg-ink" : "text-ink-2 hover:text-ink",
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
