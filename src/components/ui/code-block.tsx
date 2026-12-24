import { cacheLife } from "next/cache";
import { codeToHtml } from "shiki";
import { CopyButton } from "./copy-button";

const langMap: Record<string, string> = {
  tsx: "tsx",
  ts: "ts",
  css: "css",
  html: "html",
  bash: "bash",
  json: "json",
  text: "text",
  md: "markdown",
};

/** Cached so the highlighter's internal timing reads never block prerendering. */
async function highlight(code: string, lang: string) {
  "use cache";
  cacheLife("max");
  return codeToHtml(code, { lang, theme: "github-dark-dimmed" });
}

/** Server component: highlights code with Shiki at render time, ships no highlighter JS to the client. */
export async function CodeBlock({
  code,
  lang = "tsx",
  filename,
  copyLabel = "Copy code",
}: {
  code: string;
  lang?: keyof typeof langMap;
  filename?: string;
  copyLabel?: string;
}) {
  const html = await highlight(code, langMap[lang] ?? "text");
  return (
    <figure className="stage overflow-hidden rounded-panel border border-stage-rule ">
      <figcaption className="flex items-center justify-between gap-3 border-b border-stage-rule bg-white/[0.02] px-4 py-2.5">
        <span className="truncate text-xs font-medium text-stage-muted">{filename ?? lang}</span>
        <CopyButton text={code} label={copyLabel} variant="stage" copiedMessage={`${filename ?? "Code"} copied`} />
      </figcaption>
      <div className="code-surface max-h-[32rem] overflow-auto" dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  );
}
