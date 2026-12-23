import type { Money } from "./money";
import type { CarBrief, PosterColour } from "./poster";
import type { SizeId } from "./catalog";

/* CART DOMAIN — the browser's view. It holds REFERENCES ONLY (ids, the chosen colour and size, and the
 * customer's own words about their car). Prices are never stored or trusted client-side; the server
 * resolves them from the catalog. */

interface CartItemBase {
  /** Client-generated line id (opaque, only used for edit/remove). */
  readonly id: string;
  readonly productId: string;
  readonly sizeId: SizeId;
  /** Background of the poster. */
  readonly colour: PosterColour;
  readonly quantity: number;
}

/** A ready-made poster: the car and the background colour say everything. */
export interface ReadyCartItem extends CartItemBase {
  readonly carSlug: string;
  readonly brief?: never;
}

/** A poster of a car that is not in the catalog, made from the customer's description. */
export interface OwnCarCartItem extends CartItemBase {
  readonly brief: CarBrief;
  readonly carSlug?: never;
}

export type CartItem = ReadyCartItem | OwnCarCartItem;

export interface Cart {
  readonly items: readonly CartItem[];
  readonly updatedAt: number;
}

/** Server-priced display data for one cart line. */
export interface QuotedLine {
  readonly item: CartItem;
  readonly productName: string;
  readonly sku: string;
  readonly vehicleName: string;
  readonly sizeLabel: string;
  readonly unitPrice: Money;
  readonly lineTotal: Money;
}

/** The discount offer applied to a quote (see lib/promotions). */
export interface AppliedOffer {
  readonly id: string;
  readonly label: string;
  readonly percent: number;
  /** ISO time the offer ends (for the countdown). */
  readonly endsAt: string;
}

/** A free-shipping offer that is running, and how far the cart is from it. */
export interface FreeShippingStatus {
  readonly id: string;
  readonly label: string;
  readonly minSubtotal: Money;
  /** What is still missing to qualify (zero when it qualifies). */
  readonly remaining: Money;
  readonly endsAt: string;
}

export interface CartTotals {
  /** Sum of the lines, before any discount. */
  readonly subtotal: Money;
  /** Discount from a running offer (zero when none). */
  readonly discount: Money;
  readonly shipping: Money;
  readonly total: Money;
  readonly offer: AppliedOffer | null;
  readonly freeShipping: FreeShippingStatus | null;
  /** One line about shipping, e.g. "Free shipping on orders over €80 until 29 Nov". Empty when there is nothing to say. */
  readonly shippingNote: string;
}

/** Response of the server pricing endpoint. */
export interface CartQuote {
  readonly lines: readonly QuotedLine[];
  readonly totals: CartTotals;
  /** Items that could not be priced (unknown product/car); reported, not silently dropped. */
  readonly rejected: readonly { readonly itemId: string; readonly reason: string }[];
}
