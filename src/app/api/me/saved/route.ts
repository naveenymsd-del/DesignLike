import { NextResponse, connection } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** The signed-in user's saved resource slugs. Private, never cached. */
export async function GET() {
  await connection();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ slugs: [], signedIn: false }, { headers: { "Cache-Control": "private, no-store" } });
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ slugs: [], signedIn: false }, { headers: { "Cache-Control": "private, no-store" } });

  const { data } = await supabase
    .from("saved_resources")
    .select("resources(slug)")
    .eq("user_id", auth.user.id)
    .returns<{ resources: { slug: string } | null }[]>();
  const slugs = (data ?? []).map((r) => r.resources?.slug).filter((s): s is string => Boolean(s));
  return NextResponse.json({ slugs, signedIn: true }, { headers: { "Cache-Control": "private, no-store" } });
}
