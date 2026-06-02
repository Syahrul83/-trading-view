import { test, expect } from "@playwright/test";

test.describe("Dashboard", () => {
  test("should display the dashboard header", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("Crypto Dashboard");
  });

  test("should display asset cards", async ({ page }) => {
    await page.goto("/");
    await page.waitForSelector('[data-testid="asset-card"]', {
      timeout: 10000,
    });
    const cards = page.locator('[data-testid="asset-card"]');
    await expect(cards).toHaveCount(20);
  });

  test("should display watchlist panel", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("text=Watchlist")).toBeVisible();
  });

  test("should display news feed", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("text=Latest News")).toBeVisible();
  });
});
