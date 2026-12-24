"use client";

import { dayName } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";
import { addBusinessDays } from "@/lib/delivery";
import { useHydrated } from "@/lib/use-hydrated";

interface DeliveryEstimateProps {
  /** Business days, from the shipping rules (repositories). */
  readonly minDays: number;
  readonly maxDays: number;
  readonly className?: string;
  readonly compact?: boolean;
}

/** "Order today, arrives around Tue 25 Nov – Fri 28 Nov" from the visitor's own date (business days, placeholder estimate). */
export function DeliveryEstimate({ minDays, maxDays, className = "", compact = false }: DeliveryEstimateProps) {
  const hydrated = useHydrated();
  const { lang, m } = useI18n();
  const t = m.common.delivery;
  if (!hydrated) {
    return <span className={className}>{t.estimate(minDays, maxDays)}</span>;
  }
  const today = new Date();
  const from = dayName(addBusinessDays(today, minDays), lang);
  const to = dayName(addBusinessDays(today, maxDays), lang);
  return <span className={className}>{compact ? t.arrives(from, to) : t.orderToday(from, to)}</span>;
}
