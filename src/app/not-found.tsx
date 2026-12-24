import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mat-grid flex flex-1 items-center">
        <div className="container-dl flex flex-col items-start gap-6 py-24">
          <p className="font-display text-[length:var(--text-mega)] font-extrabold leading-none tracking-tighter text-ink/15">404</p>
          <h1 className="text-[length:var(--text-h2)] font-bold">This slide isn&apos;t on the table</h1>
          <p className="max-w-lg text-lg text-ink-2">The page moved, was unpublished, or the address has a typo. The library is the best place to pick up again.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/explore" className={buttonClass("ink", "lg")}>Explore the library</Link>
            <Link href="/search" className={buttonClass("outline", "lg")}>Search</Link>
          </div>
        </div>
      </main>
    </>
  );
}
