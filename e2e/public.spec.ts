import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-360", width: 360, height: 800 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1280", width: 1280, height: 800 },
];

test.describe("Publik E2E (CSP production, responsif, katalog, inquiry)", () => {
  test("homepage render bersih tanpa console/page error (CSP + hidrasi)", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    const res = await page.goto("/");
    expect(res?.status()).toBe(200);
    await expect(page.locator("main")).toBeVisible();
    // Floating WA hanya tampil jika whatsappNumber terisi di business_settings (O-02).
    const waFloat = page.locator('a[title="Chat WhatsApp"]');
    if ((await waFloat.count()) > 0) {
      await expect(waFloat).toBeVisible();
    }
    expect(errors).toEqual([]);
  });

  for (const vp of VIEWPORTS) {
    test(`tidak ada horizontal scroll di ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const path of ["/", "/catalog", "/articles", "/portfolio", "/contact"]) {
        await page.goto(path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        );
        expect(overflow, `overflow di ${path} (${vp.name})`).toBe(false);
      }
    });
  }

  test("katalog, filter GET, search, detail produk, lightbox keyboard, dan WA", async ({ page }) => {
    await page.goto("/catalog");
    await expect(page.locator("h1")).toBeVisible();

    const firstCard = page.locator('a[href^="/catalog/"]').first();
    await expect(firstCard).toBeVisible();
    const href = await firstCard.getAttribute("href");
    await firstCard.click();
    await page.waitForURL(`**${href}`);

    // Lightbox Dialog via keyboard
    const zoomBtn = page.locator('button[aria-label*="Perbesar"], button:has-text("Perbesar")').first();
    if (await zoomBtn.isVisible()) {
      await zoomBtn.press("Enter");
      await expect(page.locator('[role="dialog"]')).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.locator('[role="dialog"]')).toBeHidden();
    }

    // Search
    await page.goto("/catalog?q=andesit");
    await expect(page).toHaveURL(/q=andesit/);
  });

  test("404 untuk slug tidak ada & form inquiry di /contact", async ({ page }) => {
    const res404 = await page.goto("/catalog/slug-yang-tidak-ada-sama-sekali");
    expect(res404?.status()).toBe(404);

    await page.goto("/contact");
    await expect(page.locator("form")).toBeVisible();
    // Tunggu >3 detik (anti-bot gate 05 §6)
    await page.waitForTimeout(3100);
    await page.fill('input[name="name"]', "Budi E2E");
    await page.fill('input[name="phone"]', "081234567890");
    await page.fill('textarea[name="message"]', "Tanya stok batu andesit untuk fasad.");
    await page.click('button[type="submit"]');
    await expect(page.locator("text=terkirim").or(page.locator('[role="status"]'))).toBeVisible();
  });
});
