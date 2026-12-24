import type { Metadata } from "next";
import { PromptBuilder } from "@/features/prompt-builder/prompt-builder";

export const metadata: Metadata = {
  title: "Prompt builder",
  description:
    "Assemble a detailed website build prompt for Claude Code, Cursor, ChatGPT or Codex. Pick an industry, style, layout and stack, then copy or download the result.",
};

export default function PromptBuilderPage() {
  return (
    <div className="container-dl py-12 sm:py-16">
      <header className="mb-10 max-w-3xl">
        <h1 className="text-[length:var(--text-h2)]">Prompt builder</h1>
        <p className="mt-4 text-lg text-ink-2">
          Choose the kind of site you want and how it should look, move and be built. The builder assembles a structured
          brief with real palettes, type scales, timings and acceptance criteria, ready to paste into your AI coding tool.
        </p>
        <p className="mt-2 text-sm text-graphite">
          Everything is assembled in your browser from fixed templates. Nothing is sent to an AI service.
        </p>
      </header>
      <PromptBuilder />
    </div>
  );
}
