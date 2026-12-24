"use client";

import type { PosterSize, ProductVariant, SizeId } from "@/domain/catalog";
import { OfferPrice } from "@/components/offers/OfferPrice";
import { sizeText } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";

/** The four sizes with their prices; the little outline beside each one is to scale. */
export function SizePicker({ sizes, variants, value, onChange }: {
  readonly sizes: readonly PosterSize[];
  readonly variants: readonly ProductVariant[];
  readonly value: SizeId;
  readonly onChange: (id: SizeId) => void;
}) {
  const { lang, m } = useI18n();
  return (
    <fieldset className="border-0 p-0">
      <legend className="spec mb-2 p-0">{m.product.size}</legend>
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        {sizes.map((s) => {
          const variant = variants.find((v) => v.sizeId === s.id);
          if (!variant) return null;
          const on = s.id === value;
          return (
            <label key={s.id} className={`relative flex min-h-[4.5rem] cursor-pointer items-center gap-3 rounded-[var(--lg-radius-sm)] bg-surface px-3 py-2.5 transition-shadow has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--lg-tint)] sm:px-4 ${on ? "shadow-[inset_0_0_0_2px_var(--lg-tint)]" : "shadow-[inset_0_0_0_1px_var(--line-strong)]"}`}>
              <input type="radio" name="size" value={s.id} checked={on} onChange={() => onChange(s.id)} className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0" />
              <span aria-hidden="true" className="flex h-12 w-[2.15rem] flex-none items-end justify-center max-[359px]:hidden">
                <span className={`block rounded-[2px] ${on ? "bg-[var(--lg-tint-fill)]" : "bg-[var(--line-strong)]"}`} style={{ width: `${s.widthCm * 0.043}rem`, height: `${s.heightCm * 0.043}rem` }} />
              </span>
              <span className="min-w-0">
                <span className="block whitespace-nowrap text-[0.9375rem] font-semibold tabular-nums">{sizeText(s.label, lang)}</span>
                <OfferPrice value={variant.price} className="mt-0.5 block text-[0.9375rem]" />
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
