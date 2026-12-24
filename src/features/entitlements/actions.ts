"use server";

import { after } from "next/server";
import { z } from "zod";
import { getResource } from "@/features/catalog/queries";
import { getAccess } from "./check";
import { logResourceAccess } from "./access-log";
import { rateLimit } from "@/lib/security/rate-limit";

const Input = z.object({ slug: z.string().regex(/^[a-z0-9-]{1,120}$/), kind: z.enum(["copy_code", "copy_prompt"]) });

/**
 * Records a copy of code or a prompt the caller is entitled to. Called by copy
 * buttons after the clipboard write. Nothing is returned; the log is
 * best-effort and only written for a verified, entitled user.
 */
export async function recordCopyAction(slug: unknown, kind: unknown): Promise<void> {
  const parsed = Input.safeParse({ slug, kind });
  if (!parsed.success) return;
  const resource = await getResource(parsed.data.slug);
  if (!resource) return;
  const access = await getAccess(resource);
  const user = access.user;
  if (!access.entitled || !user) return;
  if (!rateLimit(`copy-log:${user.id}`, 60, 60_000)) return;
  after(() => logResourceAccess(user.id, parsed.data.slug, parsed.data.kind));
}
