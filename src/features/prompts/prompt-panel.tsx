"use client";

import { IconDownload } from "@/components/icons";
import type { PromptSection } from "@/types/catalog";
import { CopyButton } from "@/components/ui/copy-button";
import { buttonClass } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { recordCopyAction } from "@/features/entitlements/actions";

function render(title: string, sections: PromptSection[]) {
  return [`# ${title}`, ...sections.map((s) => `## ${s.heading}\n\n${s.body.trim()}`)].join("\n\n") + "\n";
}

/** Full prompt with copy-all, per-section copy and .txt download. Only receives text the viewer may see. */
export function PromptPanel({ title, slug, sections, resourceSlug }: { title: string; slug: string; sections: PromptSection[]; resourceSlug?: string }) {
  const { toast } = useToast();
  const full = render(title, sections);
  const logCopy = resourceSlug ? () => void recordCopyAction(resourceSlug, "copy_prompt") : undefined;

  function download() {
    const blob = new Blob([full], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(`Downloaded ${slug}.txt`);
    logCopy?.();
  }

  return (
    <div className="overflow-hidden rounded-panel border border-rule bg-mat">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-sheet-2 px-4 py-3">
        <p className="text-sm text-graphite">
          {sections.length} sections, {full.split(/\s+/).length.toLocaleString()} words
        </p>
        <div className="flex flex-wrap gap-2">
          <CopyButton text={full} label="Copy prompt" variant="primary" copiedMessage="Prompt copied. Paste it into your AI tool." onCopied={logCopy} />
          <button type="button" onClick={download} className={buttonClass("outline", "sm")}>
            <IconDownload aria-hidden className="size-4" /> Download .txt
          </button>
        </div>
      </div>
      <ol className="divide-y divide-rule">
        {sections.map((s) => (
          <li key={s.heading} className="group grid gap-3 px-5 py-5 md:grid-cols-[180px_1fr_auto]">
            <h3 className="font-display text-base font-semibold text-ink">{s.heading}</h3>
            <div className="whitespace-pre-line font-mono text-[0.8rem] leading-relaxed text-ink-2">{s.body.trim()}</div>
            <div className="md:opacity-0 md:transition-opacity md:group-hover:opacity-100 md:group-focus-within:opacity-100">
              <CopyButton text={`## ${s.heading}\n\n${s.body.trim()}\n`} label="Copy section" variant="ghost" copiedMessage={`"${s.heading}" copied`} onCopied={logCopy} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
