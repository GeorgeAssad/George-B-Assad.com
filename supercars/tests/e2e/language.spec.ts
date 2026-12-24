import { expect } from "@playwright/test";
import { expectNoHorizontalScroll, test } from "./helpers";

// A visitor who has never chosen a language.
test.use({ storageState: { cookies: [], origins: [] } });

test("a first visit opens in Arabic, right to left, even on an English device", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("حوّل سيارتك");
  await expectNoHorizontalScroll(page);
});

test("the switch changes to English and back, on the same address, and is remembered", async ({ page }) => {
  await page.goto("/cars/ferrari-f40");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "English (EN)" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page).toHaveURL(/\/cars\/ferrari-f40$/);
  await page.goto("/about");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "عربي" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
});

test("a whole order in Arabic, with Arabic digits in the postal code", async ({ page }) => {
  await page.goto("/cars/ferrari-f40");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /ضيف عالسلة/ }).first().click();
  await page.goto("/checkout");
  await page.waitForLoadState("networkidle");
  const pay = page.getByRole("button", { name: /^دفع تجريبي/ });
  await pay.click();
  await expect(page.getByRole("link", { name: "اكتب اسمك الكامل" })).toBeVisible();
  await page.getByLabel("الاسم الكامل").fill("سامر الحلبي");
  await page.getByLabel("الإيميل").fill("samer@example.com");
  await page.getByLabel("العنوان").fill("شارع التجربة 12");
  await page.getByLabel("المدينة").fill("برلين");
  await page.getByLabel("الرمز البريدي").fill("١٠١١٥");
  await page.getByLabel("البلد").selectOption("DE");
  await pay.click();
  await expect(page).toHaveURL(/\/order\/success\/SC-/, { timeout: 30_000 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("طلبك تأكّد.");
  await expect(page.locator("main")).toContainText("10115");
});

test("the demo chat answers in Arabic", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "احكي معنا" }).click();
  await page.getByRole("button", { name: "قديش سعر البوستر؟" }).click();
  await expect(page.getByRole("log")).toContainText("الأسعار التجريبية");
});

test("the internal language addresses lead to the normal ones, and a wrong address says so in Arabic", async ({ page }) => {
  await page.goto("/en/cars");
  await expect(page).toHaveURL(/\/cars$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  const missing = await page.goto("/nope");
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "ضعنا شوي." })).toBeVisible();
});
