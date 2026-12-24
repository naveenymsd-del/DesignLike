import type { Metadata } from "next";
import Link from "next/link";
import { tools } from "@/tools";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Design tools",
  description: "Gradient, shadow, palette, ASCII, typography and layout tools that run in your browser and output CSS you can paste.",
  alternates: { canonical: "/tools" },
};

export default function ToolsPage() {
  return (
    <>
      <PageHeader
        title="Design tools"
        intro="Small, sharp tools that output CSS you can paste. Everything runs in your browser; images you load stay on your device."
      />
      <section className="px-2.5 pb-24 pt-4">
        <ul className="grid grid-cols-1 gap-x-2.5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tools.map((t) => (
            <li key={t.slug}>
              <Link
                href={`/tools/${t.slug}`}
                className="group flex h-full flex-col gap-3"
              >
                <span className="block aspect-[16/10] overflow-hidden rounded-card">
                  <span aria-hidden className="block h-full w-full transition-transform duration-700 ease-expo-dl group-hover:scale-[1.02]" style={{ background: t.swatch }} />
                </span>
                <span className="flex flex-1 flex-col gap-1 px-0.5">
                  <span className="text-[1.15rem] text-ink">{t.name}</span>
                  <span className="text-sm text-ink-2">{t.summary}</span>
                  <span className="mt-auto pt-2 text-xs text-graphite">Outputs {t.outputs.join(", ")}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
