import { ListingPage, listingMetadata, type ListingConfig } from "@/features/catalog/listing-page";
import { LinkButton } from "@/components/ui/button";

const config: ListingConfig = {
  path: "/prompts",
  title: "AI prompts",
  intro: "Structured build briefs for Claude Code, Cursor, ChatGPT and Codex: role, layout, type scale, colour values, motion timings, accessibility and acceptance criteria.",
  types: ["prompt"],
  actions: (
    <LinkButton href="/prompts/builder" variant="ink">
      Build a custom prompt
    </LinkButton>
  ),
};

export const metadata = listingMetadata(config);

export default function PromptsPage({ searchParams }: PageProps<"/prompts">) {
  return <ListingPage config={config} searchParams={searchParams} />;
}
