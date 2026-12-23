import { z } from "zod";
import type { Order } from "@/domain/order";
import { ORDER_ID_PATTERN } from "./ids";

/* DEMO ORDER STORE (browser). The prototype has no database, so the order the
 * server just created is cached in this browser for the confirmation page.
 * It is display data only and is re-validated on every read. Replace with a real
 * OrderRepository lookup once orders are persisted server-side. */

const KEY = "sc.orders.v1";
const MAX_ORDERS = 10;

const money = z.object({ amount: z.number().int(), currency: z.literal("EUR") });
const str = (max: number) => z.string().max(max);

const itemShape = {
  id: str(80), productId: str(64), sku: str(32), productName: str(80), colour: z.enum(["black", "white"]), vehicleName: str(120),
  sizeId: z.enum(["20x30", "30x40", "40x60", "50x70"]), sizeLabel: str(24),
  quantity: z.number().int().min(1).max(10), unitPrice: money, lineTotal: money,
};

const orderSchema = z.object({
  id: z.string().regex(ORDER_ID_PATTERN),
  status: z.enum(["confirmed", "design", "print", "shipped", "delivered", "cancelled"]),
  customer: z.object({ id: str(64), name: str(120), email: str(254), phone: str(32).optional() }),
  shippingAddress: z.object({ line1: str(120), line2: str(120).optional(), city: str(80), postalCode: str(16), country: str(2) }),
  items: z.array(z.union([
    z.object({ ...itemShape, carSlug: str(80) }),
    z.object({ ...itemShape, brief: z.object({ brand: str(60), model: str(80), year: str(4), paint: str(60), notes: str(400).optional() }) }),
  ])).max(20),
  // Orders saved before offers existed have no discount: default it.
  subtotal: money, discount: money.default({ amount: 0, currency: "EUR" }), shipping: money, total: money,
  offer: z.object({ id: str(40), label: str(40), percent: z.number().int().min(1).max(90) }).optional(),
  gift: z.object({ note: str(260).optional() }).optional(),
  payment: z.object({ id: str(80), provider: str(32), status: z.enum(["pending", "paid", "failed", "refunded"]), amount: money, sessionId: str(700), demo: z.boolean() }),
  createdAt: str(40),
  estimatedDelivery: z.object({ from: str(20), to: str(20) }),
  mode: z.enum(["demo", "live"]),
}).passthrough();

function readAll(): Order[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = z.array(z.unknown()).safeParse(JSON.parse(raw));
    if (!parsed.success) return [];
    // One by one: an order saved by an older version of the shop must not hide the others.
    return parsed.data.flatMap((o) => {
      const order = orderSchema.safeParse(o);
      return order.success ? [order.data as unknown as Order] : [];
    });
  } catch {
    return [];
  }
}

export function saveLocalOrder(order: Order): void {
  try {
    const rest = readAll().filter((o) => o.id !== order.id);
    window.localStorage.setItem(KEY, JSON.stringify([order, ...rest].slice(0, MAX_ORDERS)));
  } catch {
    // Storage unavailable: the confirmation page falls back to the public lookup.
  }
}

export function getLocalOrder(id: string): Order | null {
  return readAll().find((o) => o.id === id) ?? null;
}
