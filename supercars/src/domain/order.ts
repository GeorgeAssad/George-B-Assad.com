import type { Address, Customer } from "./customer";
import type { SizeId } from "./catalog";
import type { Money } from "./money";
import type { Shipment } from "./fulfillment";
import type { CarBrief, PosterColour } from "./poster";

/* ORDER DOMAIN — server-authored. Every field here is set by the server;
 * a client may never specify owner, payment status or fulfilment status. */

export type OrderStage = "confirmed" | "design" | "print" | "shipped" | "delivered";
export const ORDER_STAGES: readonly OrderStage[] = [
  "confirmed",
  "design",
  "print",
  "shipped",
  "delivered",
];

export type OrderStatus = OrderStage | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface Payment {
  readonly id: string;
  readonly provider: string;
  readonly status: PaymentStatus;
  readonly amount: Money;
  readonly sessionId: string;
  /** True for every prototype payment. No money moves. */
  readonly demo: boolean;
}

interface OrderItemBase {
  readonly id: string;
  readonly productId: string;
  readonly sku: string;
  readonly productName: string;
  readonly colour: PosterColour;
  readonly vehicleName: string;
  readonly sizeId: SizeId;
  readonly sizeLabel: string;
  readonly quantity: number;
  /** Server snapshot at order time. */
  readonly unitPrice: Money;
  readonly lineTotal: Money;
}

/** A ready-made poster, or one made from the customer's description of their car. */
export type OrderItem = OrderItemBase &
  ({ readonly carSlug: string; readonly brief?: never } | { readonly brief: CarBrief; readonly carSlug?: never });

export interface Order {
  /** Human-friendly public order number, e.g. "SC-7K3M9Q". */
  readonly id: string;
  readonly status: OrderStatus;
  readonly customer: Customer;
  readonly shippingAddress: Address;
  readonly items: readonly OrderItem[];
  readonly subtotal: Money;
  /** Offer discount applied at checkout (zero when none). */
  readonly discount: Money;
  /** The offer that was applied, if any (snapshot). */
  readonly offer?: { readonly id: string; readonly label: string; readonly percent: number };
  readonly shipping: Money;
  readonly total: Money;
  /** Set when the customer marked the order as a gift. The note is private (never in the public view). */
  readonly gift?: { readonly note?: string };
  readonly payment: Payment;
  readonly shipment?: Shipment;
  readonly createdAt: string;
  readonly estimatedDelivery: { readonly from: string; readonly to: string };
  /** Always "demo" until a real payment provider is connected. */
  readonly mode: "demo" | "live";
}

/** Privacy-preserving view returned by public order lookup (no contact details). */
export interface PublicOrderView {
  readonly id: string;
  readonly status: OrderStatus;
  readonly createdAt: string;
  readonly estimatedDelivery: { readonly from: string; readonly to: string };
  readonly items: readonly {
    readonly productName: string;
    readonly vehicleName: string;
    readonly colour: PosterColour;
    /** Ready-made posters: which one, for its picture. */
    readonly carSlug?: string;
    /** Own-car posters: the words printed on it (never the notes or the paint). */
    readonly car?: Pick<CarBrief, "brand" | "model" | "year">;
    readonly sizeLabel: string;
    readonly quantity: number;
  }[];
  readonly shipTo: { readonly city: string; readonly country: string };
  readonly timeline: readonly TimelineEntry[];
  readonly shipment?: Pick<Shipment, "carrier" | "trackingNumber" | "status">;
  /** True for gift orders (the note itself is not shown publicly). */
  readonly gift: boolean;
  readonly mode: "demo" | "live";
}

export type TimelineState = "done" | "active" | "pending";

export interface TimelineEntry {
  readonly stage: OrderStage;
  readonly label: string;
  readonly detail: string;
  readonly state: TimelineState;
  /** ISO timestamp when done, or an estimate label when pending. */
  readonly at?: string;
}
