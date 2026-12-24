/**
 * Creates (or finds) the DesignLike Pro monthly + yearly plans in Razorpay
 * (INR), then prints the plan ids to put in your env.
 *
 *   npm run razorpay:create-plans              (test keys, rzp_test_…)
 *   npm run razorpay:create-plans -- --dry-run (print the requests, call nothing)
 *   npm run razorpay:create-plans -- --live    (required with live keys, rzp_live_…)
 *
 * Run it YOURSELF with your own keys (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET in
 * .env.local or the environment), or use Admin → Settings → Payment plans,
 * which runs the same code with the deployment's env vars. Test Mode and Live
 * Mode plans are separate: do it once for each.
 *
 * Idempotent: an existing active plan with the same name, period and amount is
 * reused, not duplicated. INR prices come from src/config/plans.ts
 * (`inrPriceMinor`, placeholders until you confirm them; nothing is converted
 * from USD). Razorpay plans can't be edited, so a new price means a new plan.
 * Shared logic: src/lib/payments/plan-setup.ts.
 */
import { existsSync } from "node:fs";
import { plans } from "../src/config/plans";
import { ensureRazorpayPlans, razorpayMode, razorpayPlanBody } from "../src/lib/payments/plan-setup";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const args = new Set(process.argv.slice(2));
const keyId = process.env.RAZORPAY_KEY_ID ?? "";
const keySecret = process.env.RAZORPAY_KEY_SECRET ?? "";

async function main() {
  const mode = keyId ? razorpayMode(keyId) : "test";
  console.log(`Razorpay keys: ${keyId ? (mode === "live" ? "LIVE" : "Test Mode") : "not set"}`);
  for (const p of Object.values(plans)) console.log(`  ${p.name}: ${(p.inrPriceMinor / 100).toFixed(2)} INR per ${p.interval.toLowerCase()} (from src/config/plans.ts)`);

  if (args.has("--dry-run")) {
    console.log("\n--dry-run: nothing was sent. Existing plans would be listed first (GET /v1/plans); anything missing would be created with:");
    for (const p of Object.values(plans)) console.log("POST /v1/plans", JSON.stringify(razorpayPlanBody(p), null, 2));
    return;
  }
  if (mode === "live" && !args.has("--live")) throw new Error("RAZORPAY_KEY_ID is a LIVE key (rzp_live_…). Re-run with --live if you really mean to create live plans.");

  const result = await ensureRazorpayPlans({ keyId, keySecret });
  for (const e of result.plans) console.log(`${e.plan}: ${e.id} (${e.created ? "created" : "already existed"}, ${e.price})`);
  console.log("\nAdd these to .env.local and your host's environment (Vercel), then redeploy:\n");
  for (const e of result.plans) console.log(`${e.envVar}=${e.id}`);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
