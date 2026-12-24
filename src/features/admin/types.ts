/** Shared between admin server actions and client forms. No server-only imports here. */

export interface ActionState {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
}

export type AdminAction = (prev: ActionState, formData: FormData) => Promise<ActionState>;

export const initialActionState: ActionState = { ok: false };

export const PAGE_SIZE = 25;

export const RESOURCE_STATUSES = ["draft", "pending_review", "changes_requested", "rejected", "published", "archived"] as const;
export const ORDER_STATUSES = ["created", "approved", "paid", "failed", "cancelled", "refunded", "partially_refunded"] as const;
export const REFUND_REQUEST_STATUSES = ["pending", "approved", "rejected", "refunded"] as const;
export const PAYOUT_STATUSES = ["requested", "approved", "rejected", "paid"] as const;
export const REVIEW_STATUSES = ["pending", "published", "hidden"] as const;
export const REPORT_STATUSES = ["open", "reviewing", "resolved", "dismissed"] as const;
export const TICKET_STATUSES = ["open", "waiting_on_customer", "resolved", "closed"] as const;
export const TICKET_PRIORITIES = ["low", "normal", "high"] as const;
export const APPLICATION_STATUSES = ["pending", "approved", "rejected"] as const;
export const ROLES = ["customer", "creator", "admin"] as const;
export const CONTENT_STATUSES = ["draft", "published", "archived"] as const;
export const ANNOUNCEMENT_TONES = ["info", "promo", "warning"] as const;
export const LICENSE_TYPES = ["dl-free", "dl-standard", "dl-extended"] as const;

/** Human label for a snake_case status value. */
export function statusLabel(value: string): string {
  const s = value.replace(/_/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

type Tone = "neutral" | "cobalt" | "premium" | "success" | "warning" | "danger";

const toneByStatus: Record<string, Tone> = {
  published: "success",
  paid: "success",
  approved: "success",
  active: "success",
  resolved: "success",
  completed: "success",
  processed: "success",
  refunded: "neutral",
  partially_refunded: "warning",
  pending: "warning",
  pending_review: "warning",
  requested: "warning",
  open: "warning",
  reviewing: "cobalt",
  waiting_on_customer: "cobalt",
  changes_requested: "cobalt",
  created: "neutral",
  draft: "neutral",
  archived: "neutral",
  closed: "neutral",
  dismissed: "neutral",
  hidden: "neutral",
  ignored: "neutral",
  received: "neutral",
  rejected: "danger",
  failed: "danger",
  cancelled: "danger",
  suspended: "danger",
  admin: "premium",
  creator: "cobalt",
  customer: "neutral",
};

export function statusTone(value: string): Tone {
  return toneByStatus[value] ?? "neutral";
}

export function formatMoney(minor: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 2 }).format(minor / 100);
}

/** Deterministic UTC date-time so server and client render the same string. */
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return `${d.toISOString().slice(0, 10)} ${d.toISOString().slice(11, 16)} UTC`;
}

export function formatDay(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toISOString().slice(0, 10);
}

/** Value for <input type="datetime-local"> interpreted as UTC. */
export function toDateTimeLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 16);
}

export function minorToInput(minor: number | null | undefined): string {
  if (minor === null || minor === undefined) return "";
  return `${Math.floor(minor / 100)}.${String(minor % 100).padStart(2, "0")}`;
}

export function shortId(id: string): string {
  return id.slice(0, 8);
}
