"use client";

import { dateRangeText, sizeText } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";
import type { PublicOrderView } from "@/domain/order";
import { Badge } from "@/components/ui/Badge";
import { HungPosters } from "./HungPosters";
import { OrderTimeline } from "./OrderTimeline";

/** The public view of an order (no name, no address): the poster itself, where it is now, and what is next. */
export function TrackingResult({ order }: { order: PublicOrderView }) {
  const { lang, m } = useI18n();
  const t = m.track;
  const facts = [
    [t.estimated, dateRangeText(order.estimatedDelivery.from, order.estimatedDelivery.to, lang)],
    [t.shipTo, `${order.shipTo.city}${lang === "ar" ? "، " : ", "}${m.countries[order.shipTo.country] ?? order.shipTo.country}`],
    [t.tracking, order.shipment?.trackingNumber ? `\u2068${order.shipment.trackingNumber} (${order.shipment.carrier})\u2069` : t.onceShipped],
  ] as const;
  return (
    <article className="card overflow-hidden" aria-label={t.order(order.id)}>
      <div className="gallery-dark scope-dark flex flex-col items-center gap-7 px-6 py-9 sm:flex-row sm:gap-10 sm:px-10">
        <div className="slats" aria-hidden="true" />
        <div className="glow lamp-on inset-y-[-30%] left-[-8%] w-[60%]" aria-hidden="true" />
        <HungPosters items={order.items.map((i, n) => ({ id: String(n), name: i.vehicleName, colour: i.colour, slug: i.carSlug, car: i.car }))} />
        <div className="min-w-0 text-center sm:text-start">
          <p className="spec">{t.order(order.id)}</p>
          <h2 className="h-display mt-1 text-[clamp(1.875rem,5vw,3rem)] leading-[1.05]">{t.headline[order.status]}</h2>
          <ul className="mt-4 space-y-1 text-[0.9375rem]" aria-label={t.items}>
            {order.items.map((i, n) => (
              <li key={n}><bdi dir="ltr" className="font-semibold">{i.vehicleName}</bdi> <span className="text-muted">{m.common.colour[i.colour]} · {sizeText(i.sizeLabel, lang)} · <bdi dir="ltr">×{i.quantity}</bdi></span></li>
            ))}
          </ul>
          {(order.gift || order.mode === "demo") && (
            <p className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
              {order.gift && <Badge tone="neutral">{t.gift}</Badge>}
              {order.mode === "demo" && <Badge tone="demo">{t.demo}</Badge>}
            </p>
          )}
        </div>
      </div>
      <div className="p-6 sm:p-10">
        <OrderTimeline entries={order.timeline} />
        <dl className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {facts.map(([label, value]) => (
            <div key={label} className="rounded-[var(--lg-radius-sm)] bg-fill px-4 py-3.5">
              <dt className="spec !text-muted">{label}</dt>
              <dd className="mt-1 break-words font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        {order.mode === "demo" && <p className="mt-4 text-[0.8125rem] text-subtle">{t.demoNote}</p>}
      </div>
    </article>
  );
}
