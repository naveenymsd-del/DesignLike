import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { site } from "@/config/site";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <main id="main" className="mx-auto flex w-full max-w-[25rem] flex-1 flex-col justify-center py-12">
          {children}
        </main>
        <nav aria-label="Legal" className="flex gap-4 text-xs text-graphite">
          <Link href="/legal/privacy" className="hover:text-ink">
            Privacy
          </Link>
          <Link href="/legal/terms" className="hover:text-ink">
            Terms
          </Link>
        </nav>
      </div>
      <aside aria-hidden className="stage relative hidden overflow-hidden lg:block">
        <div className="absolute inset-0 [background:radial-gradient(60%_50%_at_70%_30%,rgba(36,51,255,0.55),transparent_70%),radial-gradient(40%_40%_at_20%_80%,rgba(201,168,106,0.28),transparent_70%)]" />
        <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:32px_32px]" />
        <div className="absolute bottom-12 left-12 right-12">
          <p className="font-display text-[clamp(2.5rem,4.5vw,4.5rem)] font-bold leading-[0.95] tracking-tight text-stage-text">{site.tagline}</p>
        </div>
      </aside>
    </div>
  );
}
