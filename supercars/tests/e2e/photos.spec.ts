import { expect, type Page } from "@playwright/test";
import { expectNoHorizontalScroll, shot, test } from "./helpers";

/** Makes every lazy image on show load now (scrolling alone is flaky on slow runners) and waits until all have finished.
 * Pictures inside something hidden at this screen size are rightly never downloaded, so they do not count. */
async function loadAllImages(page: Page) {
  await page.waitForFunction(() => {
    const shown = [...document.images].filter((i) => i.checkVisibility());
    shown.forEach((i) => { if (i.loading === "lazy") i.loading = "eager"; });
    return shown.every((i) => i.complete);
  }, null, { timeout: 30_000 });
}

const brokenImages = (page: Page) =>
  page.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src));

test("home: the three posters on the opening wall load and stay inside the screen", async ({ page }, info) => {
  await page.goto("/");
  const wall = page.getByRole("list", { name: "Three of the posters" });
  const images = wall.locator("img");
  await expect(images).toHaveCount(3);
  for (const img of await images.all()) {
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(100);
    expect(await img.evaluate((el: HTMLImageElement) => el.currentSrc)).toMatch(/\/posters\/[a-z0-9-]+\/(black|white)-face-\d+\.(avif|webp)$/);
  }
  await expect(images.nth(1)).toHaveAttribute("fetchpriority", "high");
  await expectNoHorizontalScroll(page);
  await shot(page, "photo-home-hero", info.project.name);
});

test("home: the page is light, and the gallery at the top is its one deliberately dark area", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem("sc-theme", "light"));
  await page.goto("/");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(245, 245, 247)");
  const gallery = page.locator("main .gallery-dark.under-header, main .under-header .gallery-dark").first();
  await expect(gallery).toHaveCSS("color-scheme", "dark");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("color", "rgb(245, 245, 247)"); // light text on the dark wall
});

test("home: the dark theme turns the whole page dark", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem("sc-theme", "dark"));
  await page.goto("/");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(0, 0, 0)");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("color", "rgb(245, 245, 247)");
});

test("home: all 32 posters in the row, and their pictures load", async ({ page }, info) => {
  await page.goto("/");
  await loadAllImages(page);
  expect(await brokenImages(page)).toEqual([]);
  const tiles = page.locator("section[aria-labelledby='cars-title'] ul a[href^='/cars/']");
  expect(await tiles.count()).toBe(32);
  expect(await tiles.filter({ has: page.locator("picture") }).count()).toBe(32);
  await expectNoHorizontalScroll(page);
  await shot(page, "photo-home-tiles", info.project.name);
});

test("cars page: 32 posters, black or white, filtered by brand", async ({ page }, info) => {
  await page.goto("/cars");
  await loadAllImages(page);
  expect(await brokenImages(page)).toEqual([]);
  const tiles = page.locator("main ul a[href^='/cars/']");
  expect(await tiles.count()).toBe(32);
  await page.getByRole("button", { name: "White", exact: true }).click();
  await expect(tiles.first()).toHaveAttribute("href", /color=white/);
  await expect(tiles.first().locator("img")).toHaveAttribute("src", /white-card-/);
  // Filtering by brand narrows the grid (and the URL keeps the filter).
  await page.getByRole("button", { name: "BMW", exact: true }).click();
  await expect(tiles).toHaveCount(2);
  await expect(page).toHaveURL(/brand=bmw/);
  await expectNoHorizontalScroll(page);
  await shot(page, "photo-cars", info.project.name);
});

test("poster pictures are served as cacheable, small files", async ({ request }) => {
  const res = await request.get("/posters/ferrari-f40/black-front-960.avif");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toMatch(/image\/avif/);
  expect(Number(res.headers()["content-length"] ?? 0)).toBeLessThan(100 * 1024);
});

test("home: the four sizes hang side by side at their true proportions, one size hangs next to a bank card", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("section[aria-labelledby='size-title']");
  await section.scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  const boards = section.locator(".room-poster");
  await expect(boards).toHaveCount(4);
  await page.waitForTimeout(1200);
  const heights = async () => (await boards.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))).sort((a, b) => a - b);
  const [s30, s40, s60, s70] = await heights();
  expect(s60! / s30!).toBeCloseTo(2, 1);
  expect(s70! / s40!).toBeCloseTo(1.75, 1);
  // Two sizes, then one: the bank card appears (8.56 cm wide) next to the single poster.
  const chip = (name: string) => section.getByRole("button", { name, exact: true });
  await chip("20 × 30 cm").click();
  await chip("30 × 40 cm").click();
  await expect(boards).toHaveCount(2);
  await expect(section.locator(".bank-card")).toHaveCount(0);
  await chip("50 × 70 cm").click();
  await expect(boards).toHaveCount(1);
  await expect(section.locator(".bank-card")).toHaveCount(1);
  await page.waitForTimeout(1200);
  const ratio = await section.evaluate((el) => el.querySelector(".room-poster")!.getBoundingClientRect().width / el.querySelector(".bank-card")!.getBoundingClientRect().width);
  expect(ratio).toBeCloseTo(40 / 8.56, 0);
  // The last one cannot be taken away.
  await chip("40 × 60 cm").click();
  await expect(boards).toHaveCount(1);
});

test("no old car pictures are left anywhere", async ({ page }) => {
  for (const path of ["/", "/cars", "/your-car", "/how-it-works", "/about", "/track?order=SC-100234"]) {
    await page.goto(path);
    await loadAllImages(page);
    expect(await brokenImages(page), path).toEqual([]);
    const foreign = await page.evaluate(() => [...document.images].map((i) => new URL(i.currentSrc || i.src).pathname).filter((p) => !/^\/(posters|room|art)\//.test(p)));
    expect(foreign, path).toEqual([]);
  }
});
