"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function NavLinks({ items }: { items: readonly { href: string; label: string }[] }) {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-1">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative rounded-md px-3 py-2 text-[0.9rem] transition-colors",
                active ? "text-ink" : "text-graphite hover:text-ink",
              )}
            >
              {item.label}
              {active && <span aria-hidden className="absolute inset-x-3 -bottom-[13px] h-[2px] rounded-full bg-cobalt" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
