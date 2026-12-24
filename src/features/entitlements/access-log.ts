import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export type AccessKind = "download" | "copy_code" | "copy_prompt";

/**
 * Best-effort usage log (public.resource_access) for the admin "active users"
 * count. Call it only AFTER getAccess() said the user is entitled; the user id
 * comes from the verified session, never from the client. Uses the service
 * role (the table has no insert policy for users). Never throws, never blocks
 * the caller: run it inside `after()`.
 */
export async function logResourceAccess(userId: string, slug: string, kind: AccessKind): Promise<void> {
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return;
  const admin = createSupabaseAdminClient();
  if (!admin) return;
  try {
    const { error } = await admin.from("resource_access").insert({ user_id: userId, resource_slug: slug, kind });
    if (error) console.warn("[resource_access] insert failed", error.code);
  } catch {
    console.warn("[resource_access] insert failed");
  }
}
