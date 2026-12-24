import { describe, expect, it } from "vitest";
import { conceptResources } from "@/content/resources-concepts";
import { conceptPrompts } from "@/content/prompts/concepts";
import { prompts, getPrompt, renderPrompt } from "@/content/prompts";
import { conceptPosters } from "@/posters/registry-concepts";
import { hasPoster } from "@/posters";
import {
  composePrompt,
  defaultPromptBuilderOptions,
  promptTemplateSeed,
  renderComposedPrompt,
} from "@/content/prompt-builder";

const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

describe("prompt catalogue", () => {
  it("has unique prompt slugs", () => {
    const slugs = prompts.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("ships 15 concept briefs and 8 standalone prompts", () => {
    expect(conceptResources).toHaveLength(15);
    expect(conceptPrompts).toHaveLength(23);
    expect(conceptPrompts.filter((p) => p.category === "prompts")).toHaveLength(8);
  });

  it("gives every prompt a registered poster", () => {
    for (const p of prompts) expect(hasPoster(p.poster), p.slug).toBe(true);
    for (const p of conceptPrompts) expect(conceptPosters[p.poster], p.slug).toBeDefined();
  });

  it("prices premium prompts and leaves free ones unpriced", () => {
    for (const p of conceptPrompts) {
      if (p.tier === "premium") {
        expect(p.price?.currency, p.slug).toBe("USD");
        expect(p.price?.amountMinor, p.slug).toBeGreaterThanOrEqual(300);
        expect(p.price?.amountMinor, p.slug).toBeLessThanOrEqual(900);
      } else {
        expect(p.price, p.slug).toBeUndefined();
      }
    }
  });

  it("keeps full prompts substantial", () => {
    for (const p of conceptPrompts) {
      const words = wordCount(p.sections.map((s) => s.body).join(" "));
      expect(words, p.slug).toBeGreaterThanOrEqual(850);
      expect(p.sections.length, p.slug).toBeGreaterThanOrEqual(9);
    }
  });

  it("renders every section heading into the copied text", () => {
    for (const p of prompts) {
      const text = renderPrompt(p);
      expect(text.startsWith(`# ${p.title}`)).toBe(true);
      for (const s of p.sections) expect(text, `${p.slug}: ${s.heading}`).toContain(`## ${s.heading}`);
    }
  });
});

describe("concept resources", () => {
  it("has unique slugs", () => {
    const slugs = conceptResources.map((r) => r.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("links each concept to an existing prompt and poster", () => {
    for (const r of conceptResources) {
      expect(r.promptSlug, r.slug).toBeDefined();
      const prompt = getPrompt(r.promptSlug ?? "");
      expect(prompt, r.slug).toBeDefined();
      expect(prompt?.tier, r.slug).toBe(r.tier);
      expect(r.preview.kind).toBe("poster");
      expect(hasPoster(r.preview.key), r.slug).toBe(true);
      expect(r.files[0]?.source).toBe("prompt");
    }
  });

  it("prices premium concepts and leaves free ones unpriced", () => {
    for (const r of conceptResources) {
      if (r.tier === "premium") {
        expect(r.price?.currency, r.slug).toBe("USD");
        expect(r.price?.amountMinor, r.slug).toBeGreaterThanOrEqual(1200);
        expect(r.price?.amountMinor, r.slug).toBeLessThanOrEqual(3000);
        expect(r.license).toBe("dl-standard");
      } else {
        expect(r.price, r.slug).toBeUndefined();
        expect(r.license).toBe("dl-free");
      }
    }
  });

  it("does not claim source code or design files", () => {
    for (const r of conceptResources) {
      expect(r.description, r.slug).not.toMatch(/figma file|download(able)? (the )?source|includes? source code/i);
    }
  });
});

describe("prompt builder", () => {
  it("is deterministic", () => {
    expect(composePrompt(defaultPromptBuilderOptions)).toEqual(composePrompt({ ...defaultPromptBuilderOptions }));
  });

  it("changes output when options change", () => {
    const base = renderComposedPrompt(composePrompt(defaultPromptBuilderOptions));
    const dark = renderComposedPrompt(composePrompt({ ...defaultPromptBuilderOptions, theme: "dark" }));
    const fintech = renderComposedPrompt(composePrompt({ ...defaultPromptBuilderOptions, industry: "fintech" }));
    expect(dark).not.toBe(base);
    expect(fintech).not.toBe(base);
  });

  it("renders the same text as renderPrompt and fills every placeholder", () => {
    const composed = composePrompt(defaultPromptBuilderOptions);
    const text = renderComposedPrompt(composed);
    expect(text).toBe(renderPrompt(composed));
    expect(text).not.toMatch(/\{\{\s*\w+\s*\}\}/);
    for (const s of composed.sections) expect(text).toContain(`## ${s.heading}`);
  });

  it("exports seedable templates with unique keys", () => {
    const keys = promptTemplateSeed.map((t) => t.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(promptTemplateSeed.some((t) => t.kind === "section")).toBe(true);
    expect(promptTemplateSeed.some((t) => t.kind === "option")).toBe(true);
  });
});
