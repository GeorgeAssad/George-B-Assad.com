import { expect } from "@playwright/test";
import { fillAddress, test } from "./helpers";

/* Offers, end to end. Runs only against a build made with a running test offer:
 *   NEXT_PUBLIC_PROMOTIONS='[{"id":"flash-15","kind":"percent-off","percent":15,"startsAt":"<1h ago>","endsAt":"<3h ahead>","label":"Flash sale"},
 *                            {"id":"free-ship-80","kind":"free-shipping","minSubtotal":80,"startsAt":"<1h ago>","endsAt":"<3 days ahead>"}]'
 *   npm run build && npm start, then E2E_OFFERS=1 npx playwright test tests/e2e/offers.spec.ts
 * Without offers the store shows no banner and normal prices, which the other specs cover. */

test.beforeEach(() => {
  test.skip(!process.env.E2E_OFFERS, "needs a build with a running test offer (E2E_OFFERS=1)");
});

test("the banner announces the offer with a live countdown, and catalog prices show it", async ({ page }) => {
  await page.goto("/cars");
  const bar = page.getByRole("region", { name: "Current offer" });
  await expect(bar).toContainText("Flash sale: 15% off every poster");
  await expect(bar).toContainText(/Ends in \d+:\d{2}:\d{2}/);
  await expect(bar).toContainText("Free shipping on orders over €80");
  const first = await bar.textContent();
  await page.waitForTimeout(1500);
  expect(await bar.textContent()).not.toBe(first); // the countdown ticks
  // from €29 → €24.65, the old price crossed out (and announced as "was").
  await expect(page.getByText("Was €29, now").first()).toBeAttached();
  await expect(page.getByText("€24.65").first()).toBeVisible();
});

test("the server applies the offer: discount, free-shipping progress, and the order total", async ({ page }) => {
  await page.goto("/cars/bmw-m3-g80");
  await page.waitForLoadState("networkidle");
  await page.getByRole("radio", { name: /50 × 70 cm/ }).check();
  await page.locator("[data-car-cta] button").click();
  const cart = page.getByRole("dialog", { name: "Shopping cart" });
  await expect(cart.getByText("Flash sale · 15% off")).toBeVisible();
  await expect(cart.getByText("−€11.85")).toBeVisible(); // 15% of €79
  // €79 → €67.15 after the discount; a second poster unlocks free shipping.
  await expect(cart.getByText(/Add €12\.85 more for free shipping/)).toBeVisible();
  await cart.getByRole("button", { name: /Increase quantity/ }).click();
  await expect(cart.getByText("Free shipping unlocked.")).toBeVisible();

  await cart.getByRole("link", { name: "Checkout" }).click();
  await fillAddress(page);
  // 2 × €79 = €158, −15% = €134.30, free shipping.
  await expect(page.getByRole("button", { name: "Demo payment · €134.30" })).toBeVisible();
  await page.getByRole("button", { name: /Demo payment/ }).click();
  await expect(page.getByRole("heading", { name: "Order confirmed." })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText("Flash sale · 15% off")).toBeVisible();
  await expect(page.getByText(/Demo payment · €134\.30/)).toBeVisible();
});
