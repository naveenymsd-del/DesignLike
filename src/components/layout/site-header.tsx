import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "./logo";
import { NavLinks } from "./nav-links";
import { MobileNav } from "./mobile-nav";
import { UserMenu } from "./user-menu";
import { HeaderShell } from "./header-shell";
import { NavMenu } from "./nav-menu";
import { componentsNav, mobileNav, resourcesNav, shellNav, templatesNav } from "./nav-config";
import { LinkButton } from "@/components/ui/button";

/** Full-width white bar: logo and library links on the left, pricing and account on the right. */
export function SiteHeader() {
  return (
    <HeaderShell>
      <div className="flex h-16 items-center gap-8 px-[var(--gutter)]">
        <Logo />
        <nav aria-label="Primary" className="hidden items-center lg:flex">
          <NavLinks items={shellNav.slice(0, 1)} />
          <NavMenu label="components" items={componentsNav} />
          <NavMenu label="resources" items={resourcesNav} />
          <NavMenu label="templates" items={templatesNav} />
          <NavLinks items={shellNav.slice(1)} />
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <Link href="/pricing" className="hidden rounded-full px-3 py-1.5 text-[0.9375rem] text-ink-2 transition-colors hover:text-ink lg:inline-block">
            pricing
          </Link>
          <Suspense fallback={<GuestActions />}>
            <UserMenu fallback={<GuestActions />} />
          </Suspense>
          <MobileNav items={mobileNav} />
        </div>
      </div>
    </HeaderShell>
  );
}

function GuestActions() {
  return (
    <div className="hidden items-center gap-2 md:flex">
      <LinkButton href="/sign-in" variant="ghost" size="sm" className="px-3 text-[0.9375rem] font-normal text-ink-2 hover:bg-transparent hover:text-ink">
        sign in
      </LinkButton>
      <LinkButton href="/sign-up" variant="primary" size="sm" className="px-4">
        create account
      </LinkButton>
    </div>
  );
}
