import Link from "next/link";
import { cn } from "@/lib/utils";

/** The DesignLike mark: a frame lifted off the one behind it. Solid ink, no ornament. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-7", className)}>
      <rect x="3.5" y="8.5" width="19" height="19" rx="5" fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.28" />
      <rect x="9" y="3.5" width="19.5" height="19.5" rx="5.5" fill="currentColor" />
      <path d="M14 12.6h9.5M14 16.8h5.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Wordmark set lowercase on purpose: the interface speaks in lowercase. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2 text-ink", className)} aria-label="DesignLike home">
      <LogoMark className="size-[26px] transition-transform duration-500 ease-spring-dl group-hover:-rotate-[8deg]" />
      <span className="font-display text-[1.25rem] font-semibold leading-none tracking-[-0.045em]">designlike</span>
    </Link>
  );
}
