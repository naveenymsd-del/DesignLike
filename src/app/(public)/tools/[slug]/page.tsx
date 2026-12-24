import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTool, tools } from "@/tools";
import { PageHeader } from "@/components/layout/page-header";
import { ToolMount } from "@/tools/tool-mount";

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tools/[slug]">): Promise<Metadata> {
  const tool = getTool((await params).slug);
  if (!tool) return { title: "Tool not found", robots: { index: false } };
  return { title: tool.name, description: tool.summary, alternates: { canonical: `/tools/${tool.slug}` } };
}

export default async function ToolPage({ params }: PageProps<"/tools/[slug]">) {
  const tool = getTool((await params).slug);
  if (!tool) notFound();
  return (
    <>
      <PageHeader title={tool.name} intro={tool.description} crumbs={[{ href: "/tools", label: "Tools" }]} />
      <section className="container-dl py-10">
        <ToolMount slug={tool.slug} name={tool.name} />
      </section>
    </>
  );
}
