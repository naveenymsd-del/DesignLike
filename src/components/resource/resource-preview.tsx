import type { Resource } from "@/types/catalog";
import { getLibraryEntry } from "@/library";
import { LivePreview } from "@/library/live-preview";
import { posterSpecFor } from "@/library/poster-palette";
import { cardStillFor } from "@/library/card-stills";
import { Poster } from "@/posters";
import { cn } from "@/lib/utils";

export function defaultValues(libraryKey: string) {
  const entry = getLibraryEntry(libraryKey);
  return entry ? Object.fromEntries(entry.controls.map((c) => [c.name, c.default])) : {};
}

/** The still a live piece shows until it mounts: derived on the server from the entry's own palette and tone. */
export function posterFor(libraryKey: string) {
  const entry = getLibraryEntry(libraryKey);
  return entry ? posterSpecFor(entry) : undefined;
}

/** Picks a live preview (library component) or a static poster composition. */
export function ResourcePreview({
  resource,
  className,
  mode = "card",
  priority = false,
}: {
  resource: Pick<Resource, "title" | "preview" | "libraryKey" | "summary">;
  className?: string;
  mode?: "card" | "stage";
  /** Card is above the fold: load its still eagerly. */
  priority?: boolean;
}) {
  const label = `Preview of ${resource.title}: ${resource.summary}`;
  if (resource.preview.kind === "live" && resource.libraryKey) {
    return (
      <LivePreview
        libraryKey={resource.libraryKey}
        values={defaultValues(resource.libraryKey)}
        poster={posterFor(resource.libraryKey)}
        still={mode === "card" ? cardStillFor(resource.libraryKey) : undefined}
        priority={priority}
        mode={mode}
        label={label}
        className={cn("h-full w-full", className)}
      />
    );
  }
  if (mode === "card") {
    // Posters are laid out for page-sized frames. In a gallery card, render them at twice
    // the card's size and scale down, so the composition reads like a thumbnail, not a reflow.
    return (
      <div className={cn("relative h-full w-full overflow-hidden", className)}>
        <div className="absolute left-0 top-0 h-[200%] w-[200%] origin-top-left scale-50">
          <Poster posterKey={resource.preview.key} label={label} className="h-full w-full" />
        </div>
      </div>
    );
  }
  return <Poster posterKey={resource.preview.key} label={label} className={cn("h-full w-full", className)} />;
}
