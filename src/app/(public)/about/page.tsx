import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { LinkButton } from "@/components/ui/button";

export const metadata: Metadata = { title: "About", description: "DesignLike is a library of original, live design resources for people who refuse ordinary interfaces.", alternates: { canonical: "/about" } };

export default function AboutPage() {
  return (
    <>
      <PageHeader title="A light table for interface work" intro="DesignLike is a library of original design resources you can see working before you use them." />
      <section className="container-dl grid gap-12 py-14 lg:grid-cols-2">
        <div className="prose-dl text-[1.1rem] leading-[1.75]">
          <p>Designers used to lay slides on a light table to compare them side by side. We built DesignLike around the same idea: put the real thing on the table, in good light, and let you judge it with your own eyes.</p>
          <p>That&apos;s why components run live on the page, why every setting you change ends up in the code you copy, and why prompts spell out exactly what &ldquo;done&rdquo; means.</p>
          <p>The launch catalogue was designed and coded from scratch by DesignLike Studio. Creators join through an application and every submission is reviewed before it&apos;s published.</p>
        </div>
        <div className="flex flex-col gap-6">
          {[
            ["Original first", "We make our own work and label external references as external."],
            ["Live over pictures", "If it moves, you can watch it move and change how it moves."],
            ["Plain terms", "Licences, prices and refunds written so anyone can follow them."],
          ].map(([t, b]) => (
            <div key={t} className="rounded-panel border border-rule bg-sheet p-6">
              <h2 className="font-display text-xl font-semibold">{t}</h2>
              <p className="mt-2 text-ink-2">{b}</p>
            </div>
          ))}
          <LinkButton href="/explore" variant="ink" className="self-start">Explore the library</LinkButton>
        </div>
      </section>
    </>
  );
}
