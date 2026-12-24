import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Best-effort "recently viewed" tracking for signed-in users. Runs after the
 * response via `after()`, so it never slows the page. The user id comes from the
 * verified session (getAccess → getSessionUser), not from the client.
 */
export async function recordView(userId: string | undefined, slug: string): Promise<void> {
  if (!userId) return;
  const admin = createSupabaseAdminClient();
  if (!admin) return;
  const { data: res } = await admin.from("resources").select("id").eq("slug", slug).maybeSingle();
  if (!res) return;
  await admin
    .from("recently_viewed")
    .upsert({ user_id: userId, resource_id: res.id, viewed_at: new Date().toISOString() }, { onConflict: "user_id,resource_id" });
}
