"use server";

import { z } from "zod";
import { getMotionPreset } from "@/content/motion/presets";
import { getMotionPack } from "@/content/motion/packs";
import { getResource } from "@/features/catalog/queries";
import { getAccess } from "@/features/entitlements/check";
import { compilePreset } from "./compile";
import { generateMotionCode, type MotionCode } from "./export";
import { needsAccountForFree } from "@/features/subscriptions/logic";
import type { AccountGateReason } from "@/features/entitlements/sign-in-gate";

export type MotionCodeResult = { status: "ok"; code: MotionCode } | { status: "locked"; signedIn: boolean; accountGate?: AccountGateReason } | { status: "error" };

const n = z.number().finite();
const Input = z.object({
  presetId: z.string().regex(/^[a-z0-9-]{1,60}$/),
  settings: z
    .object({
      spring: z.object({ stiffness: n, damping: n, mass: n, velocity: n }).partial().optional(),
      duration: n.optional(),
      delay: n.optional(),
      stagger: n.optional(),
      rangeStart: n.optional(),
      rangeEnd: n.optional(),
    })
    .optional(),
});

/**
 * Code for one preset at the given settings. Premium packs require a verified
 * entitlement and free packs a verified account while the sign-in gate is on,
 * same as the resource playground.
 */
export async function motionCodeAction(input: unknown): Promise<MotionCodeResult> {
  const parsed = Input.safeParse(input);
  if (!parsed.success) return { status: "error" };
  const preset = getMotionPreset(parsed.data.presetId);
  const pack = preset ? getMotionPack(preset.pack) : undefined;
  if (!preset || !pack) return { status: "error" };
  const resource = await getResource(pack.resourceSlug);
  if (!resource) return { status: "error" };
  const access = await getAccess(resource);
  if (!access.entitled) {
    return { status: "locked", signedIn: Boolean(access.user), accountGate: needsAccountForFree(access.reason) ? access.reason : undefined };
  }
  const { spring, ...rest } = parsed.data.settings ?? {};
  const compiled = compilePreset(preset, { ...rest, spring: spring ? { stiffness: NaN, damping: NaN, mass: NaN, velocity: NaN, ...spring } : undefined });
  return { status: "ok", code: generateMotionCode(compiled) };
}
