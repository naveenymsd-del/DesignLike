import "server-only";
import { SUBMISSIONS_BUCKET, uploadFolder, type UploadKind } from "@/features/creator/constants";
import type { ServiceDb } from "./server";

/**
 * Creator uploads live in the private `creator-submissions` bucket under
 * `<creator_uid>/<resource_id>/{preview,file}/…` and are not in resource_files
 * until an admin approves the submission. Everything here uses the service
 * role and must only be called after authorize("admin").
 */

export interface SubmissionFile {
  kind: UploadKind;
  name: string;
  path: string;
  size: number;
  mimeType: string;
  signedUrl: string | null;
}

const KINDS: UploadKind[] = ["preview", "file"];

export const PREVIEW_BUCKET = "public-previews";
export const FILES_BUCKET = "private-resource-files";

export async function listSubmissionFiles(
  svc: ServiceDb,
  creatorId: string,
  resourceId: string,
  { signed = false }: { signed?: boolean } = {},
): Promise<{ files: SubmissionFile[]; error: string | null }> {
  const files: SubmissionFile[] = [];
  for (const kind of KINDS) {
    const folder = uploadFolder(creatorId, resourceId, kind);
    const { data, error } = await svc.storage.from(SUBMISSIONS_BUCKET).list(folder, { limit: 100, sortBy: { column: "name", order: "asc" } });
    if (error) return { files: [], error: error.message };
    for (const o of data ?? []) {
      if (!o.id || o.name.startsWith(".")) continue; // folders / placeholders
      const meta = (o.metadata ?? {}) as { size?: number; mimetype?: string };
      files.push({
        kind,
        name: o.name,
        path: `${folder}/${o.name}`,
        size: typeof meta.size === "number" ? meta.size : 0,
        mimeType: meta.mimetype ?? "application/octet-stream",
        signedUrl: null,
      });
    }
  }
  if (signed && files.length) {
    const { data } = await svc.storage.from(SUBMISSIONS_BUCKET).createSignedUrls(
      files.map((f) => f.path),
      60,
    );
    const byPath = new Map((data ?? []).map((d) => [d.path, d.signedUrl]));
    for (const f of files) f.signedUrl = byPath.get(f.path) ?? null;
  }
  return { files, error: null };
}

/** Storage key segment: keep it simple and predictable. */
function safeName(name: string): string {
  return name.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+/, "").slice(0, 180) || "file";
}

/**
 * Copies a submission's uploads into the protected buckets and records them:
 *   preview → public-previews/<resource_id>/<name>  (set as resources.preview_image by the caller)
 *   file    → private-resource-files/<resource_id>/<name> + resource_files row (visibility 'entitled')
 * Returns an error without touching resource_files if any copy fails.
 */
export async function promoteSubmission(
  svc: ServiceDb,
  creatorId: string,
  resourceId: string,
): Promise<{ ok: true; previewPath: string | null; fileCount: number } | { ok: false; message: string }> {
  const listed = await listSubmissionFiles(svc, creatorId, resourceId);
  if (listed.error) return { ok: false, message: "The submission's uploads couldn't be listed, so nothing was published. Try again." };

  const copied: { kind: UploadKind; destPath: string; name: string; size: number; mimeType: string }[] = [];
  for (const f of listed.files) {
    const name = safeName(f.name);
    const bucket = f.kind === "preview" ? PREVIEW_BUCKET : FILES_BUCKET;
    const destPath = `${resourceId}/${name}`;
    const { data: blob, error: dlError } = await svc.storage.from(SUBMISSIONS_BUCKET).download(f.path);
    if (dlError || !blob) return { ok: false, message: `“${f.name}” couldn't be read from the submission, so nothing was published.` };
    const { error: upError } = await svc.storage.from(bucket).upload(destPath, blob, { contentType: f.mimeType, upsert: true });
    if (upError) {
      return {
        ok: false,
        message: `“${f.name}” couldn't be copied to ${bucket} (${upError.message}). Nothing was published; check the file type is allowed in that bucket.`,
      };
    }
    copied.push({ kind: f.kind, destPath, name, size: f.size, mimeType: f.mimeType });
  }

  const fileRows = copied
    .filter((c) => c.kind === "file")
    .map((c) => ({
      resource_id: resourceId,
      file_name: c.name,
      description: null,
      source: "storage",
      file_path: c.destPath,
      bucket: FILES_BUCKET,
      file_type: c.mimeType,
      file_size: c.size,
      visibility: "entitled",
    }));
  if (fileRows.length) {
    const { error } = await svc.from("resource_files").upsert(fileRows, { onConflict: "resource_id,file_name" });
    if (error) return { ok: false, message: "The files were copied but couldn't be recorded, so nothing was published. Try again." };
  }
  const preview = copied.find((c) => c.kind === "preview");
  return { ok: true, previewPath: preview?.destPath ?? null, fileCount: fileRows.length };
}
