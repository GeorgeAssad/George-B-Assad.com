import { expect } from "@playwright/test";
import { describeCar, expectNoHorizontalScroll, shot, test } from "./helpers";

/* "Your own car": the customer types a car and sees its poster. The real picture service is never called here:
 * the answers of our own server are played by the test, so no credits are spent. */

const poster = (page: import("@playwright/test").Page) => page.getByRole("img", { name: /^Your poster:/ });

test("the poster follows the words, the colour and the background", async ({ page }, info) => {
  await page.goto("/your-car");
  await describeCar(page);
  await expect(poster(page)).toHaveAccessibleName("Your poster: Audi RS 3 Sedan, 2024, black background");
  await expect(poster(page)).toContainText("Audi RS 3 Sedan");
  await page.getByRole("button", { name: "Red", exact: true }).click();
  await expect(page.getByLabel(/^Colour of the car/)).toHaveValue("Red");
  await page.getByRole("button", { name: "White", exact: true }).last().click();
  await page.getByRole("radio", { name: /50 × 70 cm/ }).check();
  await expect(page.getByRole("button", { name: /^Add to cart/ })).toContainText("€79");
  await expectNoHorizontalScroll(page);
  await shot(page, "own-car", info.project.name);
});

test("missing words are pointed out, and nothing is sent", async ({ page }) => {
  let asked = 0;
  await page.route("**/api/preview", (route) => { asked++; return route.abort(); });
  await page.goto("/your-car");
  await describeCar(page, { brand: "Audi" });
  await page.getByRole("button", { name: "Show me the preview" }).click();
  await expect(page.getByLabel(/^Full model name/)).toBeFocused();
  await expect(page.getByText("Enter the year, like 2021")).toBeVisible();
  await page.getByRole("button", { name: /^Add to cart/ }).click();
  await expect(page.getByRole("dialog", { name: "Shopping cart" })).toHaveCount(0);
  expect(asked).toBe(0);
});

test("without a picture service the page says so honestly", async ({ page }) => {
  await page.goto("/your-car");
  await describeCar(page);
  await page.getByRole("button", { name: "Show me the preview" }).click();
  await expect(page.getByText("Your words are in place.")).toBeVisible();
});

test("with a picture service the finished car appears on the poster, and goes when the words change", async ({ page }, info) => {
  let looks = 0;
  await page.route("**/api/preview", (route) => route.fulfill({ json: { mode: "photo", token: "gen_12345678.9999999999999.abcdefgh" } }));
  await page.route("**/api/preview/status", (route) => (++looks === 1 ? route.fulfill({ status: 502, json: { error: { message: "hiccup" } } }) : route.fulfill({ json: { status: looks < 3 ? "pending" : "ready" } })));
  await page.route("**/api/preview/image**", (route) => route.fulfill({ path: "public/art/car-veil.webp", contentType: "image/webp" }));
  await page.goto("/your-car");
  await describeCar(page);
  await page.getByRole("button", { name: "Show me the preview" }).click();
  await expect(page.getByText("Making the picture of your car…")).toBeVisible();
  await expect(page.getByRole("button", { name: "Making your preview…" })).toBeDisabled();
  await expect(page.getByText("This is your car on the poster.")).toBeVisible({ timeout: 25_000 }); // one lost answer on the way is forgiven
  const photo = page.locator("img[src^='/api/preview/image?token=']");
  await expect.poll(() => photo.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(100);
  await shot(page, "own-car-photo", info.project.name);
  await page.getByLabel(/^Colour of the car/).fill("Red");
  await expect(photo).toHaveCount(0);
  await expect(page.getByText(/You changed the details/)).toBeVisible();
});

test("a refused picture is explained, and the poster can still be ordered", async ({ page }) => {
  await page.route("**/api/preview", (route) => route.fulfill({ status: 503, json: { error: { code: "previews_paused", message: "We made a lot of previews today. You can still order your poster." } } }));
  await page.goto("/your-car");
  await describeCar(page);
  await page.getByRole("button", { name: "Show me the preview" }).click();
  await expect(page.getByText(/You can still order your poster/)).toBeVisible();
  await expect(page.getByRole("button", { name: /^Add to cart/ })).toBeEnabled();
});

test("a car that is already in the list is offered at once", async ({ page }) => {
  await page.goto("/your-car");
  await describeCar(page, { brand: "Ferrari", model: "F40" });
  await page.getByRole("link", { name: /It is ready to order/ }).click();
  await expect(page).toHaveURL(/\/cars\/ferrari-f40$/);
});

test("a search without a result leads here with the car filled in", async ({ page }) => {
  await page.goto("/cars?q=bmw+m5+touring");
  await expect(page.getByText("We don't have this one yet.")).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "Make my own car" }).first().click();
  await expect(page).toHaveURL(/\/your-car\?car=/);
  await expect(page.getByLabel(/^Brand/)).toHaveValue("BMW");
  await expect(page.getByLabel(/^Full model name/)).toHaveValue("m5 touring");
});
