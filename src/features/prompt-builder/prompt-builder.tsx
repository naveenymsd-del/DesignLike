"use client";

import { IconDownload, IconReset } from "@/components/icons";
import { useId, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Field, Select } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import {
  composePrompt,
  renderComposedPrompt,
  defaultPromptBuilderOptions,
  optionGroups,
  type PromptBuilderOptionKey,
  type PromptBuilderOptions,
} from "@/content/prompt-builder";

/** Groups with this many options or fewer render as radio groups; larger ones as selects. */
const RADIO_MAX = 4;

function slugifyTitle(title: string) {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "prompt"
  );
}

export function PromptBuilder() {
  const baseId = useId();
  const [options, setOptions] = useState<PromptBuilderOptions>(defaultPromptBuilderOptions);

  const composed = useMemo(() => composePrompt(options), [options]);
  const text = useMemo(() => renderComposedPrompt(composed), [composed]);
  const wordCount = useMemo(() => text.split(/\s+/).filter(Boolean).length, [text]);

  function update(key: PromptBuilderOptionKey, value: string) {
    setOptions((prev) => ({ ...prev, [key]: value }));
  }

  function download() {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slugifyTitle(composed.title)}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    // Revoke on the next tick so the download has started.
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  const isDefault = optionGroups.every((g) => options[g.key] === defaultPromptBuilderOptions[g.key]);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
      <form
        aria-label="Prompt options"
        className="flex flex-col gap-6 rounded-panel border border-rule bg-sheet p-5 shadow-lift-0 sm:p-6"
        onSubmit={(e) => e.preventDefault()}
      >
        {optionGroups.map((group) => {
          const id = `${baseId}-${group.key}`;
          if (group.options.length <= RADIO_MAX) {
            return (
              <fieldset key={group.key} className="flex flex-col gap-2">
                <legend className="mb-2 text-sm font-medium text-ink">{group.label}</legend>
                <div className="grid grid-cols-1 gap-2 xs:grid-cols-2">
                  {group.options.map((o) => {
                    const checked = options[group.key] === o.value;
                    return (
                      <label
                        key={o.value}
                        className={cn(
                          "flex cursor-pointer gap-2.5 rounded-control border px-3 py-2.5 transition-colors duration-150",
                          "has-[:focus-visible]:shadow-[var(--focus)]",
                          checked ? "border-cobalt bg-cobalt-wash" : "border-rule bg-sheet hover:border-graphite",
                        )}
                      >
                        <input
                          type="radio"
                          name={id}
                          value={o.value}
                          checked={checked}
                          onChange={() => update(group.key, o.value)}
                          className="mt-1 size-4 shrink-0 accent-[var(--cobalt)] focus-visible:shadow-none"
                        />
                        <span className="flex flex-col">
                          <span className="text-sm font-medium text-ink">{o.label}</span>
                          <span className="text-xs text-graphite">{o.hint}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            );
          }
          const current = group.options.find((o) => o.value === options[group.key]);
          return (
            <Field key={group.key} id={id} label={group.label} hint={current?.hint}>
              <Select
                id={id}
                value={options[group.key]}
                aria-describedby={`${id}-hint`}
                onChange={(e) => update(group.key, e.target.value)}
              >
                {group.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </Field>
          );
        })}
      </form>

      <section aria-labelledby={`${baseId}-preview`} className="flex flex-col gap-3 lg:sticky lg:top-24">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id={`${baseId}-preview`} className="text-xl">
              Prompt preview
            </h2>
            <p aria-live="polite" className="text-sm text-graphite">
              {composed.sections.length} sections, {wordCount.toLocaleString("en-US")} words
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={text} label="Copy prompt" copiedMessage="Prompt copied to clipboard" variant="primary" />
            <Button variant="outline" size="sm" onClick={download} icon={<IconDownload aria-hidden className="size-4" />}>
              Download .txt
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setOptions(defaultPromptBuilderOptions)}
              disabled={isDefault}
              icon={<IconReset aria-hidden className="size-4" />}
            >
              Reset
            </Button>
          </div>
        </div>
        <pre
          tabIndex={0}
          aria-label="Generated prompt"
          className="stage max-h-[70vh] overflow-auto whitespace-pre-wrap break-words rounded-panel border border-stage-rule bg-stage p-5 font-mono text-[0.8rem] leading-relaxed text-stage-text sm:p-6"
        >
          {text}
        </pre>
      </section>
    </div>
  );
}
