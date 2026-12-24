"use client";

import { IconExternalLink, IconInfo, IconRefresh } from "@/components/icons";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, buttonClass } from "@/components/ui/button";
import { ControlGroup, ControlsPanel, OutputPanel, Panel, Segmented, ToolWorkspace } from "../_kit/kit";
import { DEVICES, SAMPLE_PAGE, fitScale, mediaQuerySnippet, validatePreviewUrl } from "./generate";

type Source = { kind: "sample" } | { kind: "url"; url: string };
type Zoom = "fit" | "actual";

interface State {
  input: string;
  error: string | null;
  source: Source;
  device: string;
  rotated: boolean;
  zoom: Zoom;
}

const INITIAL: State = { input: "", error: null, source: { kind: "sample" }, device: "375", rotated: false, zoom: "fit" };
const MAX_BOX_H = 720;

export default function LayoutPreviewerTool() {
  const [state, setState] = useState<State>(INITIAL);
  const [boxW, setBoxW] = useState(0);
  const [hintFor, setHintFor] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputId = "layout-previewer-url";

  const device = DEVICES.find((d) => d.id === state.device) ?? DEVICES[1];
  const frameW = state.rotated ? device.height : device.width;
  const frameH = state.rotated ? device.width : device.height;
  const scale = state.zoom === "fit" ? fitScale(frameW, frameH, boxW, MAX_BOX_H) : 1;
  const currentUrl = state.source.kind === "url" ? state.source.url : null;

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      setBoxW(Math.floor(w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // We can't detect X-Frame-Options / CSP blocks from here, so after a few seconds offer a hint.
  useEffect(() => {
    if (!currentUrl) return;
    const t = window.setTimeout(() => setHintFor(currentUrl), 5000);
    return () => window.clearTimeout(t);
  }, [currentUrl]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const res = validatePreviewUrl(state.input);
    if (res.ok) setState((s) => ({ ...s, error: null, input: res.url, source: { kind: "url", url: res.url } }));
    else setState((s) => ({ ...s, error: res.error }));
  };

  return (
    <ToolWorkspace
      preview={
        <Panel
          title={`${device.name}: ${frameW} × ${frameH}${scale < 1 ? ` at ${Math.round(scale * 100)}%` : ""}`}
          actions={
            currentUrl ? (
              <a href={currentUrl} target="_blank" rel="noopener noreferrer" className={buttonClass("outline", "sm", "h-10")}>
                <IconExternalLink aria-hidden className="size-4" />
                Open in new tab
              </a>
            ) : undefined
          }
        >
          <div ref={boxRef} className="mat-grid flex min-h-72 justify-center overflow-auto rounded-control border border-rule-soft p-0">
            <div className="shrink-0" style={{ width: frameW * scale, height: frameH * scale }}>
              <iframe
                key={currentUrl ?? "sample"}
                title={currentUrl ? `Preview of ${currentUrl}` : "Sample responsive page"}
                {...(currentUrl
                  ? { src: currentUrl, sandbox: "allow-scripts allow-forms allow-popups allow-same-origin" }
                  : { srcDoc: SAMPLE_PAGE, sandbox: "allow-scripts" })}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="block origin-top-left border-0 bg-white shadow-lift-1"
                style={{ width: frameW, height: frameH, transform: scale < 1 ? `scale(${scale})` : undefined }}
              />
            </div>
          </div>
          {currentUrl && (
            <div aria-live="polite" className="mt-3 flex flex-col gap-2">
              <p className="flex items-start gap-2 rounded-control bg-sheet-2 p-3 text-sm text-ink-2">
                <IconInfo aria-hidden className="mt-0.5 size-4 shrink-0 text-cobalt" />
                <span>
                  Many sites block being shown inside other pages (with X-Frame-Options or a Content-Security-Policy frame-ancestors rule). The browser hides
                  that from this tool, so a blocked site just shows a blank or error frame. Your own sites and most local dev servers work fine.
                </span>
              </p>
              {hintFor === currentUrl && (
                <p className="rounded-control bg-warning-wash p-3 text-sm text-ink-2">
                  Still blank? The site most likely refuses framing. Open it in a new tab and use your browser&apos;s responsive mode instead, or try the
                  built-in sample.
                </p>
              )}
            </div>
          )}
        </Panel>
      }
      controls={
        <ControlsPanel
          onReset={() => {
            setState(INITIAL);
            setHintFor(null);
          }}
        >
          <form onSubmit={submit} noValidate className="flex flex-col gap-2">
            <label htmlFor={inputId} className="text-sm font-medium text-ink">
              Page address
            </label>
            <input
              id={inputId}
              type="url"
              inputMode="url"
              autoComplete="url"
              spellCheck={false}
              placeholder="https://example.com"
              value={state.input}
              aria-invalid={state.error ? true : undefined}
              aria-describedby={state.error ? `${inputId}-err` : `${inputId}-hint`}
              onChange={(e) => setState((s) => ({ ...s, input: e.target.value, error: null }))}
              className="h-10 w-full rounded-control border border-rule bg-sheet px-3 text-sm text-ink placeholder:text-graphite/70 hover:border-graphite focus-visible:border-cobalt aria-[invalid=true]:border-danger"
            />
            {state.error ? (
              <p id={`${inputId}-err`} role="alert" className="text-xs font-medium text-danger">
                {state.error}
              </p>
            ) : (
              <p id={`${inputId}-hint`} className="text-xs text-graphite">
                http and https only. The page loads straight from that site into a sandboxed frame; nothing passes through DesignLike.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" size="sm" className="h-10">
                Load page
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-10"
                disabled={state.source.kind === "sample"}
                onClick={() => setState((s) => ({ ...s, source: { kind: "sample" }, error: null }))}
              >
                Show sample page
              </Button>
            </div>
          </form>
          <ControlGroup title="Viewport">
            <Segmented
              label="Device width"
              value={state.device}
              options={DEVICES.map((d) => ({ value: d.id, label: `${d.width}` }))}
              onChange={(v) => setState((s) => ({ ...s, device: v }))}
            />
            <Segmented
              label="Zoom"
              value={state.zoom}
              options={[
                { value: "fit", label: "Fit to panel" },
                { value: "actual", label: "Actual size" },
              ]}
              onChange={(v) => setState((s) => ({ ...s, zoom: v }))}
            />
            <Button
              variant="outline"
              size="sm"
              className="h-10 self-start"
              aria-pressed={state.rotated}
              onClick={() => setState((s) => ({ ...s, rotated: !s.rotated }))}
              icon={<IconRefresh aria-hidden className="size-4" />}
            >
              Rotate device
            </Button>
          </ControlGroup>
        </ControlsPanel>
      }
      output={<OutputPanel title="Media query for this width" blocks={[{ id: "css", label: "CSS", code: mediaQuerySnippet(frameW) }]} />}
    />
  );
}
