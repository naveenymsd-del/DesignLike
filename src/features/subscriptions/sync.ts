/**
 * Subscription sync orchestration with injected dependencies, so the PayPal
 * call and the database can be mocked in unit tests. service.ts wires in the
 * real PayPal / Razorpay clients and the service-role Supabase client.
 *
 * The rule: we never store a status from a browser redirect or from an event
 * body alone. Every write is built from a fresh GET of the subscription from
 * the provider, which also makes out-of-order webhooks harmless.
 */
import type { PlanId } from "@/config/plans";
import { deriveSubscriptionWrite, type DeriveResult, type PayPalSubscriptionSnapshot, type StoredSubscription, type SubscriptionStatus, type SubscriptionWrite } from "./logic";
import { deriveRazorpayWrite, type RazorpaySubscriptionSnapshot } from "./razorpay-logic";

/** Storage side of a sync, shared by both providers. */
interface StoreDeps {
  findStored(providerSubscriptionId: string): Promise<StoredSubscription | null>;
  userExists(userId: string): Promise<boolean>;
  upsert(row: SubscriptionWrite): Promise<void>;
  /** Called once when a subscription first becomes active (notification, audit). */
  onActivated?(row: SubscriptionWrite): Promise<void>;
  configuredPlanIds: Partial<Record<PlanId, string>>;
  now(): Date;
}

export interface SyncDeps extends StoreDeps {
  fetchSubscription(id: string): Promise<PayPalSubscriptionSnapshot>;
}

export interface RazorpaySyncDeps extends StoreDeps {
  fetchSubscription(id: string): Promise<RazorpaySubscriptionSnapshot>;
}

export type SyncResult = { ok: true; status: SubscriptionStatus; write: SubscriptionWrite } | { ok: false; reason: string };

type Derive<S> = (fresh: S, existing: StoredSubscription | null, configured: Partial<Record<PlanId, string>>, now: Date, expectedUserId?: string) => DeriveResult;

async function syncWith<S extends { id: string }>(
  deps: StoreDeps & { fetchSubscription(id: string): Promise<S> },
  derive: Derive<S>,
  providerName: string,
  providerSubscriptionId: string,
  expectedUserId?: string,
): Promise<SyncResult> {
  const fresh = await deps.fetchSubscription(providerSubscriptionId);
  if (fresh.id !== providerSubscriptionId) return { ok: false, reason: `${providerName} returned a different subscription` };
  const existing = await deps.findStored(providerSubscriptionId);
  const derived = derive(fresh, existing, deps.configuredPlanIds, deps.now(), expectedUserId);
  if (!derived.ok) return derived;
  if (!existing && !(await deps.userExists(derived.write.user_id))) return { ok: false, reason: "unknown user" };
  await deps.upsert(derived.write);
  if (derived.write.status === "active" && existing?.status !== "active" && deps.onActivated) await deps.onActivated(derived.write);
  return { ok: true, status: derived.write.status, write: derived.write };
}

/** PayPal: GET the subscription, check it's ours, store it. */
export async function syncSubscription(deps: SyncDeps, providerSubscriptionId: string, expectedUserId?: string): Promise<SyncResult> {
  return syncWith(deps, deriveSubscriptionWrite, "PayPal", providerSubscriptionId, expectedUserId);
}

/** Razorpay: same rule, from GET /v1/subscriptions/{id}. */
export async function syncRazorpaySubscription(deps: RazorpaySyncDeps, providerSubscriptionId: string, expectedUserId?: string): Promise<SyncResult> {
  return syncWith(deps, deriveRazorpayWrite, "Razorpay", providerSubscriptionId, expectedUserId);
}
