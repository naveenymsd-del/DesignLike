"use client";

import { useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { confirmUploadAction, removeUploadAction } from "./actions";
import {
  SUBMISSIONS_BUCKET,
  UPLOAD_RULES,
  checkUpload,
  formatBytes,
  safeFileName,
  uploadFolder,
  type UploadKind,
} from "./constants";

export interface UploadedFile {
  name: string;
  path: string;
  size: number;
  mimeType: string;
}

/**
 * Uploads straight from the browser to the private creator-submissions bucket
 * with the user's own session (storage RLS: own "<uid>/…" folder only), then asks
 * the server to re-check the stored object's size and type.
 */
export function Uploader({
  userId,
  resourceId,
  kind,
  files,
  editable,
}: {
  userId: string;
  resourceId: string;
  kind: UploadKind;
  files: UploadedFile[];
  editable: boolean;
}) {
  const rule = UPLOAD_RULES[kind];
  const router = useRouter();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ ok: boolean; message: string; pending?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [removing, startRemove] = useTransition();
  const full = kind === "file" && files.length >= rule.maxCount;

  async function upload(file: File) {
    const problem = checkUpload(rule, file);
    if (problem) {
      setStatus({ ok: false, message: problem });
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setStatus({ ok: false, message: "Uploads need Supabase to be configured." });
      return;
    }
    setBusy(true);
    setStatus({ ok: true, pending: true, message: `Uploading ${file.name}…` });
    const path = `${uploadFolder(userId, resourceId, kind)}/${Date.now()}-${safeFileName(file.name)}`;
    const { error } = await supabase.storage.from(SUBMISSIONS_BUCKET).upload(path, file, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });
    if (error) {
      setBusy(false);
      setStatus({ ok: false, message: `The upload failed: ${error.message}. Check the file size and try again.` });
      return;
    }
    const result = await confirmUploadAction({ resourceId, kind, path });
    setBusy(false);
    setStatus(result);
    if (inputRef.current) inputRef.current.value = "";
    router.refresh();
  }

  function remove(file: UploadedFile) {
    startRemove(async () => {
      const result = await removeUploadAction({ resourceId, kind, path: file.path });
      setStatus(result);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-3 rounded-panel border border-rule bg-sheet p-5">
      <div>
        <h3 className="font-display text-lg font-semibold">{kind === "preview" ? "Preview image" : "Resource files"}</h3>
        <p id={`${inputId}-hint`} className="mt-1 text-sm text-graphite">
          {kind === "preview"
            ? `One image shown to reviewers and, once approved, on your listing. ${rule.extensions.join(", ")}; up to ${formatBytes(rule.maxBytes)}.`
            : `What buyers download. Up to ${rule.maxCount} files: ${rule.extensions.join(", ")}; up to ${formatBytes(rule.maxBytes)} each.`}
        </p>
      </div>

      {files.length > 0 ? (
        <ul className="flex flex-col divide-y divide-rule-soft rounded-control border border-rule-soft">
          {files.map((f) => (
            <li key={f.path} className="flex flex-wrap items-center justify-between gap-3 px-3 py-2 text-sm">
              <span className="min-w-0 break-all">
                {f.name.replace(/^\d+-/, "")}
                <span className="ml-2 text-graphite">{formatBytes(f.size)}</span>
              </span>
              {editable && (
                <Button size="sm" variant="ghost" onClick={() => remove(f)} disabled={removing || busy}>
                  Remove
                </Button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-2">{kind === "preview" ? "No preview uploaded yet." : "No files uploaded yet."}</p>
      )}

      {editable && !full && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={inputId} className="text-sm font-medium">
            {kind === "preview" ? (files.length ? "Replace preview image" : "Upload preview image") : "Add a file"}
          </label>
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={[...rule.extensions, ...rule.mimeTypes.filter((m) => m !== "application/octet-stream")].join(",")}
            aria-describedby={`${inputId}-hint`}
            disabled={busy || removing}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
            }}
            className="text-sm file:mr-3 file:rounded-control file:border file:border-rule file:bg-sheet-2 file:px-3 file:py-1.5 file:text-sm file:text-ink"
          />
        </div>
      )}
      {editable && full && <p className="text-sm text-graphite">You&apos;ve attached the maximum of {rule.maxCount} files. Remove one to add another.</p>}

      <div aria-live="polite">{status && <Notice tone={status.pending ? "info" : status.ok ? "success" : "danger"} title={status.message} />}</div>
    </div>
  );
}
