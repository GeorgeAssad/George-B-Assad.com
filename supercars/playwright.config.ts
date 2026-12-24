import { defineConfig } from "@playwright/test";

/* E2E runs against a running server (dev, `next start`, or `wrangler dev`).
 *   E2E_BASE_URL   defaults to http://localhost:3111
 *   CHROMIUM_PATH  defaults to the pre-installed Chromium in this environment */
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3111";
const executablePath = process.env.CHROMIUM_PATH ?? "/opt/pw-browsers/chromium";

/* The site opens in Arabic. Most tests read the English pages, so they arrive as a visitor who picked English;
 * tests/e2e/language.spec.ts clears this to check Arabic and the switch. */
const english = { name: "sc-lang", value: "en", domain: new URL(baseURL).hostname, path: "/", expires: -1, httpOnly: false, secure: false, sameSite: "Lax" as const };

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  expect: { timeout: 10_000 },
  workers: 1,
  reporter: [["list"]],
  outputDir: process.env.E2E_OUT ?? "test-results",
  use: { baseURL, storageState: { cookies: [english], origins: [] }, launchOptions: { executablePath, args: ["--no-sandbox"] }, screenshot: "off", trace: "off" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  ],
});
