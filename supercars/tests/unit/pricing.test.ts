import { describe, expect, it } from "vitest";
import { quoteCart, computeShipping } from "@/server/checkout/pricing";
import { money } from "@/domain/money";
import type { OwnCarCartItem, ReadyCartItem } from "@/domain/cart";

const item = (over: Partial<ReadyCartItem> = {}): ReadyCartItem => ({ id: "l1", productId: "ready-car-poster", sizeId: "50x70", carSlug: "bmw-m3-g80", colour: "black", quantity: 1, ...over });
const own: OwnCarCartItem = { id: "o1", productId: "own-car-poster", sizeId: "40x60", colour: "white", quantity: 1, brief: { brand: "BMW", model: "BMW M5 Touring", year: "2025", paint: "Red" } };

describe("quoteCart (authoritative pricing)", () => {
  it("prices from the catalog, not from the client", async () => {
    const q = await quoteCart([item()]);
    expect(q.lines[0]?.unitPrice).toEqual(money(7900));
    expect(q.totals.subtotal).toEqual(money(7900));
    expect(q.totals.shipping).toEqual(money(790));
    expect(q.totals.total).toEqual(money(7900 + 790));
    expect(q.totals.discount).toEqual(money(0));
    expect(q.totals.offer).toBeNull();
  });

  it("charges the flat rate on every order while no offer runs (free shipping is an offer, not a rule)", async () => {
    const small = await quoteCart([item({ sizeId: "30x40" })]);
    expect(small.totals.shipping).toEqual(money(790));
    expect(small.totals.total).toEqual(money(3900 + 790));
    const big = await quoteCart([item({ quantity: 2 })]);
    expect(big.totals.subtotal).toEqual(money(15800));
    expect(big.totals.shipping).toEqual(money(790));
    expect(big.totals.freeShipping).toBeNull();
    expect(big.totals.shippingNote).toBe("");
  });

  it("prices a customer's own car like a poster from the list, and names it without repeating the brand", async () => {
    const q = await quoteCart([own, item({ sizeId: "40x60" })]);
    expect(q.lines.map((l) => l.unitPrice)).toEqual([money(5900), money(5900)]);
    expect(q.lines[0]?.vehicleName).toBe("BMW M5 Touring");
    expect(q.lines[0]?.sku).not.toBe(q.lines[1]?.sku);
  });

  it("reports unknown products and cars instead of pricing them", async () => {
    const q = await quoteCart([item({ id: "a", productId: "custom-car-poster" }), item({ id: "b", carSlug: "not-a-car" }), item({ id: "c" })]);
    expect(q.rejected.map((r) => r.itemId)).toEqual(["a", "b"]);
    expect(q.lines).toHaveLength(1);
  });

  it("has zero shipping for an empty cart", () => {
    expect(computeShipping(money(0))).toEqual(money(0));
  });
});
