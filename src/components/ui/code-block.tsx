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
  const html = await codeToHtml(code, { lang: langMap[lang] ?? "text", theme: "github-dark-dimmed" });
  return (
    <figure className="stage overflow-hidden rounded-panel border border-stage-rule">
      <figcaption className="flex items-center justify-between gap-3 border-b border-stage-rule px-4 py-2.5">
        <span className="truncate font-mono text-xs text-stage-muted">{filename ?? lang}</span>
        <CopyButton text={code} label={copyLabel} variant="stage" copiedMessage={`${filename ?? "Code"} copied`} />
      </figcaption>
      <div className="code-surface max-h-[32rem] overflow-auto" dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  );
}
