import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { POSTER_COLOURS, POSTER_VIEWS } from "@/domain/poster";
import { SIZE_IDS } from "@/domain/catalog";
import { money } from "@/domain/money";
import { CARD_FALLBACK, CARD_WIDTHS, FACE_FALLBACK, FACE_WIDTHS, VIEW_FALLBACK, VIEW_WIDTHS, cardPath, facePath, shareImagePath, viewPath } from "@/lib/poster-image";
import { filterPosters } from "@/lib/poster-search";
import { cartItemInputSchema } from "@/lib/validation";
import { hashCart } from "@/server/checkout/checkout-service";
import { quoteCart } from "@/server/checkout/pricing";
import { getRepositories } from "@/server/repositories";

const repos = getRepositories();
const posters = await repos.posters.list();
const ready = { id: "r1", productId: "ready-car-poster", sizeId: "40x60", carSlug: "ferrari-f40", colour: "white", quantity: 1 } as const;
const file = (path: string) => join("public", path);

describe("ready-made poster catalog", () => {
  it("has 32 cars with unique slugs and a known brand each", async () => {
    expect(posters).toHaveLength(32);
    expect(new Set(posters.map((p) => p.slug)).size).toBe(32);
    const brands = new Set((await repos.posters.listBrands()).map((b) => b.id));
    for (const p of posters) expect(brands.has(p.brandId), p.slug).toBe(true);
  });

  it("finds a car by brand, model or year, ignoring accents", () => {
    const find = (q: string) => filterPosters(posters, { q, brand: null }).map((p) => p.slug);
    expect(find("huracan")).toEqual(["lamborghini-huracan-lp610"]);
    expect(find("gt3 porsche")).toEqual(["porsche-911-gt3-rs-992"]);
    expect(find("1987")).toEqual(["ferrari-f40"]);
  });
});

describe("poster pictures", () => {
  it("exist in every size for both colours, and every card stays light", () => {
    const missing: string[] = [];
    const heavy: string[] = [];
    const check = (path: string, maxKb: number) => {
      if (!existsSync(file(path))) missing.push(path);
      else if (statSync(file(path)).size > maxKb * 1024) heavy.push(path);
    };
    for (const p of posters) {
      check(shareImagePath(p.slug), 250);
      for (const colour of POSTER_COLOURS) {
        for (const w of CARD_WIDTHS) check(cardPath(p.slug, colour, w, "avif"), 70);
        check(cardPath(p.slug, colour, CARD_FALLBACK, "webp"), 90);
        for (const w of FACE_WIDTHS) check(facePath(p.slug, colour, w, "avif"), 90);
        check(facePath(p.slug, colour, FACE_FALLBACK, "webp"), 110);
        for (const view of POSTER_VIEWS) {
          for (const w of VIEW_WIDTHS) check(viewPath(p.slug, colour, view, w, "avif"), 200);
          check(viewPath(p.slug, colour, view, VIEW_FALLBACK, "webp"), 150);
        }
      }
    }
    expect(missing).toEqual([]);
    expect(heavy).toEqual([]);
  });

  it("has no leftover folders and no original print files", () => {
    expect(readdirSync("public/posters").sort()).toEqual(posters.map((p) => p.slug).sort());
    for (const p of posters) expect(readdirSync(join("public/posters", p.slug)).filter((f) => !/\.(avif|webp)$/.test(f))).toEqual([]);
  });
});

describe("buying a ready-made poster", () => {
  it("is priced by the server in its four sizes", async () => {
    const q = await quoteCart([ready, { ...ready, id: "r2", sizeId: "30x40", colour: "black", quantity: 2 }]);
    expect(q.rejected).toEqual([]);
    expect(q.lines.map((l) => [l.vehicleName, l.unitPrice])).toEqual([["Ferrari F40", money(5900)], ["Ferrari F40", money(3900)]]);
    expect(q.totals.subtotal).toEqual(money(5900 + 2 * 3900));
    const all = await quoteCart(SIZE_IDS.map((sizeId) => ({ ...ready, id: sizeId, sizeId })));
    expect(all.lines.map((l) => l.unitPrice.amount)).toEqual([2900, 3900, 5900, 7900]);
  });

  it("refuses a car that has no poster", async () => {
    const q = await quoteCart([{ ...ready, carSlug: "fiat-500" }]);
    expect(q.lines).toEqual([]);
    expect(q.rejected).toHaveLength(1);
  });

  it("accepts only the four sizes, two colours and no other fields", () => {
    expect(cartItemInputSchema.safeParse(ready).success).toBe(true);
    expect(cartItemInputSchema.safeParse({ ...ready, sizeId: "60x90" }).success).toBe(false);
    expect(cartItemInputSchema.safeParse({ ...ready, colour: "red" }).success).toBe(false);
    expect(cartItemInputSchema.safeParse({ ...ready, templateId: "racing" }).success).toBe(false);
    expect(cartItemInputSchema.safeParse({ ...ready, price: 1 }).success).toBe(false);
  });

  it("no longer accepts a designed line from the site before (the cart drops it)", () => {
    const old = { id: "l1", productId: "custom-car-poster", sizeId: "50x70", carSlug: "bmw-m3-g80", templateId: "racing", customization: { name: "GEORGE" }, quantity: 1 };
    expect(cartItemInputSchema.safeParse(old).success).toBe(false);
  });

  it("notices a colour changed after checkout started", async () => {
    expect(await hashCart([ready], "DE")).not.toBe(await hashCart([{ ...ready, colour: "black" }], "DE"));
  });
});
