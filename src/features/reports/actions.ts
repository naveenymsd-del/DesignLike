"use server";

import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { authorize } from "@/lib/auth/session";
import { rateLimit } from "@/lib/security/rate-limit";

export interface ReportState {
  ok: boolean;
  message?: string;
}

export const REPORT_REASONS = [
  ["broken", "Code or download doesn't work"],
  ["misleading", "Description doesn't match the resource"],
  ["copyright", "Copied or infringing work"],
  ["inappropriate", "Offensive or harmful content"],
  ["malware", "Contains malicious code"],
  ["other", "Something else"],
] as const;

export async function submitReportAction(_prev: ReportState, formData: FormData): Promise<ReportState> {
  const user = await authorize();
  if (!user) return { ok: false, message: "Sign in to send a report, so we can follow up with you." };
  if (!rateLimit(`report:${user.id}`, 5, 60 * 60_000)) return { ok: false, message: "You've sent several reports recently. Try again later." };
  const parsed = z
    .object({
      slug: z.string().regex(/^[a-z0-9-]{1,120}$/, "Choose which resource you're reporting."),
      reason: z.enum(REPORT_REASONS.map(([v]) => v) as [string, ...string[]]),
      details: z.string().trim().min(10, "Add a few words about the problem.").max(2000),
    })
    .safeParse({ slug: formData.get("slug"), reason: formData.get("reason"), details: formData.get("details") });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Reporting needs the database to be connected." };
  const { data: res } = await supabase.from("resources").select("id").eq("slug", parsed.data.slug).maybeSingle();
  if (!res) return { ok: false, message: "We couldn't find that resource." };
  const { error } = await supabase.from("reports").insert({
    user_id: user.id,
    resource_id: res.id,
    reason: parsed.data.reason,
    details: parsed.data.details,
    status: "open",
  });
  if (error) return { ok: false, message: "We couldn't send the report. Try again." };
  return { ok: true, message: "Report sent. A moderator will review it, usually within two working days." };
}
