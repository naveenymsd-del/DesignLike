import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getCatalog } from "@/features/catalog/queries";
import { inspiration } from "@/content/inspiration";
import { tools } from "@/tools";
import { blogPosts, helpArticles } from "@/content/editorial";
import { legalDocs } from "@/content/legal";
import { creators } from "@/content/creators";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { resources } = await getCatalog();
  const u = (path: string, lastModified?: string, priority = 0.6): MetadataRoute.Sitemap[number] => ({
    url: `${site.url}${path}`,
    lastModified: lastModified ? new Date(lastModified) : undefined,
    priority,
  });
  const statics = ["", "/explore", "/templates", "/sections", "/ui-components", "/components", "/backgrounds", "/3d", "/prompts", "/prompts/builder", "/inspiration", "/tools", "/free", "/premium", "/pricing", "/about", "/contact", "/help", "/faq", "/blog", "/collections", "/creators/apply"];
  return [
    ...statics.map((p) => u(p, undefined, p === "" ? 1 : 0.8)),
    ...resources.map((r) => u(`/resources/${r.slug}`, r.updatedAt, 0.7)),
    ...inspiration.map((i) => u(`/inspiration/${i.slug}`)),
    ...tools.map((t) => u(`/tools/${t.slug}`)),
    ...blogPosts.map((p) => u(`/blog/${p.slug}`, p.publishedAt)),
    ...helpArticles.map((a) => u(`/help/${a.slug}`, undefined, 0.4)),
    ...legalDocs.map((d) => u(`/legal/${d.slug}`, d.updated, 0.3)),
    ...creators.map((c) => u(`/creators/${c.slug}`)),
  ];
}
