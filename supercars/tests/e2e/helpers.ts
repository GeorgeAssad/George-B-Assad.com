import { test as base, type Page } from "@playwright/test";

const SHOTS = process.env.E2E_SHOTS;

/** Saves a screenshot when E2E_SHOTS=<dir> is set (visual review during development). */
export async function shot(page: Page, name: string, project: string) {
  if (!SHOTS) return;
  await page.waitForTimeout(1200); // let entrance animations and smooth scrolling settle
  await page.screenshot({ path: `${SHOTS}/${project}-${name}.png`, fullPage: false });
}

/** Fails the test if the page scrolls horizontally. */
export async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 0) throw new Error(`Horizontal overflow of ${overflow}px on ${page.url()}`);
}

/** Regression guard: fixed bars must sit inside the viewport (a transform on an ancestor once pushed them off-screen). */
export async function expectFixedBarsInViewport(page: Page) {
  const bad = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("div.fixed")]
      .filter((el) => getComputedStyle(el).position === "fixed" && el.offsetParent !== undefined && el.getBoundingClientRect().height > 0)
      .map((el) => ({ cls: el.className.slice(0, 40), top: el.getBoundingClientRect().top, bottom: el.getBoundingClientRect().bottom, h: window.innerHeight }))
      .filter((r) => r.top >= r.h || r.bottom > r.h + 1),
  );
  if (bad.length) throw new Error(`Fixed element(s) outside the viewport: ${JSON.stringify(bad)}`);
}


/**
 * Each test gets its own client identity so per-IP rate limits (which are real
 * and intentionally strict on making pictures) don't couple tests together.
 * `CF-Connecting-IP` is what Cloudflare's edge sets in production; locally we set it ourselves.
 */
export const test = base.extend({
  page: async ({ page }, provide) => {
    const octet = () => Math.floor(Math.random() * 250) + 2;
    await page.context().setExtraHTTPHeaders({ "cf-connecting-ip": `10.${octet()}.${octet()}.${octet()}` });

    // Any Content-Security-Policy violation or uncaught page error fails the test.
    const problems: string[] = [];
    page.on("console", (msg) => {
      const text = msg.text();
      if (/content security policy|refused to (load|execute|apply|connect|frame)/i.test(text)) problems.push(`CSP: ${text.slice(0, 200)}`);
      // Browsers warn about malformed/unknown security headers (e.g. an unrecognised Permissions-Policy feature).
      if (msg.type() === "warning" && /permissions-policy|feature-policy|header/i.test(text)) problems.push(`Header warning: ${text.slice(0, 200)}`);
    });
    page.on("pageerror", (err) => problems.push(`pageerror: ${err.message.slice(0, 200)}`));

    await provide(page);
    if (problems.length) throw new Error(`Browser reported problems:\n${problems.join("\n")}`);
  },
});

export const OWN_CAR = { brand: "Audi", model: "RS 3 Sedan", year: "2024", paint: "Kyalami Green" };

/** Describes a car on "Your own car" (the page must be ready first: it fills itself from the address). */
export async function describeCar(page: Page, car: Partial<typeof OWN_CAR> = OWN_CAR) {
  await page.waitForLoadState("networkidle");
  const form = page.getByRole("form", { name: "Your car" });
  if (car.brand) await form.getByLabel(/^Brand/).fill(car.brand);
  if (car.model) await form.getByLabel(/^Full model name/).fill(car.model);
  if (car.year) await form.getByLabel(/^Year/).fill(car.year);
  if (car.paint) await form.getByLabel(/^Colour of the car/).fill(car.paint);
}

export async function fillAddress(page: Page) {
  await page.getByLabel(/^Full name/).fill("George Assad");
  await page.getByLabel(/^Email/).fill("george@example.com");
  await page.getByLabel(/^Address/).fill("1 Demo Street");
  await page.getByLabel(/^City/).fill("Berlin");
  await page.getByLabel(/^Postal code/).fill("10115");
  await page.getByLabel(/^Country/).selectOption("DE");
}
