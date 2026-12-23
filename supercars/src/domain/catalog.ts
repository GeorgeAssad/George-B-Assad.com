import type { Money } from "./money";

/* CATALOG DOMAIN — what we sell. Pure types, no data and no behaviour. */

export type SizeId = "20x30" | "30x40" | "40x60" | "50x70";
export const SIZE_IDS: readonly SizeId[] = ["20x30", "30x40", "40x60", "50x70"];

export interface PosterSize {
  readonly id: SizeId;
  readonly label: string;
  readonly widthCm: number;
  readonly heightCm: number;
}

/** A finished poster from the catalog, or one we make for the car a customer described. */
export type ProductKind = "ready-poster" | "own-car-poster";

export interface Product {
  readonly id: string;
  readonly slug: string;
  readonly kind: ProductKind;
  readonly name: string;
  readonly tagline: string;
  readonly description: string;
  readonly variants: readonly ProductVariant[];
}

export interface ProductVariant {
  readonly id: string;
  readonly sku: string;
  readonly productId: string;
  readonly sizeId: SizeId;
  readonly price: Money;
}
