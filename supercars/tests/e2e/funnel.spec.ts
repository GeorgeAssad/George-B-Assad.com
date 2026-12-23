import { expect, type Page } from "@playwright/test";
import { test } from "./helpers";

/* Every page exists, but the store says everything once: navigation only in the header, one generic
 * "Choose your car" button per page (the page's own on Home, the header's on information pages,
 * none where the visitor is already choosing or buying), short pages.
 * These tests keep it that way. */

const SCREENS = [
  { name: "phone", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "laptop", width: 1440, height: 900 },
] as const;

const NAV_HREFS = ["/cars", "/your-car", "/how-it-works", "/about", "/track"] as const;

const PAGES = [
  "/", "/cars", "/cars/bmw-m3-g80", "/cars/toyota-gr-supra-a90", "/your-car", "/how-it-works", "/about", "/track",
  "/shipping", "/privacy", "/terms", "/legal", "/checkout",
];

async function settle(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1400); // entrance animations
}

/* Screens of content (page height ÷ viewport height), measured on the current design plus a small margin.
 * The owner chose longer selling pages (2026-12-23): Home tells the story with a scroll scene and the sizes on a real
 * wall, Cars lists all 32 posters (phones start with 12 and a "Show all" button), and How it works and About are told
 * in big pictures. A budget catches a page that grows by accident. */
const LENGTH_BUDGETS: Record<(typeof SCREENS)[number]["name"], [string, number][]> = {
  phone: [["/", 6.7], ["/cars", 4.2], ["/cars/porsche-911-gt3-rs-992", 4.6], ["/your-car", 3.5], ["/how-it-works", 3.8], ["/about", 3.7], ["/track", 1.01]],
  tablet: [["/", 5.9], ["/cars", 5.8], ["/cars/porsche-911-gt3-rs-992", 3.8], ["/your-car", 2.6], ["/how-it-works", 3.8], ["/about", 3.8], ["/track", 1.01]],
  laptop: [["/", 6.6], ["/cars", 5.8], ["/cars/porsche-911-gt3-rs-992", 3.6], ["/your-car", 2.4], ["/how-it-works", 3.6], ["/about", 4.4], ["/track", 1.01]],
};

test.describe("every page keeps its length, and the way into an order is on the first screen", () => {
  test.beforeEach(({}, info) => {
    test.skip(info.project.name === "mobile", "sets its own viewports");
  });

  for (const screen of SCREENS) {
    test(`length budget, ${screen.name} ${screen.width}×${screen.height}`, async ({ page }) => {
      await page.setViewportSize({ width: screen.width, height: screen.height });
      const over: string[] = [];
      for (const [path, max] of LENGTH_BUDGETS[screen.name]) {
        await settle(page, path);
        const screens = await page.evaluate(() => document.documentElement.scrollHeight / window.innerHeight);
        if (screens > max) over.push(`${path}: ${screens.toFixed(2)} screens (max ${max})`);
      }
      expect(over, over.join("\n")).toEqual([]);
    });

    test(`the first screen holds the way in, ${screen.name}`, async ({ page }) => {
      await page.setViewportSize({ width: screen.width, height: screen.height });
      // Home: the headline, the one main button and the three posters on the wall all fit the first screen.
      await settle(page, "/");
      const hero = page.locator("section[aria-labelledby='hero-title']");
      const choose = hero.getByRole("link", { name: "Choose your car" });
      await expect(choose).toHaveCount(1);
      const chooseBottom = await choose.evaluate((el) => el.getBoundingClientRect().bottom);
      expect(chooseBottom, "Choose your car bottom edge").toBeLessThanOrEqual(screen.height);
      const stage = await hero.getByRole("list", { name: "Three of the posters" }).evaluate((el) => { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; });
      expect(stage.top, "posters top edge").toBeGreaterThanOrEqual(0);
      expect(stage.bottom, "posters bottom edge").toBeLessThanOrEqual(screen.height);
      // Every ready-made poster is one tap away in the row right below it.
      await expect(page.locator("section[aria-labelledby='cars-title'] ul a[href^='/cars/']")).toHaveCount(32);
      // A car page: a button that orders is on the first screen (the page's own, or on phones the bar).
      for (const slug of ["porsche-911-gt3-rs-992", "ferrari-f40"]) {
        await settle(page, `/cars/${slug}`);
        const inView = await page.getByRole("button", { name: /^Add to cart/ }).evaluateAll((els) =>
          els.some((el) => { const r = el.getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= window.innerHeight; }),
        );
        expect(inView, `${slug}: Add to cart`).toBe(true);
      }
    });
  }
});

test.describe("one place for navigation, one main button", () => {
  test("no page repeats the header's links or carries a second generic button", async ({ page }) => {
    const offenders: string[] = [];
    const cta = (scope: "header" | "main" | "footer") => page.locator(`${scope} a[href='/cars']`).filter({ hasText: /^(Choose your car|ChooseChoose your car)$/, visible: true });
    for (const path of PAGES) {
      await settle(page, path);
      // Generic button = "Choose your car" → /cars. None on the car pages or on the own-car page (already choosing).
      // Home has its own, so its header has none until it scrolls away.
      const inHeader = await cta("header").count();
      const inBody = (await cta("main").count()) + (await cta("footer").count());
      const want = path === "/your-car" || path === "/cars" || path.startsWith("/cars/") ? 0 : 1;
      if (inHeader + inBody !== want) offenders.push(`${path}: ${inHeader} in the header + ${inBody} in the page, expected ${want} in total`);
      const bodyAllowed = path === "/" || path.startsWith("/checkout");
      if (inBody && !bodyAllowed) offenders.push(`${path}: ${inBody} main button(s) outside the header`);
      if (bodyAllowed && inHeader) offenders.push(`${path}: the header repeats the page's button`);
      // The header's own pages are never linked again in the page body or footer (the breadcrumb and the main button are the
      // exceptions, and the one band that leads to "Your own car" from the lists).
      for (const href of NAV_HREFS) {
        const repeated = await page.locator(`main a[href='${href}']:not(nav[aria-label='Breadcrumb'] a), footer a[href='${href}']`).filter({ hasNotText: /Choose your car|Find their car|Make my own car/ }).count();
        if (repeated) offenders.push(`${path}: ${repeated} repeat(s) of ${href} outside the header`);
      }
    }
    expect(offenders, offenders.join("\n")).toEqual([]);
  });

  test("the header carries the five pages, on a laptop as links and on a phone in one menu", async ({ page }, info) => {
    await settle(page, "/how-it-works");
    const header = page.getByRole("banner");
    if (info.project.name === "mobile") {
      await expect(header.getByRole("navigation", { name: "Primary" })).toBeHidden();
      await header.getByRole("button", { name: "Open menu" }).click();
      const menu = page.getByRole("dialog", { name: "Menu" });
      for (const name of ["Cars", "Your own car", "How it works", "About", "Track order"]) await expect(menu.getByRole("link", { name })).toBeVisible();
      await expect(menu.getByRole("link", { name: "How it works" })).toHaveAttribute("aria-current", "page");
      await menu.getByRole("link", { name: "About" }).click();
      await expect(page).toHaveURL(/\/about$/);
      await expect(page.getByRole("dialog", { name: "Menu" })).toHaveCount(0); // navigating closes it
    } else {
      const nav = header.getByRole("navigation", { name: "Primary" });
      for (const name of ["Cars", "Your own car", "How it works", "About", "Track order"]) await expect(nav.getByRole("link", { name })).toBeVisible();
      await expect(nav.getByRole("link", { name: "How it works" })).toHaveAttribute("aria-current", "page");
    }
    await expect(header.getByRole("button", { name: /Open cart/ })).toBeVisible();
    // No mobile tab bar and no floating chat button; the one chat link lives in the footer.
    await expect(page.getByRole("navigation", { name: "Quick navigation" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Open support chat" })).toHaveCount(0);
    await expect(page.getByRole("contentinfo").getByRole("button", { name: "Chat with us" })).toBeVisible();
  });

  test("the footer is legal text only", async ({ page }) => {
    await settle(page, "/");
    const hrefs = await page.getByRole("contentinfo").getByRole("link").evaluateAll((els) => els.map((el) => el.getAttribute("href") ?? "").filter((h) => h.startsWith("/")));
    expect(hrefs.sort()).toEqual(["/legal", "/privacy", "/shipping", "/terms"]);
  });
});

test("every page answers, and old links land somewhere useful", async ({ page }) => {
  for (const path of ["/", "/cars", "/your-car", "/how-it-works", "/about", "/track", "/shipping", "/legal"]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    await expect(page.getByRole("heading", { level: 1 }), path).toBeVisible();
  }
  const expected: [string, RegExp][] = [
    ["/shop", /\/cars$/],
    ["/products/framed-car-poster", /\/cars$/],
    ["/create", /\/your-car$/],
    ["/credits", /\/legal$/],
    ["/returns", /\/shipping$/],
    ["/cart", /\/checkout$/],
  ];
  for (const [from, to] of expected) {
    await page.goto(from);
    await expect(page, from).toHaveURL(to);
  }
});

test("a ready-made poster takes three taps from the home page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /BMW M3 Competition poster/ }).click(); // 1 — the card
  await page.locator("[data-car-cta] button, .action-bar button").first().click(); // 2 — defaults are pre-selected
  await page.getByRole("dialog", { name: "Shopping cart" }).getByRole("link", { name: "Checkout" }).click(); // 3
  await expect(page).toHaveURL(/\/checkout$/);
});

test("on Home the header's button appears only once the hero's has scrolled away", async ({ page }) => {
  await settle(page, "/");
  const header = page.getByRole("banner");
  const hero = page.locator("section[aria-labelledby='hero-title']").getByRole("link", { name: "Choose your car" });
  await expect(header.getByRole("link", { name: "Choose your car" })).toHaveCount(0);
  await expect(hero).toBeInViewport();
  await page.locator("#cars-title").scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 600);
  await expect(header.getByRole("link", { name: "Choose your car" })).toBeVisible();
  await expect(hero).not.toBeInViewport();
});

test("the header is dark only while the gallery is behind it, also after changing page", async ({ page }) => {
  await settle(page, "/");
  const header = page.getByRole("banner");
  await expect(header).toHaveClass(/scope-dark/);
  await page.locator("section[aria-labelledby='hero-title']").getByRole("link", { name: "Choose your car" }).click(); // client-side
  await expect(page).toHaveURL(/\/cars$/);
  await expect(header).not.toHaveClass(/scope-dark/);
  await page.goBack();
  await expect(header).toHaveClass(/scope-dark/);
});

test("a car page sells: breadcrumb, price, colour, sizes, delivery, pictures, questions, similar posters", async ({ page }, info) => {
  await settle(page, "/cars/bmw-m3-g80");
  await expect(page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "BMW" })).toHaveAttribute("href", "/cars?brand=bmw");
  await expect(page.getByText(/^Order today, arrives around /)).toBeVisible();
  for (const size of ["20 × 30", "30 × 40", "40 × 60", "50 × 70"]) await expect(page.getByRole("radio", { name: new RegExp(`${size} cm`) })).toBeVisible();
  await expect(page.getByRole("radio", { name: /40 × 60 cm/ })).toBeChecked();
  await expect(page.getByRole("group", { name: "Pictures" }).getByRole("button")).toHaveCount(3);
  await expect(page.getByRole("heading", { name: "Complete your wall." })).toBeVisible();
  // Black or white, kept in the address.
  await page.getByRole("button", { name: "White", exact: true }).click();
  await expect(page).toHaveURL(/color=white/);
  await expect(page.locator("main picture img").first()).toHaveAttribute("src", /\/white-front-/);
  // The pictures open large and can be stepped through.
  await page.getByRole("button", { name: /^Enlarge picture/ }).click();
  const viewer = page.getByRole("dialog", { name: /pictures/ });
  await expect(viewer).toBeVisible();
  await viewer.getByRole("button", { name: "Next picture" }).click();
  await expect(viewer.getByText(/Close-up/)).toBeVisible();
  await viewer.getByRole("button", { name: "Zoom in" }).click();
  await expect(viewer.getByRole("button", { name: "Zoom out" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  // On a phone the bar keeps Add to cart at hand; on a laptop there is only the page's own button.
  await expect(page.getByRole("button", { name: /^Add to cart/ }).filter({ visible: true })).toHaveCount(info.project.name === "mobile" ? 2 : 1);
});

test("a ready-made order goes all the way to tracking", async ({ page }) => {
  await page.goto("/cars/ferrari-f40?color=white");
  await page.waitForLoadState("networkidle");
  await page.getByRole("radio", { name: /30 × 40 cm/ }).check();
  await page.locator("[data-car-cta] button").click();
  const cart = page.getByRole("dialog", { name: "Shopping cart" });
  await expect(cart.getByText("Ferrari F40")).toBeVisible();
  await expect(cart.getByText(/White · 30 × 40 cm/)).toBeVisible();
  await expect(cart.getByRole("link", { name: /Edit/ })).toHaveCount(0);
  await cart.getByRole("link", { name: "Checkout" }).click();
  await page.getByLabel(/^Full name/).fill("Test Buyer");
  await page.getByLabel(/^Email/).fill("buyer@example.com");
  await page.getByLabel(/^Address/).fill("1 Demo Street");
  await page.getByLabel(/^City/).fill("Berlin");
  await page.getByLabel(/^Postal code/).fill("10115");
  await page.getByLabel(/^Country/).selectOption("DE");
  await page.getByRole("button", { name: /Demo payment · €46\.90/ }).click();
  await expect(page.getByRole("heading", { name: "Order confirmed." })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/White · 30 × 40 cm/).first()).toBeVisible();
  const orderId = page.url().split("/").pop()!;
  await page.goto(`/track?order=${orderId}`);
  await expect(page.getByRole("article", { name: `Order ${orderId}` })).toContainText("White · 30 × 40 cm");
});

test("the colour chosen in a list is the colour on the poster's page", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const row = page.locator("section[aria-labelledby='cars-title']");
  await row.getByRole("button", { name: "White", exact: true }).click();
  await row.getByRole("link", { name: /BMW M3 Competition poster/ }).click(); // client-side navigation
  await expect(page).toHaveURL(/\/cars\/bmw-m3-g80\?color=white$/);
  const white = page.getByRole("group", { name: "Poster colour" }).getByRole("button", { name: "White" });
  await expect(white).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("article picture img").first()).toHaveAttribute("src", /\/white-front-/);
  // Another poster starts from its own address, not from the last one's colour.
  await page.locator("section[aria-labelledby='more-title'] a").first().click();
  await expect(page).not.toHaveURL(/bmw-m3-g80/);
  await expect(white).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("article picture img").first()).toHaveAttribute("src", /\/black-front-/);
});
