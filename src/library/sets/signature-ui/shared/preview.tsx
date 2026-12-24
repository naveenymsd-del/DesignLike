"use client";

import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import type { PreviewProps } from "@/library/preview-registry";
import { useReducedMotion } from "@/library/previews/_runtime";
import { engineJs, GRAIN_CSS, stageHtml, type OptionValue, type SigSpec } from "./kit";

type Mount = (root: HTMLElement, options: Record<string, OptionValue>) => () => void;

const engines = new Map<string, Mount>();

/**
 * Turns a spec's engine source into a callable function.
 *
 * The source is a constant string bundled with this module (never user input;
 * control values are passed as a plain options object). It is evaluated through
 * an inline <script> element, which the site CSP allows ('unsafe-inline'),
 * instead of eval/new Function, which production CSP forbids. Running the exact
 * string we ship keeps the preview and the downloadable code identical.
 */
function loadEngine(spec: SigSpec): Mount | null {
  const source = engineJs(spec);
  const cached = engines.get(source);
  if (cached) return cached;
  const slot = "__dlSignatureEngine";
  const w = window as unknown as Record<string, Mount | undefined>;
  const script = document.createElement("script");
  script.textContent = `window[${JSON.stringify(slot)}] = (function () {\n${source}\nreturn ${spec.fn};\n})();`;
  document.head.appendChild(script);
  script.remove();
  const mount = w[slot];
  delete w[slot];
  if (typeof mount !== "function") return null;
  engines.set(source, mount);
  return mount;
}

export function SigPreview({ spec, values, mode }: PreviewProps & { spec: SigSpec }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const markup = useMemo(() => stageHtml(spec, values), [spec, values]);
  const options = useMemo(() => spec.options(values), [spec, values]);
  const vars = useMemo(() => spec.vars(values), [spec, values]);
  const optionsKey = JSON.stringify(options);

  useEffect(() => {
    const host = hostRef.current;
    const root = host?.querySelector<HTMLElement>("." + spec.rootClass);
    if (!host || !root) return;
    const mount = loadEngine(spec);
    if (!mount) return;
    const opts: Record<string, OptionValue> = JSON.parse(optionsKey);
    const cleanup = mount(root, { ...opts, autoplay: true, maxDpr: mode === "card" ? 1.25 : 2, pageWide: false });
    return cleanup;
    // `markup` is a dependency so the engine re-mounts on the fresh DOM React just wrote.
  }, [spec, markup, optionsKey, mode, reduced]);

  return (
    <>
      <style href={`dl-sig-${spec.key}`} precedence="medium">
        {spec.css}
      </style>
      <style href="dl-sig-grain" precedence="medium">
        {GRAIN_CSS}
      </style>
      <div
        ref={hostRef}
        data-mode={mode}
        className={`${spec.stageClass} absolute inset-0`}
        style={vars as CSSProperties}
        dangerouslySetInnerHTML={{ __html: markup }}
      />
      {mode === "stage" ? (
        <p className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-full bg-black/45 px-3 py-1 text-xs text-white/85 backdrop-blur-sm">{spec.hint}</p>
      ) : null}
    </>
  );
}
