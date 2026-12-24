/**
 * Creator studio constants shared by server actions and client components.
 * Upload limits are deliberately stricter than the storage bucket limits in
 * supabase/migrations/20261223000010_storage.sql; the bucket still enforces its own.
 */
import type { ResourceStatus, EarningStatus, PayoutRequestStatus, CreatorApplicationStatus } from "@/types/database";

/** Creators write only to their own folder in this private bucket (storage RLS). */
export const SUBMISSIONS_BUCKET = "creator-submissions";
export const AVATARS_BUCKET = "public-avatars";

export type UploadKind = "preview" | "file";

export interface UploadRule {
  label: string;
  maxBytes: number;
  mimeTypes: readonly string[];
  /** Lower-case extensions including the dot. */
  extensions: readonly string[];
  /** Max objects kept in the folder. */
  maxCount: number;
}

export const UPLOAD_RULES: Record<UploadKind, UploadRule> = {
  preview: {
    label: "Preview image",
    maxBytes: 10 * 1024 * 1024,
    mimeTypes: ["image/png", "image/jpeg", "image/webp", "image/avif"],
    extensions: [".png", ".jpg", ".jpeg", ".webp", ".avif"],
    maxCount: 1,
  },
  file: {
    label: "Resource file",
    maxBytes: 250 * 1024 * 1024,
    mimeTypes: [
      "application/zip",
      "application/x-zip-compressed",
      "application/pdf",
      "application/json",
      "text/plain",
      "text/markdown",
      "application/octet-stream",
    ],
    extensions: [".zip", ".pdf", ".json", ".txt", ".md", ".fig"],
    maxCount: 5,
  },
};

export const AVATAR_RULE: UploadRule = {
  label: "Avatar",
  maxBytes: 2 * 1024 * 1024,
  mimeTypes: ["image/png", "image/jpeg", "image/webp", "image/avif"],
  extensions: [".png", ".jpg", ".jpeg", ".webp", ".avif"],
  maxCount: 1,
};

/** Storage folder for a resource upload kind: "<uid>/<resourceId>/<kind>". */
export function uploadFolder(userId: string, resourceId: string, kind: UploadKind): string {
  return `${userId}/${resourceId}/${kind}`;
}

/** File name safe for storage keys: keeps the extension, strips everything else odd. */
export function safeFileName(name: string): string {
  const dot = name.lastIndexOf(".");
  const ext = dot > 0 ? name.slice(dot).toLowerCase().replace(/[^.a-z0-9]/g, "") : "";
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize("NFKD")
    .replace(/[^A-Za-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return `${base || "file"}${ext}`;
}

export function fileExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot).toLowerCase() : "";
}

/** Returns an error message, or null when the file passes the rule. */
export function checkUpload(rule: UploadRule, file: { name: string; size: number; type: string }): string | null {
  const ext = fileExtension(file.name);
  if (!rule.extensions.includes(ext)) return `${rule.label}: use one of ${rule.extensions.join(", ")}.`;
  const type = file.type || "application/octet-stream";
  if (!rule.mimeTypes.includes(type)) return `${rule.label}: files of type ${type} aren't accepted.`;
  if (file.size <= 0) return `${rule.label}: the file is empty.`;
  if (file.size > rule.maxBytes) return `${rule.label}: keep it under ${formatBytes(rule.maxBytes)}.`;
  return null;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`;
}

/** Resource statuses a creator can still edit (matches resources_creator_update RLS). */
export const EDITABLE_STATUSES: readonly ResourceStatus[] = ["draft", "changes_requested", "pending_review"];

type Tone = "neutral" | "cobalt" | "premium" | "success" | "warning" | "danger";

export const RESOURCE_STATUS: Record<ResourceStatus, { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "neutral" },
  pending_review: { label: "In review", tone: "cobalt" },
  changes_requested: { label: "Changes requested", tone: "warning" },
  rejected: { label: "Rejected", tone: "danger" },
  published: { label: "Published", tone: "success" },
  archived: { label: "Archived", tone: "neutral" },
};

export const EARNING_STATUS: Record<EarningStatus, { label: string; tone: Tone }> = {
  pending: { label: "Pending", tone: "neutral" },
  available: { label: "Available", tone: "success" },
  paid: { label: "Paid out", tone: "cobalt" },
  reversed: { label: "Reversed", tone: "danger" },
};

export const PAYOUT_STATUS: Record<PayoutRequestStatus, { label: string; tone: Tone }> = {
  requested: { label: "Requested", tone: "neutral" },
  approved: { label: "Approved", tone: "cobalt" },
  rejected: { label: "Rejected", tone: "danger" },
  paid: { label: "Paid", tone: "success" },
};

export const APPLICATION_STATUS: Record<CreatorApplicationStatus, { label: string; tone: Tone }> = {
  pending: { label: "Under review", tone: "cobalt" },
  approved: { label: "Approved", tone: "success" },
  rejected: { label: "Not approved", tone: "danger" },
};

/** Usernames that collide with routes or the in-house studio. */
export const RESERVED_USERNAMES = ["apply", "designlike", "designlike-studio", "admin", "creator", "creators", "support"];

/** Minor units (cents) to a display string. */
export function formatMinor(amountMinor: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amountMinor / 100);
}
