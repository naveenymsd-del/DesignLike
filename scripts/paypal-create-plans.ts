/**
 * Creates the DesignLike Pro product and its monthly + yearly billing plans in
 * PayPal, then prints the plan ids to put in .env.local.
 *
 *   npm run paypal:create-plans              (sandbox, the default)
 *   npm run paypal:create-plans -- --dry-run (print the requests, call nothing)
 *   npm run paypal:create-plans -- --live    (required when PAYPAL_API_BASE_URL is the live API)
 *
 * Run it YOURSELF with your own PayPal app credentials (PAYPAL_CLIENT_ID,
 * PAYPAL_CLIENT_SECRET, PAYPAL_API_BASE_URL in .env.local or the environment).
 * Sandbox and live are separate: run it once for each.
 *
 * Prices come from src/config/plans.ts. They are PLACEHOLDERS until you confirm
 * them. A plan's interval and currency can't be changed later, and changing its
 * price affects existing subscribers, so confirm prices first. Each run creates
 * NEW plans; it never edits or deletes existing ones.
 */
import { existsSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { plans, PRO_NAME, type Plan } from "../src/config/plans";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const base = (process.env.PAYPAL_API_BASE_URL || "https://api-m.sandbox.paypal.com").replace(/\/$/, "");
const clientId = process.env.PAYPAL_CLIENT_ID ?? "";
const secret = process.env.PAYPAL_CLIENT_SECRET ?? "";
const isLive = !base.includes("sandbox");

function money(minor: number): string {
  return `${Math.floor(minor / 100)}.${String(minor % 100).padStart(2, "0")}`;
}

function planBody(productId: string, plan: Plan) {
  return {
    product_id: productId,
    name: `${PRO_NAME} (${plan.id === "monthly" ? "monthly" : "yearly"})`,
    description: `${PRO_NAME}: every premium resource while subscribed. Billed ${plan.id === "monthly" ? "monthly" : "yearly"}.`,
    status: "ACTIVE",
    billing_cycles: [
      {
        frequency: { interval_unit: plan.interval, interval_count: 1 },
        tenure_type: "REGULAR",
        sequence: 1,
        total_cycles: 0, // renews until cancelled
        pricing_scheme: { fixed_price: { value: money(plan.priceMinor), currency_code: plan.currency } },
      },
    ],
    payment_preferences: {
      auto_bill_outstanding: true,
      setup_fee_failure_action: "CANCEL",
      // After 3 failed renewal attempts PayPal suspends the subscription (BILLING.SUBSCRIPTION.SUSPENDED).
      payment_failure_threshold: 3,
    },
  };
}

async function token(): Promise<string> {
  const res = await fetch(`${base}/v1/oauth2/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${clientId}:${secret}`).toString("base64")}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) throw new Error(`PayPal authentication failed (${res.status}). Check PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET / PAYPAL_API_BASE_URL.`);
  return ((await res.json()) as { access_token: string }).access_token;
}

async function post<T>(accessToken: string, path: string, body: unknown): Promise<T> {
  const res = await fetch(`${base}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json", Prefer: "return=representation", "PayPal-Request-Id": randomUUID() },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`POST ${path} failed (${res.status}): ${text.slice(0, 600)}`);
  return JSON.parse(text) as T;
}

async function main() {
  const product = { name: PRO_NAME, description: "Subscription to every premium DesignLike resource.", type: "DIGITAL", category: "SOFTWARE" };

  console.log(`PayPal API: ${base} (${isLive ? "LIVE" : "sandbox"})`);
  for (const p of Object.values(plans)) console.log(`  ${p.name}: ${money(p.priceMinor)} ${p.currency} per ${p.interval.toLowerCase()} (from src/config/plans.ts)`);

  if (dryRun) {
    console.log("\n--dry-run: nothing was sent. Requests that would be made:");
    console.log("POST /v1/catalogs/products", JSON.stringify(product, null, 2));
    for (const p of Object.values(plans)) console.log("POST /v1/billing/plans", JSON.stringify(planBody("<product id>", p), null, 2));
    return;
  }
  if (!clientId || !secret) throw new Error("Set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET (in .env.local or the environment) first.");
  if (isLive && !args.has("--live")) throw new Error("PAYPAL_API_BASE_URL points at the LIVE API. Re-run with --live if you really mean to create live plans.");

  const accessToken = await token();
  const created = await post<{ id: string }>(accessToken, "/v1/catalogs/products", product);
  console.log(`\nProduct created: ${created.id}`);
  const ids: Record<string, string> = {};
  for (const p of Object.values(plans)) {
    const plan = await post<{ id: string; status: string }>(accessToken, "/v1/billing/plans", planBody(created.id, p));
    ids[p.envVar] = plan.id;
    console.log(`${p.name} plan created: ${plan.id} (${plan.status})`);
  }
  console.log("\nAdd these to .env.local (and your host's environment), then restart the server:\n");
  for (const [k, v] of Object.entries(ids)) console.log(`${k}=${v}`);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
