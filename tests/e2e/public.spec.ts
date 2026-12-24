import { expect, test } from "@playwright/test";

test.describe("public browsing", () => {
  test("home shows the brand promise and both primary actions", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveTitle(/DesignLike/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Design\s*beyond the\s*expected/i);
    await expect(page.getByRole("link", { name: "Explore the Library" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Explore Interactive Components" }).first()).toBeVisible();
  });

  test("library search narrows results and keeps the query in the URL", async ({ page }) => {
    await page.goto("/explore", { waitUntil: "domcontentloaded" });
    const search = page.getByLabel("Search resources");
    await search.fill("pricing");
    await expect(page).toHaveURL(/q=pricing/);
    const cards = page.locator("main article");
    await expect(cards.first()).toBeVisible();
    // Reload keeps the filter state.
    await page.reload();
    await expect(page.getByLabel("Search resources")).toHaveValue("pricing");
  });

  test("a resource page renders its detail sections", async ({ page }) => {
    await page.goto("/explore", { waitUntil: "domcontentloaded" });
    const first = page.locator("main article a[href^='/resources/']").first();
    const href = await first.getAttribute("href");
    expect(href).toBeTruthy();
    await page.goto(href!, { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: /licence/i }).first()).toBeVisible();
  });

  test("tools load and are interactive", async ({ page }) => {
    await page.goto("/tools", { waitUntil: "domcontentloaded" });
    const link = page.locator("main a[href^='/tools/']").first();
    await link.click();
    await expect(page).toHaveURL(/\/tools\/.+/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("unknown pages return the designed 404", async ({ page }) => {
    const res = await page.goto("/this-page-does-not-exist", { waitUntil: "domcontentloaded" });
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("link", { name: /library/i }).first()).toBeVisible();
  });

  test("sitemap and robots are served", async ({ request }) => {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBeTruthy();
    expect(await sitemap.text()).toContain("/resources/");
    const robots = await request.get("/robots.txt");
    expect(await robots.text()).toMatch(/Disallow: \/admin/);
  });
});

test.describe("protected areas", () => {
  for (const path of ["/dashboard", "/creator", "/admin"]) {
    test(`${path} is not shown to signed-out visitors`, async ({ page }) => {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      // With Supabase configured the proxy redirects to sign-in; without it the area explains its setup.
      const redirected = /\/sign-in/.test(page.url());
      if (redirected) {
        expect(page.url()).toContain(`next=${encodeURIComponent(path)}`);
      } else {
        await expect(page.getByText(/needs configuration/i)).toBeVisible();
      }
    });
  }

  test("security headers are set", async ({ request }) => {
    const res = await request.get("/");
    const h = res.headers();
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["content-security-policy"]).toContain("frame-ancestors");
    expect(h["x-powered-by"]).toBeUndefined();
  });
});
