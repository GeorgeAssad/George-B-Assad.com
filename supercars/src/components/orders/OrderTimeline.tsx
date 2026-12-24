"use client";

import type { ReactNode } from "react";
import type { OrderStage, TimelineEntry } from "@/domain/order";
import { IconCheck, IconFrame, IconPackage, IconPalette, IconTruck } from "@/components/ui/icons";
import { dateText } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";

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
  const { lang, m } = useI18n();
  const t = m.timeline;
  return (
    <ol className="grid grid-cols-1 gap-0 md:grid-cols-5" aria-label={t.label}>
      {entries.map((e, i) => (
        <li key={e.stage} className="relative flex gap-4 pb-7 last:pb-0 md:flex-col md:gap-3 md:pb-0">
          {i < entries.length - 1 && (
            <span aria-hidden="true" className="absolute start-[1.3125rem] top-11 h-[calc(100%-2.75rem)] w-[3px] bg-[var(--line-strong)] md:start-11 md:end-0 md:top-[1.3125rem] md:h-[3px] md:w-auto">
              {e.state === "done" && <span className="step-line absolute inset-0 bg-red" style={{ ["--d" as string]: `${200 + i * 260}ms` }} />}
            </span>
          )}
          <span className={`relative z-10 flex size-11 flex-none items-center justify-center rounded-full ${NODE[e.state]}`}>{ICON[e.stage]}</span>
          <div className="min-w-0 md:pe-3">
            <p className={`text-[0.9375rem] font-semibold leading-snug ${e.state === "pending" ? "text-muted" : "text-fg"}`}>
              {t.stages[e.stage].label} <span className="sr-only">— {t.state[e.state]}</span>
            </p>
            <p className="mt-0.5 text-sm text-muted">{t.stages[e.stage][e.state]}</p>
            {e.at && e.state === "done" && <p className="spec mt-1.5">{dateText(e.at, lang)}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
