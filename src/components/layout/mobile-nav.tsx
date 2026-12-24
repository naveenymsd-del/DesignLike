"use client";

import { IconClose, IconMenu } from "@/components/icons";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Logo } from "./logo";

export function MobileNav({ items }: { items: readonly { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex size-10 items-center justify-center rounded-full bg-sheet-2 text-ink hover:bg-rule"
        aria-label="Open menu"
        aria-haspopup="dialog"
      >
        <IconMenu aria-hidden className="size-5" />
      </button>
      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        aria-label="Site menu"
        className="m-0 h-dvh max-h-none w-full max-w-none bg-mat p-0 text-ink backdrop:bg-ink/30 open:[animation:dl-fade_var(--dur-base)_var(--ease-out)]"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between px-[var(--gutter)]">
            <Logo />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex size-10 items-center justify-center rounded-full bg-sheet-2"
              aria-label="Close menu"
            >
              <IconClose aria-hidden className="size-5" />
            </button>
          </div>
          <nav
            aria-label="Mobile"
            className="flex flex-1 flex-col overflow-y-auto px-[var(--gutter)] pb-6 pt-4"
            onClick={(e) => {
              // Close when a link is followed.
              if ((e.target as HTMLElement).closest("a")) setOpen(false);
            }}
          >
            <ul className="flex flex-col">
              {items.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="block py-2 font-display text-[1.875rem] font-semibold leading-tight tracking-[-0.04em] text-ink transition-colors hover:text-graphite">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-auto grid grid-cols-2 gap-3 pt-8">
              <Link href="/sign-in" className="rounded-full border border-rule py-3 text-center font-medium">
                sign in
              </Link>
              <Link href="/sign-up" className="rounded-full bg-ink py-3 text-center font-medium text-white">
                create account
              </Link>
            </div>
          </nav>
        </div>
      </dialog>
    </div>
  );
}
