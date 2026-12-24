import Link from "next/link";
import { footerNav, site } from "@/config/site";
import { Logo } from "./logo";
import { NewsletterForm } from "@/features/newsletter/newsletter-form";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-rule bg-mat text-ink-2">
      <div className="grid gap-14 px-[var(--gutter)] pb-14 pt-16 lg:grid-cols-[1.1fr_2fr]">
        <div className="flex flex-col gap-6">
          <Logo />
          <p className="max-w-sm text-[1.75rem] font-semibold leading-[1.05] tracking-[-0.04em] text-ink">{site.tagline}</p>
          <div className="max-w-sm">
            <p className="mb-3 text-[0.875rem] text-graphite">New resources, once a fortnight. No filler.</p>
            <NewsletterForm />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 xl:grid-cols-5">
          {footerNav.map((group) => (
            <div key={group.title}>
              <h2 className="mb-4 font-sans text-[0.8125rem] font-medium lowercase tracking-normal text-ink">{group.title}</h2>
              <ul className="flex flex-col gap-2.5">
                {group.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="rounded-sm text-[0.875rem] lowercase text-graphite transition-colors hover:text-ink">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2 border-t border-rule px-[var(--gutter)] py-6 text-[0.8125rem] text-graphite sm:flex-row sm:justify-between">
        <p>© 2026 DesignLike. Original work by DesignLike Studio and credited creators.</p>
        <p>Prices are shown in USD. Checkout is processed by PayPal.</p>
      </div>
    </footer>
  );
}
