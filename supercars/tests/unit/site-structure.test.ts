import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import sitemap from "@/app/sitemap";
import { hasStickyBar, headerCreateMode, showsHeaderCreate } from "@/lib/layout-rules";
import { footerLinks, primaryNav } from "@/config/nav";

/* The store keeps every page but says everything once: navigation only in the header,
 * one generic 'Choose your car' button per page. These tests pin that structure. */

describe("redirects for old links", async () => {
  const rules = (await nextConfig.redirects?.()) ?? [];
  const to = (source: string) => rules.find((r) => r.source === source)?.destination;

  it("keeps real pages real (no redirect away from them)", () => {
    for (const page of ["/cars", "/your-car", "/how-it-works", "/about", "/track"]) expect(to(page), page).toBeUndefined();
  });

  it("sends retired URLs somewhere useful", () => {
    expect(to("/shop")).toBe("/cars");
    expect(to("/products/:path*")).toBe("/cars");
    expect(to("/create")).toBe("/your-car");
    expect(to("/credits")).toBe("/legal");
    expect(to("/returns")).toBe("/shipping");
    expect(to("/cart")).toBe("/checkout");
  });

  it("are permanent and never redirect to themselves", () => {
    for (const r of rules) {
      expect(r.permanent).toBe(true);
      expect(r.destination.split("?")[0]).not.toBe(r.source);
    }
  });
});

describe("sitemap", () => {
  it("lists every public page and no redirect", async () => {
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toEqual(expect.arrayContaining(["/", "/cars", "/your-car", "/how-it-works", "/about", "/shipping", "/cars/bmw-m3-g80"]));
    for (const gone of ["/returns", "/cart", "/shop", "/create", "/credits"]) expect(urls).not.toContain(gone);
    expect(urls.some((u) => u.startsWith("/products/"))).toBe(false);
  });
});

describe("one place for navigation, one main button", () => {
  it("the header offers the button on the information pages only", () => {
    for (const page of ["/how-it-works", "/about", "/track", "/shipping", "/privacy", "/legal"]) expect(showsHeaderCreate(page), page).toBe(true);
    for (const page of ["/", "/cars", "/cars/bmw-m3-g80", "/your-car", "/checkout", "/order/success/SC-123456"]) expect(showsHeaderCreate(page), page).toBe(false);
  });

  it("on Home the header's button waits for the page's own to scroll away; it never shows where the visitor is already choosing or buying", () => {
    expect(headerCreateMode("/")).toBe("after-hero");
    for (const page of ["/cars", "/cars/ferrari-f40", "/your-car", "/checkout", "/order/success/SC-123456"]) expect(headerCreateMode(page), page).toBe("never");
  });

  it("only checkout renders its own sticky bar", () => {
    expect(hasStickyBar("/checkout")).toBe(true);
    for (const page of ["/", "/your-car"]) expect(hasStickyBar(page), page).toBe(false);
  });

  it("the header navigation and the footer never list the same page", () => {
    const nav = primaryNav.map((l) => l.href);
    const foot = footerLinks.map((l) => l.href);
    expect(new Set(nav).size).toBe(nav.length);
    expect(new Set(foot).size).toBe(foot.length);
    for (const href of foot) expect(nav).not.toContain(href);
    expect(nav).toEqual(["/cars", "/your-car", "/how-it-works", "/about", "/track"]);
  });
});
