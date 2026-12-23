import Link from "next/link";
import { footerNav, site } from "@/config/site";
import { LogoMark } from "./logo";
import { NewsletterForm } from "@/features/newsletter/newsletter-form";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-rule bg-ink text-white/80">
      <div className="container-dl grid gap-12 py-16 lg:grid-cols-[1.2fr_2fr]">
        <div className="flex flex-col gap-6">
          <p className="inline-flex items-center gap-2 font-display text-2xl font-bold tracking-tight text-white">
            <LogoMark className="size-8 text-white" /> DesignLike
          </p>
          <p className="max-w-sm font-display text-3xl leading-tight text-white">{site.tagline}</p>
          <div className="max-w-sm">
            <p className="mb-2 text-sm">New resources, once a fortnight. No filler.</p>
            <NewsletterForm tone="dark" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {footerNav.map((group) => (
            <div key={group.title}>
              <h2 className="mb-3 font-sans text-sm font-semibold tracking-normal text-white">{group.title}</h2>
              <ul className="flex flex-col gap-2">
                {group.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-white/65 transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-dl flex flex-col gap-2 py-5 text-xs text-white/50 sm:flex-row sm:justify-between">
          <p>© 2026 DesignLike. Original work by DesignLike Studio and credited creators.</p>
          <p>Prices are shown in USD. Checkout is processed by PayPal.</p>
        </div>
      </div>
    </footer>
  );
}
