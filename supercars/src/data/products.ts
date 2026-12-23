import { money } from "@/domain/money";
import type { PosterSize, Product, ProductVariant, SizeId } from "@/domain/catalog";
import { OWN_CAR_PRODUCT_ID, READY_PRODUCT_ID } from "@/config/catalog";

/* DEMO PRODUCT DATA. The ONLY place a price is defined: the server resolves prices from here (or the future
 * database); the browser never supplies one. PLACEHOLDER PRICES (EUR) until the owner gives the real ones. */

export const posterSizes: readonly PosterSize[] = [
  { id: "20x30", label: "20 × 30 cm", widthCm: 20, heightCm: 30 },
  { id: "30x40", label: "30 × 40 cm", widthCm: 30, heightCm: 40 },
  { id: "40x60", label: "40 × 60 cm", widthCm: 40, heightCm: 60 },
  { id: "50x70", label: "50 × 70 cm", widthCm: 50, heightCm: 70 },
];

/** Cents. The same for a ready-made poster and for a customer's own car. */
const PRICES: Record<SizeId, number> = { "20x30": 2900, "30x40": 3900, "40x60": 5900, "50x70": 7900 };

const variants = (productId: string, code: string): ProductVariant[] =>
  posterSizes.map((s) => ({ id: `${productId}-${s.id}`, sku: `SC-${code}-${s.id.replace("x", "")}`, productId, sizeId: s.id, price: money(PRICES[s.id]) }));

export const readyProduct: Product = {
  id: READY_PRODUCT_ID,
  slug: READY_PRODUCT_ID,
  kind: "ready-poster",
  name: "Car poster",
  tagline: "Finished and ready to choose: pick your car, a colour and a size.",
  description: "A car poster on 7 mm MDF board, with a black or a white background.",
  variants: variants(READY_PRODUCT_ID, "MDF"),
};

export const ownCarProduct: Product = {
  id: OWN_CAR_PRODUCT_ID,
  slug: OWN_CAR_PRODUCT_ID,
  kind: "own-car-poster",
  name: "Your own car poster",
  tagline: "Not in the list? Tell us the car and we make its poster.",
  description: "The same poster on 7 mm MDF board, made for the car you describe.",
  variants: variants(OWN_CAR_PRODUCT_ID, "OWN"),
};
