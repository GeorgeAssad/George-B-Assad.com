import { shippingRules } from "@/data/shipping";
import { addMoney, money, multiplyMoney, type Money } from "@/domain/money";
import type { CartItem, CartQuote, CartTotals, QuotedLine } from "@/domain/cart";
import { briefTitle } from "@/domain/poster";
import { activeOffers, discountAmount, type ActiveOffers } from "@/lib/promotions";
import { formatPrice } from "@/lib/format";
import { getRepositories } from "@/server/repositories";
import type { Repositories } from "@/server/repositories";

/* AUTHORITATIVE PRICING. The browser says WHICH product and size; this
 * module decides what it costs, from the catalog and the offer schedule
 * (src/config/promotions.ts). There is deliberately no input anywhere that
 * carries a client price, discount or shipping amount. `at` is the moment the
 * price is for: now for a quote, the checkout start for a confirmation. */

const subtract = (a: Money, b: Money): Money => money(Math.max(0, a.amount - b.amount), a.currency);

/** Shipping for a goods total (after discount): flat rate, unless a free-shipping offer is running and the total reaches it. */
export function computeShipping(goods: Money, offers: ActiveOffers = { discount: null, freeShipping: null }): Money {
  if (goods.amount === 0) return money(0);
  const free = offers.freeShipping;
  return free && goods.amount >= free.minSubtotal.amount ? money(0) : shippingRules.flatRate;
}

export function computeTotals(lines: readonly Pick<QuotedLine, "lineTotal">[], at: number = Date.now()): CartTotals {
  const offers = activeOffers(at);
  const subtotal = lines.reduce((sum, l) => addMoney(sum, l.lineTotal), money(0));
  const discount = discountAmount(subtotal, offers.discount);
  const goods = subtract(subtotal, discount);
  const shipping = computeShipping(goods, offers);
  const free = offers.freeShipping;
  return {
    subtotal,
    discount,
    shipping,
    total: addMoney(goods, shipping),
    offer: offers.discount
      ? { id: offers.discount.id, label: offers.discount.label, percent: offers.discount.percent, endsAt: new Date(offers.discount.endsAt).toISOString() }
      : null,
    freeShipping: free
      ? { id: free.id, label: free.label, minSubtotal: free.minSubtotal, remaining: subtract(free.minSubtotal, goods), endsAt: new Date(free.endsAt).toISOString() }
      : null,
    shippingNote: free
      ? `${free.minSubtotal.amount === 0 ? "Free shipping on every order" : `Free shipping on orders over ${formatPrice(free.minSubtotal)}`} · limited-time offer`
      : "",
  };
}

export async function quoteCart(items: readonly CartItem[], repos: Repositories = getRepositories(), at: number = Date.now()): Promise<CartQuote> {
  const lines: QuotedLine[] = [];
  const rejected: { itemId: string; reason: string }[] = [];
  const sizes = await repos.products.listSizes();

  for (const item of items) {
    const [product, variant, poster] = await Promise.all([
      repos.products.getProductById(item.productId),
      repos.products.getVariant(item.productId, item.sizeId),
      item.carSlug ? repos.posters.getBySlug(item.carSlug) : null,
    ]);
    if (!product || !variant || product.kind !== (item.brief ? "own-car-poster" : "ready-poster")) {
      rejected.push({ itemId: item.id, reason: "This product is no longer available." });
      continue;
    }
    const vehicleName = item.brief ? briefTitle(item.brief) : poster?.title;
    if (!vehicleName) {
      rejected.push({ itemId: item.id, reason: "This car is not available." });
      continue;
    }
    lines.push({
      item,
      productName: product.name,
      sku: variant.sku,
      vehicleName,
      sizeLabel: sizes.find((s) => s.id === item.sizeId)?.label ?? item.sizeId,
      unitPrice: variant.price,
      lineTotal: multiplyMoney(variant.price, item.quantity),
    });
  }

  return { lines, totals: computeTotals(lines, at), rejected };
}
