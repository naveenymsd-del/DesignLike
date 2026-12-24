/**
 * Subscription sync orchestration with injected dependencies, so the PayPal
 * call and the database can be mocked in unit tests. service.ts wires in the
 * real PayPal client and the service-role Supabase client.
 *
 * The rule: we never store a status from a browser redirect or from an event
 * body alone. Every write is built from a fresh GET of the subscription from
 * PayPal, which also makes out-of-order webhooks harmless.
 */
import type { PlanId } from "@/config/plans";
import { deriveSubscriptionWrite, type PayPalSubscriptionSnapshot, type StoredSubscription, type SubscriptionStatus, type SubscriptionWrite } from "./logic";

export interface SyncDeps {
  fetchSubscription(id: string): Promise<PayPalSubscriptionSnapshot>;
  findStored(providerSubscriptionId: string): Promise<StoredSubscription | null>;
  userExists(userId: string): Promise<boolean>;
  upsert(row: SubscriptionWrite): Promise<void>;
  /** Called once when a subscription first becomes active (notification, audit). */
  onActivated?(row: SubscriptionWrite): Promise<void>;
  configuredPlanIds: Partial<Record<PlanId, string>>;
  now(): Date;
}

export type SyncResult = { ok: true; status: SubscriptionStatus; write: SubscriptionWrite } | { ok: false; reason: string };

export async function syncSubscription(deps: SyncDeps, providerSubscriptionId: string, expectedUserId?: string): Promise<SyncResult> {
  const fresh = await deps.fetchSubscription(providerSubscriptionId);
  if (fresh.id !== providerSubscriptionId) return { ok: false, reason: "PayPal returned a different subscription" };
  const existing = await deps.findStored(providerSubscriptionId);
  const derived = deriveSubscriptionWrite(fresh, existing, deps.configuredPlanIds, deps.now(), expectedUserId);
  if (!derived.ok) return derived;
  if (!existing && !(await deps.userExists(derived.write.user_id))) return { ok: false, reason: "unknown user" };
  await deps.upsert(derived.write);
  if (derived.write.status === "active" && existing?.status !== "active" && deps.onActivated) await deps.onActivated(derived.write);
  return { ok: true, status: derived.write.status, write: derived.write };
}
