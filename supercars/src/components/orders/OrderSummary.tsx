"use client";

import type { CartTotals } from "@/domain/cart";
import { Price } from "@/components/ui/Price";
import { moneyText, priceText } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";

interface OrderSummaryProps {
  readonly totals: CartTotals;
  readonly className?: string;
}

/** Subtotal, offer discount, shipping and total, exactly as the server priced them. */
export function OrderSummary({ totals, className = "" }: OrderSummaryProps) {
  const freeShipping = totals.shipping.amount === 0;
  const hasDiscount = totals.discount.amount > 0;
  const { lang, m } = useI18n();
  const t = m.summary;
  const offers = m.common.offers;
  const offerLabel = totals.offer ? `${lang === "ar" ? offers.sale : totals.offer.label} · ${offers.percentOff(totals.offer.percent)}` : t.discount;
  // The server writes this note in English; the same note is built here in the visitor's language.
  const free = totals.freeShipping;
  const note = !totals.shippingNote ? "" : lang === "en" || !free ? totals.shippingNote : `${free.minSubtotal.amount === 0 ? offers.freeAll : offers.freeOver(priceText(free.minSubtotal, lang))} · ${offers.limited}`;
  return (
    <dl className={`space-y-2.5 text-[0.9375rem] ${className}`}>
      <div className="flex justify-between gap-4"><dt className="text-muted">{t.subtotal}</dt><dd className="tabular-nums">{moneyText(totals.subtotal, lang)}</dd></div>
      {hasDiscount && (
        <div className="flex justify-between gap-4">
          <dt className="text-red-text">{offerLabel}</dt>
          <dd className="font-semibold tabular-nums text-red-text"><bdi dir="ltr">−{moneyText(totals.discount, lang)}</bdi></dd>
        </div>
      )}
      <div className="flex justify-between gap-4">
        <dt className="text-muted">{t.shipping}</dt>
        <dd className="tabular-nums">{freeShipping ? <span className="font-semibold text-positive">{m.common.price.free}</span> : moneyText(totals.shipping, lang)}</dd>
      </div>
      {note && <p className="text-[0.8125rem] text-subtle">{note}</p>}
      <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
        <dt className="font-semibold">{t.total}</dt>
        <dd className="text-xl tracking-[-0.02em]"><Price value={totals.total} precise /></dd>
      </div>
    </dl>
  );
}
