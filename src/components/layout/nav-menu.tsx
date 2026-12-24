"use client";

import { IconChevronDown } from "@/components/icons";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";

/** Lowercase nav item that opens a small list of links. Closes on outside click, Escape or navigation. */
export function NavMenu({ label, items }: { label: string; items: readonly { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[0.9375rem] transition-colors hover:text-ink ${open ? "text-ink" : "text-ink-2"}`}
      >
        {label}
        <IconChevronDown aria-hidden className={`size-3.5 opacity-60 transition-transform duration-300 ease-out-dl ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul id={id} className="absolute left-0 top-11 w-56 origin-top-left rounded-panel border border-rule bg-mat/95 p-1.5 shadow-lift-2 backdrop-blur-xl [animation:dl-rise_220ms_var(--ease-expo)]">
          {items.map((i) => (
            <li key={i.href}>
              <Link href={i.href} onClick={() => setOpen(false)} className="block rounded-[10px] px-3 py-2 text-[0.9375rem] text-ink-2 transition-colors hover:bg-sheet-2 hover:text-ink">
                {i.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
