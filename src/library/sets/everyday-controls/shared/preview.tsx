"use client";

import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import type { PreviewProps } from "@/library/preview-registry";
import { useReducedMotion } from "@/library/previews/_runtime";
import { engineJs, rootHtml, type EcSpec, type OptionValue } from "./kit";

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
function loadEngine(spec: EcSpec): Mount | null {
  const source = engineJs(spec);
  const cached = engines.get(source);
  if (cached) return cached;
  const slot = "__dlEverydayEngine";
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

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 0.09'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

const VIGNETTE: CSSProperties = { background: "radial-gradient(125% 100% at 50% 42%, transparent 58%, rgba(10,8,6,.2) 100%)" };
/** Fractal noise at ~9% alpha, blended soft-light: reads as 2-4% film grain. */
const GRAIN_LAYER: CSSProperties = { backgroundImage: GRAIN, backgroundSize: "140px 140px", mixBlendMode: "soft-light" };

const HINT: CSSProperties = {
  color: "#4a4a52",
  background: "rgba(255,255,255,.74)",
  backdropFilter: "blur(6px)",
  padding: "4px 10px",
  borderRadius: 999,
  fontFamily: "var(--font-sans)",
};

export function EcPreview({ spec, values, mode }: PreviewProps & { spec: EcSpec }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const markup = useMemo(() => rootHtml(spec, values), [spec, values]);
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
    // Scale the piece to fill the frame like a product shot (preview only).
    const fill = (mode === "card" ? spec.fit?.card ?? 0.8 : spec.fit?.stage ?? 0.55);
    const fit = () => {
      const w = root.offsetWidth || 1;
      const h = root.offsetHeight || 1;
      const s = Math.min((host.clientWidth * fill) / w, (host.clientHeight * (fill + 0.12)) / h, mode === "card" ? 1.1 : 1.6);
      root.style.scale = s.toFixed(3);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(host);
    fit();
    const cleanup = mount(root, { ...opts, autoplay: true, maxDpr: mode === "card" ? 1.25 : 2 });
    return () => {
      ro.disconnect();
      cleanup();
    };
    // `markup` is a dependency so the engine re-mounts on the fresh DOM React just wrote.
  }, [spec, markup, optionsKey, mode, reduced]);

  return (
    <>
      <style href={`dl-ec-${spec.key}`} precedence="medium">
        {spec.css + (spec.previewCss ?? "")}
      </style>
      <div
        ref={hostRef}
        data-mode={mode}
        className={`${spec.stageClass} absolute inset-0`}
        style={vars as CSSProperties}
        dangerouslySetInnerHTML={{ __html: markup }}
      />
      {/* Studio finish: soft vignette and 3% film grain over every scene. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={VIGNETTE} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={GRAIN_LAYER} />
      {mode === "stage" ? (
        <p className="pointer-events-none absolute bottom-3 left-4 m-0 text-xs" style={HINT}>
          {spec.hint}
        </p>
      ) : null}
    </>
  );
}
