import type { ReactNode } from "react";
import type { OrderStage, TimelineEntry } from "@/domain/order";
import { IconCheck, IconFrame, IconPackage, IconPalette, IconTruck } from "@/components/ui/icons";
import { formatDate } from "@/lib/format";

const STATE_TEXT = { done: "Completed", active: "In progress", pending: "Upcoming" } as const;
const ICON: Record<OrderStage, ReactNode> = {
  confirmed: <IconCheck size={20} />,
  design: <IconPalette size={20} />,
  print: <IconFrame size={20} />,
  shipped: <IconTruck size={20} />,
  delivered: <IconPackage size={20} />,
};
const NODE = {
  done: "bg-red text-on-red",
  active: "bg-surface text-tint-ink shadow-[inset_0_0_0_2px_var(--lg-tint-fill)] [animation:pulse-ring_1.6s_ease-out_infinite]",
  pending: "bg-surface text-subtle shadow-[inset_0_0_0_1.5px_var(--line-strong)]",
} as const;

/** The way of an order in five stops: down the page on a phone, across it from md. The line fills up to today. */
export function OrderTimeline({ entries }: { entries: readonly TimelineEntry[] }) {
  return (
    <ol className="grid grid-cols-1 gap-0 md:grid-cols-5" aria-label="Order progress">
      {entries.map((e, i) => (
        <li key={e.stage} className="relative flex gap-4 pb-7 last:pb-0 md:flex-col md:gap-3 md:pb-0">
          {i < entries.length - 1 && (
            <span aria-hidden="true" className="absolute left-[1.3125rem] top-11 h-[calc(100%-2.75rem)] w-[3px] bg-[var(--line-strong)] md:left-11 md:right-0 md:top-[1.3125rem] md:h-[3px] md:w-auto">
              {e.state === "done" && <span className="step-line absolute inset-0 bg-red" style={{ ["--d" as string]: `${200 + i * 260}ms` }} />}
            </span>
          )}
          <span className={`relative z-10 flex size-11 flex-none items-center justify-center rounded-full ${NODE[e.state]}`}>{ICON[e.stage]}</span>
          <div className="min-w-0 md:pr-3">
            <p className={`text-[0.9375rem] font-semibold leading-snug ${e.state === "pending" ? "text-muted" : "text-fg"}`}>
              {e.label} <span className="sr-only">— {STATE_TEXT[e.state]}</span>
            </p>
            <p className="mt-0.5 text-sm text-muted">{e.detail}</p>
            {e.at && e.state === "done" && <p className="spec mt-1.5">{formatDate(e.at)}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
