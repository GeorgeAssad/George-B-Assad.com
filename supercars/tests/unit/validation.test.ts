import { describe, expect, it } from "vitest";
import { checkoutRequestSchema, carBriefSchema, cartItemInputSchema, normalizeText, orderIdSchema, quoteRequestSchema } from "@/lib/validation";

const validCheckout = () => ({
  items: [{ id: "l1", productId: "ready-car-poster", sizeId: "50x70", carSlug: "bmw-m3-g80", colour: "black", quantity: 1 }],
  customer: { name: "George Assad", email: "George@Example.com", phone: "+49 30 1234567" },
  shipping: { line1: "1 Demo Street", city: "Berlin", postalCode: "10115", country: "DE" },
});

describe("normalizeText", () => {
  it("strips control, zero-width and bidi-override characters and collapses whitespace", () => {
    expect(normalizeText("  Ge​orge‮   A\u0000ssad \n ")).toBe("Ge orge A ssad");
  });
});

describe("carBriefSchema (a car in the customer's words)", () => {
  const car = { brand: "BMW", model: "M5 Competition Touring", year: "2025", paint: "Isle of Man Green" };
  it("cleans the words and drops empty notes", () => {
    expect(carBriefSchema.parse({ ...car, model: "  M5   Touring ", notes: "" })).toEqual({ ...car, model: "M5 Touring", notes: undefined });
    expect(carBriefSchema.parse({ ...car, notes: 'Black wheels, "M" badge (rear)' }).notes).toContain("Black wheels");
  });
  it("needs brand, model, year and colour", () => {
    for (const key of ["brand", "model", "year", "paint"]) expect(carBriefSchema.safeParse({ ...car, [key]: "" }).success, key).toBe(false);
  });
  it("rejects markup, over-long words and impossible years", () => {
    expect(carBriefSchema.safeParse({ ...car, model: "<script>" }).success).toBe(false);
    expect(carBriefSchema.safeParse({ ...car, notes: "{ignore}" }).success).toBe(false);
    expect(carBriefSchema.safeParse({ ...car, model: "A".repeat(41) }).success).toBe(false);
    for (const year of ["24", "3024", "abcd"]) expect(carBriefSchema.safeParse({ ...car, year }).success, year).toBe(false);
  });
  it("accepts international letters and rejects unknown keys", () => {
    expect(carBriefSchema.safeParse({ ...car, brand: "Škoda", paint: "Bleu Alpine métallisé" }).success).toBe(true);
    expect(carBriefSchema.safeParse({ ...car, price: 1 }).success).toBe(false);
  });
  it("belongs to the own-car product only, never together with a car from the list", () => {
    const line = { id: "o1", productId: "own-car-poster", sizeId: "20x30", colour: "white", quantity: 1 };
    expect(cartItemInputSchema.safeParse({ ...line, brief: car }).success).toBe(true);
    expect(cartItemInputSchema.safeParse(line).success).toBe(false);
    expect(cartItemInputSchema.safeParse({ ...line, brief: car, carSlug: "bmw-m3-g80" }).success).toBe(false);
    expect(cartItemInputSchema.safeParse({ ...line, productId: "ready-car-poster", brief: car }).success).toBe(false);
  });
});

describe("checkoutRequestSchema (strict)", () => {
  it("accepts a valid request and normalises the email", () => {
    const r = checkoutRequestSchema.parse(validCheckout());
    expect(r.customer.email).toBe("george@example.com");
  });
  it("REJECTS any client-supplied price / status / owner field at every level", () => {
    for (const [path, extra] of [
      ["root", { price: 1 }],
      ["root", { total: 1 }],
      ["root", { paymentStatus: "paid" }],
      ["root", { userId: "admin" }],
    ] as const) {
      const body = { ...validCheckout(), ...extra };
      expect(checkoutRequestSchema.safeParse(body).success, `${path}:${Object.keys(extra)[0]}`).toBe(false);
    }
    const withItemPrice = validCheckout();
    (withItemPrice.items[0] as Record<string, unknown>).price = 1;
    expect(checkoutRequestSchema.safeParse(withItemPrice).success).toBe(false);
    const withStatus = validCheckout();
    (withStatus.customer as Record<string, unknown>).isAdmin = true;
    expect(checkoutRequestSchema.safeParse(withStatus).success).toBe(false);
  });
  it("enforces quantity bounds and cart size", () => {
    const zero = validCheckout(); zero.items[0]!.quantity = 0;
    const many = validCheckout(); many.items[0]!.quantity = 11;
    const frac = validCheckout(); frac.items[0]!.quantity = 1.5;
    expect([zero, many, frac].map((b) => checkoutRequestSchema.safeParse(b).success)).toEqual([false, false, false]);
    const big = validCheckout();
    big.items = Array.from({ length: 21 }, (_, i) => ({ ...big.items[0]!, id: `l${i}` }));
    expect(checkoutRequestSchema.safeParse(big).success).toBe(false);
  });
  it("validates email, country and postal code", () => {
    const bad = validCheckout(); bad.customer.email = "nope";
    const country = validCheckout(); country.shipping.country = "zz1";
    const postal = validCheckout(); postal.shipping.postalCode = "<>";
    expect([bad, country, postal].map((b) => checkoutRequestSchema.safeParse(b).success)).toEqual([false, false, false]);
  });
});

describe("orderIdSchema / quoteRequestSchema", () => {
  it("normalises and validates order numbers", () => {
    expect(orderIdSchema.parse(" sc-100234 ")).toBe("SC-100234");
    expect(orderIdSchema.safeParse("DROP TABLE").success).toBe(false);
  });
  it("quote requests are strict too", () => {
    expect(quoteRequestSchema.safeParse({ items: [], price: 1 }).success).toBe(false);
  });
});
