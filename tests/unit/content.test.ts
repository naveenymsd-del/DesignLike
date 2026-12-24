import { describe, expect, it } from "vitest";
import { sectionResources } from "@/content/resources-sections";
import { sectionPrompts } from "@/content/prompts/sections";
import { inspiration } from "@/content/inspiration";
import { blogPosts, faqs, helpArticles } from "@/content/editorial";
import { sectionPosters } from "@/posters/registry-sections";
import type { Price, Tier } from "@/types/catalog";

function priceMatchesTier(tier: Tier, price: Price | undefined) {
  return tier === "premium" ? price !== undefined && price.amountMinor > 0 && price.currency === "USD" : price === undefined;
}

describe("section resources", () => {
  it("has 20 sections with unique slugs", () => {
    expect(sectionResources).toHaveLength(20);
    const slugs = sectionResources.map((r) => r.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("are typed and categorised as sections", () => {
    for (const r of sectionResources) {
      expect(r.type).toBe("section");
      expect(r.category).toBe("sections");
      expect(r.sample).toBe(true);
    }
  });

  it("each promptSlug resolves to a section prompt", () => {
    const promptSlugs = new Set(sectionPrompts.map((p) => p.slug));
    for (const r of sectionResources) {
      expect(r.promptSlug, r.slug).toBeDefined();
      expect(promptSlugs.has(r.promptSlug as string), r.slug).toBe(true);
    }
  });

  it("premium sections have a price and free ones don't", () => {
    for (const r of sectionResources) {
      expect(priceMatchesTier(r.tier, r.price), r.slug).toBe(true);
      expect(r.license, r.slug).toBe(r.tier === "premium" ? "dl-standard" : "dl-free");
    }
  });

  it("never claims code or design files", () => {
    for (const r of sectionResources) {
      expect(r.files.every((f) => f.source === "prompt"), r.slug).toBe(true);
      expect(r.description, r.slug).not.toMatch(/figma file/i);
    }
  });
});

describe("section prompts", () => {
  it("have unique slugs and match section tiers", () => {
    const slugs = sectionPrompts.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const p of sectionPrompts) {
      const section = sectionResources.find((r) => r.slug === p.slug);
      expect(section, p.slug).toBeDefined();
      expect(p.tier, p.slug).toBe(section?.tier);
      expect(priceMatchesTier(p.tier, p.price), p.slug).toBe(true);
    }
  });

  it("are between 400 and 800 words", () => {
    for (const p of sectionPrompts) {
      const words = p.sections.map((s) => s.body).join(" ").split(/\s+/).filter(Boolean).length;
      expect(words, p.slug).toBeGreaterThanOrEqual(400);
      expect(words, p.slug).toBeLessThanOrEqual(800);
    }
  });
});

describe("posters", () => {
  it("every poster key used by sections, prompts and inspiration is registered", () => {
    const keys = [
      ...sectionResources.map((r) => r.preview.key),
      ...sectionPrompts.map((p) => p.poster),
      ...inspiration.map((i) => i.poster),
    ];
    for (const key of keys) expect(sectionPosters[key], key).toBeDefined();
  });
});

describe("inspiration", () => {
  it("has unique slugs", () => {
    const slugs = inspiration.map((i) => i.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("external entries have https URLs and credits", () => {
    const external = inspiration.filter((i) => i.origin === "external");
    expect(external.length).toBeGreaterThan(0);
    expect(external.length).toBeLessThanOrEqual(8);
    for (const i of external) {
      expect(i.externalUrl, i.slug).toMatch(/^https:\/\//);
      expect(i.externalCredit, i.slug).toBeTruthy();
      expect(i.notes, i.slug).toMatch(/external site/i);
    }
  });

  it("original entries have no external URL", () => {
    const original = inspiration.filter((i) => i.origin === "original");
    expect(original).toHaveLength(14);
    for (const i of original) {
      expect(i.externalUrl, i.slug).toBeUndefined();
      expect(i.externalCredit, i.slug).toBeUndefined();
    }
  });

  it("related resources point at known sections", () => {
    const sectionSlugs = new Set(sectionResources.map((r) => r.slug));
    for (const i of inspiration) {
      for (const s of i.relatedResourceSlugs) expect(sectionSlugs.has(s), `${i.slug} -> ${s}`).toBe(true);
    }
  });
});

describe("editorial", () => {
  it("has the expected counts and unique slugs", () => {
    expect(blogPosts).toHaveLength(4);
    expect(helpArticles).toHaveLength(10);
    expect(faqs).toHaveLength(18);
    const slugs = [...blogPosts, ...helpArticles].map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});
