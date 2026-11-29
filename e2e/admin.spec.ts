import { expect, test } from "@playwright/test";

test.describe("Admin E2E (auth guard, CSRF 403, login)", () => {
  test("akses /admin tanpa sesi me-redirect ke /admin/login", async ({ page }) => {
    await page.goto("/admin");
    await page.waitForURL("**/admin/login");
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test("API admin tanpa sesi mengembalikan 401 dan mutasi tanpa CSRF ditolak 403", async ({ request }) => {
    const unauth = await request.get("/api/v1/admin/products");
    expect(unauth.status()).toBe(401);

    const csrfFail = await request.post("/api/v1/inquiries", {
      data: { name: "Test", phone: "08123", message: "Halo" },
    });
    expect(csrfFail.status()).toBe(403);
  });

  test("login admin bila kredensial E2E tersedia", async ({ page }) => {
    const email = process.env.E2E_ADMIN_EMAIL;
    const password = process.env.E2E_ADMIN_PASSWORD;
    test.skip(!email || !password, "Set E2E_ADMIN_EMAIL & E2E_ADMIN_PASSWORD untuk uji login.");

    await page.goto("/admin/login");
    await page.fill('input[type="email"]', email!);
    await page.fill('input[type="password"]', password!);
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin");
    await expect(page.locator("nav")).toBeVisible();
  });
});
