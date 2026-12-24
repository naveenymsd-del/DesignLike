/**
 * Creates (or finds) the DesignLike Pro product and its monthly + yearly
 * billing plans in PayPal, then prints the plan ids to put in your env.
 *
 *   npm run paypal:create-plans              (sandbox, the default)
 *   npm run paypal:create-plans -- --dry-run (print the requests, call nothing)
 *   npm run paypal:create-plans -- --live    (required when PAYPAL_API_BASE_URL is the live API)
 *
 * Run it YOURSELF with your own PayPal app credentials (PAYPAL_CLIENT_ID,
 * PAYPAL_CLIENT_SECRET, PAYPAL_API_BASE_URL in .env.local or the environment).
 * Or skip the terminal: Admin → Settings → Payment plans runs the same code
 * with the deployment's env vars.
 *
 * Idempotent: an existing active plan with the same price and interval under
 * the "DesignLike Pro" product is reused, not duplicated. Prices come from
 * src/config/plans.ts (placeholders until you confirm them). Shared logic:
 * src/lib/payments/plan-setup.ts.
 */
import { existsSync } from "node:fs";
import { plans } from "../src/config/plans";
import { ensurePayPalPlans, payPalPlanBody, payPalProductBody } from "../src/lib/payments/plan-setup";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const args = new Set(process.argv.slice(2));
const base = (process.env.PAYPAL_API_BASE_URL || "https://api-m.sandbox.paypal.com").replace(/\/$/, "");
const isLive = !base.includes("sandbox");

async function main() {
  console.log(`PayPal API: ${base} (${isLive ? "LIVE" : "sandbox"})`);
  for (const p of Object.values(plans)) console.log(`  ${p.name}: ${(p.priceMinor / 100).toFixed(2)} ${p.currency} per ${p.interval.toLowerCase()} (from src/config/plans.ts)`);

  if (args.has("--dry-run")) {
    console.log("\n--dry-run: nothing was sent. Existing plans would be listed first; anything missing would be created with:");
    console.log("POST /v1/catalogs/products", JSON.stringify(payPalProductBody, null, 2));
    for (const p of Object.values(plans)) console.log("POST /v1/billing/plans", JSON.stringify(payPalPlanBody("<product id>", p), null, 2));
    return;
  }
  if (isLive && !args.has("--live")) throw new Error("PAYPAL_API_BASE_URL points at the LIVE API. Re-run with --live if you really mean to create live plans.");

  const result = await ensurePayPalPlans({ baseUrl: base, clientId: process.env.PAYPAL_CLIENT_ID ?? "", clientSecret: process.env.PAYPAL_CLIENT_SECRET ?? "" });
  console.log(`\nProduct: ${result.productId}`);
  for (const e of result.plans) console.log(`${e.plan}: ${e.id} (${e.created ? "created" : "already existed"}, ${e.price})`);
  console.log("\nAdd these to .env.local and your host's environment (Vercel), then redeploy:\n");
  for (const e of result.plans) console.log(`${e.envVar}=${e.id}`);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
