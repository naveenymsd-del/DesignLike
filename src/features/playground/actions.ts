"use server";
import type { GeneratedCode } from "@/types/catalog";
import { sanitizeValues } from "./sanitize";
import { getLibraryEntry } from "@/library";
import { getResource } from "@/features/catalog/queries";
import { getAccess } from "@/features/entitlements/check";
import { needsAccountForFree } from "@/features/subscriptions/logic";

export type CodeResult = { status: "ok"; code: GeneratedCode } | { status: "locked"; needsAccount: boolean } | { status: "error" };

/**
 * Generates code for the current playground values. Premium code requires a
 * verified entitlement; free code requires a verified account while the sign-in gate is on.
 */
export async function generateCodeAction(slug: string, values: unknown): Promise<CodeResult> {
  if (typeof slug !== "string" || !/^[a-z0-9-]{1,120}$/.test(slug)) return { status: "error" };
  const resource = await getResource(slug);
  const entry = resource?.libraryKey ? getLibraryEntry(resource.libraryKey) : undefined;
  if (!resource || !entry) return { status: "error" };
  const access = await getAccess(resource);
  if (!access.entitled) return { status: "locked", needsAccount: needsAccountForFree(access.reason) };
  return { status: "ok", code: entry.generate(sanitizeValues(entry.controls, values)) };
}
