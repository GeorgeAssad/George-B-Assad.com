"use client";

import type { Money } from "@/domain/money";
import { moneyText, priceText } from "@/i18n/format";
import { useLang } from "@/i18n/use-i18n";

interface PriceProps {
  readonly value: Money;
  /** "from" shows a small prefix, e.g. "from €39". */
  readonly prefix?: string;
  readonly precise?: boolean;
  readonly className?: string;
}

/** Prices are plain, semibold text (the accent colour is kept for actions). Numerals are tabular for alignment. */
export function Price({ value, prefix, precise = false, className = "" }: PriceProps) {
  const lang = useLang();
  return (
    <span className={`tabular-nums ${className}`}>
      {prefix && <span className="me-1.5 text-[0.8125rem] font-medium text-subtle">{prefix}</span>}
      <span className="font-semibold">{precise ? moneyText(value, lang) : priceText(value, lang)}</span>
    </span>
  );
}
