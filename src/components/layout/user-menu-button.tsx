"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { signOutAction } from "@/features/auth/actions";

export function UserMenuButton({
  name,
  email,
  links,
  children,
}: {
  name: string;
  email: string;
  links: { href: string; label: string }[];
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const initial = name.trim().charAt(0).toUpperCase() || "D";

  return (
    <div ref={ref} className="relative">
      {children}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-9 max-w-[14rem] items-center gap-2 rounded-full border border-rule bg-mat pl-1 pr-3.5 text-sm font-medium text-ink hover:border-ink"
      >
        <span aria-hidden className="grid size-7 place-items-center rounded-full bg-ink text-xs font-semibold text-white">
          {initial}
        </span>
        <span className="truncate lowercase">{name}</span>
        <span className="sr-only">, account menu</span>
      </button>
      {open && (
        <div
          id={menuId}
          className="absolute right-0 top-12 w-60 overflow-hidden rounded-panel border border-rule bg-mat shadow-lift-2 [animation:dl-rise_var(--dur-fast)_var(--ease-out)]"
        >
          <div className="border-b border-rule-soft px-4 py-3">
            <p className="truncate text-sm font-semibold">{name}</p>
            <p className="truncate text-xs text-graphite">{email}</p>
          </div>
          <ul className="py-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} className="block px-4 py-2 text-sm hover:bg-sheet-2">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <form action={signOutAction} className="border-t border-rule-soft">
            <button type="submit" className="w-full px-4 py-2.5 text-left text-sm text-danger hover:bg-danger-wash">
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
