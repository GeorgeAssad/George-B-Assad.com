"use client";

import { dayName, priceText } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";
import { formatCountdown, useOffers, useSecondClock } from "@/lib/use-offers";

/** Announcement bar above the header. Exists only while an offer runs; counts down to its end and disappears by itself. */
export function PromoBar() {
  const { discount, freeShipping } = useOffers();
  const now = useSecondClock(Boolean(discount));
  const { lang, m } = useI18n();
  const t = m.common.offers;
  if (!discount && !freeShipping) return null;

  const shippingText = freeShipping
    ? freeShipping.minSubtotal.amount === 0
      ? t.freeAll
      : t.freeOver(priceText(freeShipping.minSubtotal, lang))
    : null;

  return (
    <div role="region" aria-label={t.region} className="promo-bar relative z-[60] bg-red text-on-red">
      <div className="container-x flex min-h-10 flex-wrap items-center justify-center gap-x-3 gap-y-0.5 py-2 text-center text-[0.875rem] leading-snug">
        {discount && (
          <p>
            <strong className="font-semibold">{t.discount(lang === "ar" ? (discount.labelAr ?? t.sale) : discount.label, discount.percent)}</strong>
            {now !== null && (
              <span className="ms-2 inline-flex items-center gap-1 rounded-full bg-black/20 px-2 py-0.5 text-[0.8125rem] font-semibold tabular-nums">
                <span>{t.endsIn}</span> <bdi>{formatCountdown(discount.endsAt - now, t.days)}</bdi>
              </span>
            )}
          </p>
        )}
        {discount && shippingText && <span aria-hidden="true" className="max-sm:hidden">·</span>}
        {shippingText && freeShipping && (
          <p>
            <strong className="font-semibold">{shippingText}</strong>
            <span> {t.until(dayName(new Date(freeShipping.endsAt - 1), lang))}</span>
          </p>
        )}
      </div>
    </div>
  );
}
