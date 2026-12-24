import { describe, expect, it, vi } from "vitest";
import { plans, PRO_NAME } from "@/config/plans";
import { ensurePayPalPlans, ensureRazorpayPlans, PlanSetupError, proPlanName, razorpayPlanBody } from "@/lib/payments/plan-setup";

type Handler = (url: URL, init: RequestInit | undefined) => { status: number; body: unknown } | undefined;

/** A fetch mock that routes by method + path and records every call. */
function mockFetch(handler: Handler) {
  const calls: { method: string; path: string; body: unknown }[] = [];
  const fetchImpl = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(String(input));
    const method = init?.method ?? "GET";
    calls.push({ method, path: url.pathname + url.search, body: init?.body && typeof init.body === "string" && init.body.startsWith("{") ? JSON.parse(init.body) : init?.body });
    const r = handler(url, init) ?? { status: 404, body: {} };
    return new Response(JSON.stringify(r.body), { status: r.status });
  });
  return { fetchImpl: fetchImpl as unknown as typeof fetch, calls };
}

/* --------------------------------------------------------------- Razorpay */

const rzpEntity = (id: string, planId: "monthly" | "yearly", over: Record<string, unknown> = {}) => ({ id, ...razorpayPlanBody(plans[planId]), ...over });

describe("ensureRazorpayPlans", () => {
  it("creates both plans when none exist", async () => {
    let n = 0;
    const { fetchImpl, calls } = mockFetch((url, init) => {
      if (init?.method === "GET" && url.pathname === "/v1/plans") return { status: 200, body: { items: [] } };
      if (init?.method === "POST" && url.pathname === "/v1/plans") return { status: 200, body: { id: `plan_NEW${++n}` } };
    });
    const r = await ensureRazorpayPlans({ keyId: "rzp_test_x", keySecret: "s", fetchImpl });
    expect(r.mode).toBe("test");
    expect(r.plans.map((p) => [p.envVar, p.id, p.created])).toEqual([
      ["RAZORPAY_PLAN_ID_MONTHLY", "plan_NEW1", true],
      ["RAZORPAY_PLAN_ID_YEARLY", "plan_NEW2", true],
    ]);
    const posts = calls.filter((c) => c.method === "POST");
    expect(posts).toHaveLength(2);
    expect(posts[0].body).toMatchObject({ period: "monthly", interval: 1, item: { name: proPlanName(plans.monthly), amount: plans.monthly.inrPriceMinor, currency: "INR" } });
  });

  it("is idempotent: matching plans are listed, not duplicated", async () => {
    const { fetchImpl, calls } = mockFetch((url, init) => {
      if (init?.method === "GET") return { status: 200, body: { items: [rzpEntity("plan_OLDM", "monthly"), rzpEntity("plan_OLDY", "yearly")] } };
    });
    const r = await ensureRazorpayPlans({ keyId: "rzp_live_x", keySecret: "s", fetchImpl });
    expect(r.mode).toBe("live");
    expect(r.plans.map((p) => [p.id, p.created])).toEqual([
      ["plan_OLDM", false],
      ["plan_OLDY", false],
    ]);
    expect(calls.some((c) => c.method === "POST")).toBe(false);
  });

  it("creates only the plan whose price changed or is missing", async () => {
    const stale = rzpEntity("plan_OLDM", "monthly", { item: { ...razorpayPlanBody(plans.monthly).item, amount: 1 } });
    const { fetchImpl, calls } = mockFetch((url, init) => {
      if (init?.method === "GET") return { status: 200, body: { items: [stale, rzpEntity("plan_OLDY", "yearly")] } };
      if (init?.method === "POST") return { status: 200, body: { id: "plan_NEWM" } };
    });
    const r = await ensureRazorpayPlans({ keyId: "rzp_test_x", keySecret: "s", fetchImpl });
    expect(r.plans.map((p) => [p.id, p.created])).toEqual([
      ["plan_NEWM", true],
      ["plan_OLDY", false],
    ]);
    expect(calls.filter((c) => c.method === "POST")).toHaveLength(1);
  });

  it("explains missing and rejected credentials", async () => {
    await expect(ensureRazorpayPlans({ keyId: "", keySecret: "" })).rejects.toMatchObject({ code: "missing_credentials" });
    const { fetchImpl } = mockFetch(() => ({ status: 401, body: { error: { description: "Authentication failed" } } }));
    const err = await ensureRazorpayPlans({ keyId: "rzp_test_x", keySecret: "bad", fetchImpl }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(PlanSetupError);
    expect(err).toMatchObject({ code: "rejected_credentials" });
  });
});

/* ----------------------------------------------------------------- PayPal */

const ppDetail = (id: string, planId: "monthly" | "yearly", over: Record<string, unknown> = {}) => ({
  id,
  status: "ACTIVE",
  name: proPlanName(plans[planId]),
  billing_cycles: [
    {
      tenure_type: "REGULAR",
      frequency: { interval_unit: plans[planId].interval, interval_count: 1 },
      pricing_scheme: { fixed_price: { value: (plans[planId].priceMinor / 100).toFixed(2), currency_code: "USD" } },
    },
  ],
  ...over,
});

function payPalHandler(opts: { products: { id: string; name: string }[]; plans: Record<string, ReturnType<typeof ppDetail>[]> }): Handler {
  let n = 0;
  return (url, init) => {
    const method = init?.method ?? "GET";
    if (url.pathname === "/v1/oauth2/token") return { status: 200, body: { access_token: "tok" } };
    if (method === "GET" && url.pathname === "/v1/catalogs/products") return { status: 200, body: { products: opts.products, total_pages: 1 } };
    if (method === "GET" && url.pathname === "/v1/billing/plans") {
      const list = opts.plans[url.searchParams.get("product_id") ?? ""] ?? [];
      return { status: 200, body: { plans: list.map(({ id, status, name }) => ({ id, status, name })), total_pages: 1 } };
    }
    if (method === "GET" && url.pathname.startsWith("/v1/billing/plans/")) {
      const id = url.pathname.split("/").pop();
      const detail = Object.values(opts.plans).flat().find((p) => p.id === id);
      return detail ? { status: 200, body: detail } : undefined;
    }
    if (method === "POST" && url.pathname === "/v1/catalogs/products") return { status: 201, body: { id: "PROD-NEW" } };
    if (method === "POST" && url.pathname === "/v1/billing/plans") return { status: 201, body: { id: `P-NEW${++n}` } };
  };
}

describe("ensurePayPalPlans", () => {
  const input = { baseUrl: "https://api-m.sandbox.paypal.com", clientId: "id", clientSecret: "secret" };

  it("creates the product and both plans on a fresh account", async () => {
    const { fetchImpl, calls } = mockFetch(payPalHandler({ products: [], plans: {} }));
    const r = await ensurePayPalPlans({ ...input, fetchImpl, requestId: () => "req" });
    expect(r).toMatchObject({ mode: "sandbox", productId: "PROD-NEW" });
    expect(r.plans.map((p) => [p.envVar, p.id, p.created])).toEqual([
      ["PAYPAL_PLAN_ID_MONTHLY", "P-NEW1", true],
      ["PAYPAL_PLAN_ID_YEARLY", "P-NEW2", true],
    ]);
    expect(calls.filter((c) => c.method === "POST" && c.path === "/v1/catalogs/products")).toHaveLength(1);
  });

  it("is idempotent: reuses the existing product and matching active plans", async () => {
    const { fetchImpl, calls } = mockFetch(
      payPalHandler({ products: [{ id: "PROD-1", name: PRO_NAME }, { id: "PROD-X", name: "Something else" }], plans: { "PROD-1": [ppDetail("P-M", "monthly"), ppDetail("P-Y", "yearly")] } }),
    );
    const r = await ensurePayPalPlans({ ...input, fetchImpl });
    expect(r.productId).toBe("PROD-1");
    expect(r.plans.map((p) => [p.id, p.created])).toEqual([
      ["P-M", false],
      ["P-Y", false],
    ]);
    expect(calls.filter((c) => c.method === "POST" && c.path !== "/v1/oauth2/token")).toHaveLength(0);
  });

  it("ignores inactive or differently priced plans and creates under the existing product", async () => {
    const { fetchImpl, calls } = mockFetch(
      payPalHandler({
        products: [{ id: "PROD-1", name: PRO_NAME }],
        plans: { "PROD-1": [ppDetail("P-OFF", "monthly", { status: "INACTIVE" }), ppDetail("P-Y", "yearly")] },
      }),
    );
    const r = await ensurePayPalPlans({ ...input, fetchImpl });
    expect(r.plans.map((p) => [p.id, p.created])).toEqual([
      ["P-NEW1", true],
      ["P-Y", false],
    ]);
    const created = calls.find((c) => c.method === "POST" && c.path === "/v1/billing/plans");
    expect(created?.body).toMatchObject({ product_id: "PROD-1" });
    expect(calls.some((c) => c.method === "POST" && c.path === "/v1/catalogs/products")).toBe(false);
  });

  it("explains missing and rejected credentials", async () => {
    await expect(ensurePayPalPlans({ ...input, clientId: "" })).rejects.toMatchObject({ code: "missing_credentials" });
    const { fetchImpl } = mockFetch(() => ({ status: 401, body: {} }));
    await expect(ensurePayPalPlans({ ...input, fetchImpl })).rejects.toMatchObject({ code: "rejected_credentials" });
  });
});
