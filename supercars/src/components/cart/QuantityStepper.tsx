"use client";

import { IconMinus, IconPlus } from "@/components/ui/icons";
import { LIMITS } from "@/lib/validation";
import { useI18n } from "@/i18n/use-i18n";

interface QuantityStepperProps {
  readonly value: number;
  readonly onChange: (next: number) => void;
  /** Used in accessible names, e.g. "BMW M3 G80 poster". */
  readonly label: string;
}

export function QuantityStepper({ value, onChange, label }: QuantityStepperProps) {
  const { m } = useI18n();
  const btn = "flex size-9 items-center justify-center rounded-full text-fg transition-colors hover:bg-fill disabled:cursor-not-allowed disabled:opacity-35";
  return (
    <div className="inline-flex items-center rounded-full bg-fill" role="group" aria-label={m.cart.quantity(label)}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={m.cart.decrease(label)}>
        <IconMinus size={16} />
      </button>
      <span className="min-w-6 text-center text-sm font-semibold tabular-nums" aria-live="polite" aria-atomic="true">{value}</span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= LIMITS.quantity} aria-label={m.cart.increase(label)}>
        <IconPlus size={16} />
      </button>
    </div>
  );
}
