import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * The DesignLike mark: a specimen slide lifted off the mat — an outlined mount
 * offset behind a solid one. Reads at 16px and scales to the hero.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-7", className)}>
      <rect x="3.5" y="7.5" width="19" height="19" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.45" />
      <rect x="9" y="3" width="20" height="20" rx="3.5" fill="var(--cobalt)" />
      <path d="M14 13.2h10M14 17.2h6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2 text-ink", className)} aria-label="DesignLike home">
      <LogoMark className="transition-transform duration-300 ease-spring-dl group-hover:-rotate-6" />
      <span className="font-display text-[1.3rem] font-bold leading-none tracking-[-0.035em]">DesignLike</span>
    </Link>
  );
}
