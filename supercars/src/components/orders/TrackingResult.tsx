import { COLOUR_LABEL } from "@/domain/poster";
import type { PublicOrderView } from "@/domain/order";
import { Badge } from "@/components/ui/Badge";
import { formatDateRange } from "@/lib/format";
import { HungPosters } from "./HungPosters";
import { OrderTimeline } from "./OrderTimeline";

const HEADLINE: Record<PublicOrderView["status"], string> = {
  confirmed: "We have your order.",
  design: "We are preparing it.",
  print: "It is being printed.",
  shipped: "It is on its way.",
  delivered: "It has arrived.",
  cancelled: "This order was cancelled.",
};

/** The public view of an order (no name, no address): the poster itself, where it is now, and what is next. */
export function TrackingResult({ order }: { order: PublicOrderView }) {
  const facts = [
    ["Estimated delivery", formatDateRange(order.estimatedDelivery.from, order.estimatedDelivery.to)],
    ["Shipping to", `${order.shipTo.city}, ${order.shipTo.country}`],
    ["Tracking", order.shipment?.trackingNumber ? `${order.shipment.trackingNumber} (${order.shipment.carrier})` : "Available once shipped"],
  ] as const;
  return (
    <article className="card overflow-hidden" aria-label={`Order ${order.id}`}>
      <div className="gallery-dark scope-dark flex flex-col items-center gap-7 px-6 py-9 sm:flex-row sm:gap-10 sm:px-10">
        <div className="slats" aria-hidden="true" />
        <div className="glow lamp-on inset-y-[-30%] left-[-8%] w-[60%]" aria-hidden="true" />
        <HungPosters items={order.items.map((i, n) => ({ id: String(n), name: i.vehicleName, colour: i.colour, slug: i.carSlug, car: i.car }))} />
        <div className="min-w-0 text-center sm:text-left">
          <p className="spec">Order {order.id}</p>
          <h2 className="h-display mt-1 text-[clamp(1.875rem,5vw,3rem)] leading-[1.05]">{HEADLINE[order.status]}</h2>
          <ul className="mt-4 space-y-1 text-[0.9375rem]" aria-label="Items">
            {order.items.map((i, n) => (
              <li key={n}><span className="font-semibold">{i.vehicleName}</span> <span className="text-muted">{COLOUR_LABEL[i.colour]} · {i.sizeLabel} · ×{i.quantity}</span></li>
            ))}
          </ul>
          {(order.gift || order.mode === "demo") && (
            <p className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
              {order.gift && <Badge tone="neutral">Gift order</Badge>}
              {order.mode === "demo" && <Badge tone="demo">Demo order</Badge>}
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
        {order.mode === "demo" && <p className="mt-4 text-[0.8125rem] text-subtle">Demo data. Later this page shows the live status from the print and delivery partner.</p>}
      </div>
    </article>
  );
}
