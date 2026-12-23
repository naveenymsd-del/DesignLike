import { Suspense } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { primaryNav } from "@/config/site";
import { Logo } from "./logo";
import { NavLinks } from "./nav-links";
import { MobileNav } from "./mobile-nav";
import { UserMenu } from "./user-menu";
import { LinkButton } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-rule-soft bg-mat/85 backdrop-blur-md supports-[backdrop-filter]:bg-mat/70">
      <div className="container-dl flex h-16 items-center gap-6">
        <Logo />
        <nav aria-label="Primary" className="hidden lg:block">
          <NavLinks items={primaryNav} />
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/search"
            className="inline-flex h-10 items-center gap-2 rounded-control border border-rule bg-sheet/70 px-3 text-sm text-graphite transition-colors hover:border-ink hover:text-ink"
          >
            <Search aria-hidden className="size-4" />
            <span className="hidden sm:inline">Search the library</span>
            <span className="sr-only sm:hidden">Search</span>
          </Link>
          <Suspense fallback={<GuestActions />}>
            <UserMenu fallback={<GuestActions />} />
          </Suspense>
          <MobileNav items={primaryNav} />
        </div>
      </div>
    </header>
  );
}

function GuestActions() {
  return (
    <div className="hidden items-center gap-2 md:flex">
      <LinkButton href="/sign-in" variant="ghost" size="sm">
        Sign in
      </LinkButton>
      <LinkButton href="/sign-up" variant="ink" size="sm">
        Get started
      </LinkButton>
    </div>
  );
}
