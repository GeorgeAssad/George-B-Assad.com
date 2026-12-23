import { ApiError } from "@/server/security/api-handler";
import { sha256Hex } from "@/server/security/sign";
import { getRepositories, type Repositories } from "@/server/repositories";
import { getServices, type Services } from "@/server/services";
import { ProviderError } from "@/server/services/errors";
import type { CartItem, CartTotals } from "@/domain/cart";
import type { Order, OrderItem } from "@/domain/order";
import type { CheckoutRequest } from "@/lib/validation";
import { generateOrderId } from "@/lib/ids";
import { estimateDelivery } from "@/lib/delivery";
import { printSpecFor } from "@/lib/print-spec";
import { shippingRules } from "@/data/shipping";
import { quoteCart } from "./pricing";

/* CHECKOUT ORCHESTRATION.
 * startCheckout:   validate → price from catalog → payment session
 * confirmCheckout: verify payment → re-price → bind check → create order → fulfilment
 * The client never supplies owner, payment status, fulfilment status or price. */

export interface CheckoutDeps {
  readonly repos: Repositories;
  readonly services: Services;
  readonly now: () => Date;
  readonly newOrderId: () => string;
}

const defaultDeps = (): CheckoutDeps => ({ repos: getRepositories(), services: getServices(), now: () => new Date(), newOrderId: generateOrderId });

/** Hash of exactly what was priced, so a session cannot be reused for a different cart. */
export async function hashCart(items: readonly CartItem[], country: string, gift?: CheckoutRequest["gift"]): Promise<string> {
  const canonical = items.map((i) => ({
    p: i.productId, s: i.sizeId, b: i.colour, q: i.quantity,
    // The car: which ready-made poster, or every word the customer wrote about their own.
    ...(i.brief ? { car: [i.brief.brand, i.brief.model, i.brief.year, i.brief.paint, i.brief.notes ?? ""] } : { c: i.carSlug }),
  }));
  // The gift choice is part of what was confirmed, so it is bound too (only when present, so older sessions still verify).
  return sha256Hex(JSON.stringify(gift ? { canonical, country, gift: { note: gift.note ?? "" } } : { canonical, country }));
}

/** The server decides where we ship. The client-side <select> is a convenience, not a control. */
async function assertShippable(country: string, repos: Repositories): Promise<void> {
  const destinations = await repos.products.listShippingDestinations();
  if (!destinations.some((d) => d.code === country)) {
    throw new ApiError(422, "shipping_unavailable", "We can't ship to that country yet.");
  }
}

async function priceOrThrow(items: readonly CartItem[], repos: Repositories, at: number) {
  const quote = await quoteCart(items, repos, at);
  if (quote.rejected.length > 0 || quote.lines.length === 0) {
    throw new ApiError(422, "items_unavailable", "Some items in your cart are no longer available.");
  }
  return quote;
}

export interface StartCheckoutResult {
  readonly sessionId: string;
  readonly orderId: string;
  readonly expiresAt: string;
  readonly totals: CartTotals;
  readonly demo: boolean;
}

export async function startCheckout(req: CheckoutRequest, deps: CheckoutDeps = defaultDeps()): Promise<StartCheckoutResult> {
  await assertShippable(req.shipping.country, deps.repos);
  const pricedAt = deps.now();
  const quote = await priceOrThrow(req.items, deps.repos, pricedAt.getTime());
  const orderId = deps.newOrderId();
  const session = await deps.services.payment.createCheckoutSession({
    orderId,
    amount: quote.totals.total,
    cartHash: await hashCart(req.items, req.shipping.country, req.gift),
    description: `SuperCars order ${orderId}`,
    pricedAt: pricedAt.toISOString(),
  });
  return { sessionId: session.sessionId, orderId, expiresAt: session.expiresAt, totals: quote.totals, demo: session.demo };
}

export async function confirmCheckout(input: { sessionId: string; checkout: CheckoutRequest }, deps: CheckoutDeps = defaultDeps()): Promise<Order> {
  let verification;
  try {
    verification = await deps.services.payment.verifyPayment(input.sessionId);
  } catch (err) {
    if (err instanceof ProviderError && err.code === "session_expired") throw new ApiError(410, "session_expired", "Your checkout session expired. Please try again.");
    if (err instanceof ProviderError && err.code === "invalid_session") throw new ApiError(400, "invalid_session", "Your checkout session is not valid.");
    throw err;
  }
  if (verification.status !== "paid") throw new ApiError(402, "payment_not_completed", "Payment was not completed.");

  const { checkout } = input;
  await assertShippable(checkout.shipping.country, deps.repos);
  // Price as of the moment checkout started: an offer that ends while the customer pays is still honoured
  // (the signed session expires after 30 minutes, which bounds how long).
  const quote = await priceOrThrow(checkout.items, deps.repos, Date.parse(verification.pricedAt));
  const expectedHash = await hashCart(checkout.items, checkout.shipping.country, checkout.gift);
  if (expectedHash !== verification.cartHash || quote.totals.total.amount !== verification.amount.amount) {
    throw new ApiError(409, "cart_changed", "Your cart changed since checkout started. Please review it and try again.");
  }

  const orderId = verification.orderId;
  const now = deps.now();
  const customer = await deps.repos.customers.upsertByEmail(checkout.customer);

  const items: OrderItem[] = quote.lines.map((line, idx) => ({
    id: `oi_${orderId}_${idx + 1}`,
    productId: line.item.productId,
    sku: line.sku,
    productName: line.productName,
    vehicleName: line.vehicleName,
    colour: line.item.colour,
    ...(line.item.brief ? { brief: line.item.brief } : { carSlug: line.item.carSlug }),
    sizeId: line.item.sizeId,
    sizeLabel: line.sizeLabel,
    quantity: line.item.quantity,
    unitPrice: line.unitPrice,
    lineTotal: line.lineTotal,
  }));

  const fulfillment = await deps.services.fulfillment.createOrder({
    orderId,
    recipient: { name: checkout.customer.name, address: checkout.shipping },
    items: items.map((i) => {
      const spec = printSpecFor(i.sizeId);
      return { sku: i.sku, quantity: i.quantity, widthMm: spec.widthMm, heightMm: spec.heightMm };
    }),
    ...(checkout.gift ? { packingSlip: { gift: true as const, ...(checkout.gift.note ? { note: checkout.gift.note } : {}) } } : {}),
  });

  const order: Order = {
    id: orderId,
    status: fulfillment.stage,
    customer,
    shippingAddress: checkout.shipping,
    items,
    subtotal: quote.totals.subtotal,
    discount: quote.totals.discount,
    ...(quote.totals.offer ? { offer: { id: quote.totals.offer.id, label: quote.totals.offer.label, percent: quote.totals.offer.percent } } : {}),
    shipping: quote.totals.shipping,
    total: quote.totals.total,
    ...(checkout.gift ? { gift: checkout.gift.note ? { note: checkout.gift.note } : {} } : {}),
    payment: {
      id: verification.paymentId,
      provider: deps.services.payment.id,
      status: verification.status,
      amount: verification.amount,
      sessionId: input.sessionId,
      demo: deps.services.payment.id === "mock",
    },
    createdAt: now.toISOString(),
    estimatedDelivery: estimateDelivery(now, shippingRules.minBusinessDays, shippingRules.maxBusinessDays),
    mode: deps.services.payment.id === "mock" ? "demo" : "live",
  };

  return deps.repos.orders.create(order);
}
