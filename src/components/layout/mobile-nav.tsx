"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { LogoMark } from "./logo";

export function MobileNav({ items }: { items: readonly { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  // Close when navigating
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex size-10 items-center justify-center rounded-control border border-rule bg-sheet text-ink"
        aria-label="Open menu"
        aria-haspopup="dialog"
      >
        <Menu aria-hidden className="size-5" />
      </button>
      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        aria-label="Site menu"
        className="m-0 h-dvh max-h-none w-full max-w-none bg-mat p-0 text-ink backdrop:bg-ink/40 open:[animation:dl-rise_var(--dur-base)_var(--ease-out)]"
      >
        <div className="mat-grid flex h-full flex-col">
          <div className="container-dl flex h-16 items-center justify-between border-b border-rule-soft">
            <span className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight">
              <LogoMark /> DesignLike
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex size-10 items-center justify-center rounded-control border border-rule bg-sheet"
              aria-label="Close menu"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>
          <nav aria-label="Mobile" className="container-dl flex-1 overflow-y-auto py-6">
            <ul className="flex flex-col">
              {items.map((item) => (
                <li key={item.href} className="border-b border-rule-soft">
                  <Link href={item.href} className="block py-4 font-display text-3xl font-semibold tracking-tight">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8 grid grid-cols-2 gap-3">
              <Link href="/sign-in" className="rounded-control border border-rule bg-sheet py-3 text-center font-medium">
                Sign in
              </Link>
              <Link href="/sign-up" className="rounded-control bg-ink py-3 text-center font-medium text-white">
                Get started
              </Link>
            </div>
          </nav>
        </div>
      </dialog>
    </div>
  );
}
