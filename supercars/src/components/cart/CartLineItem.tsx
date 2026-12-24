"use client";

import Link from "next/link";
import type { QuotedLine } from "@/domain/cart";
import { sizeText } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";
import { LinePicture } from "@/components/posters/LinePicture";
import { Price } from "@/components/ui/Price";
import { IconEdit, IconTrash } from "@/components/ui/icons";
import { QuantityStepper } from "./QuantityStepper";

interface CartLineItemProps {
  readonly line: QuotedLine;
  readonly compact?: boolean;
  readonly onQuantity: (id: string, quantity: number) => void;
  readonly onRemove: (id: string) => void;
  readonly onNavigate?: () => void;
}

export function CartLineItem({ line, compact = false, onQuantity, onRemove, onNavigate }: CartLineItemProps) {
  const { item } = line;
  const { lang, m } = useI18n();
  const t = m.cart;
  const label = t.lineName(line.vehicleName);
  return (
    <li className="flex gap-4 border-b border-line py-5 last:border-b-0">
      <div className={`flex-none self-start overflow-hidden rounded-[4px] shadow-[var(--lg-edge),var(--lg-lift-1)] ${compact ? "w-20" : "w-24 sm:w-32"}`}>
        <LinePicture line={{ ...item, car: item.brief }} sizes="128px" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="spec">{item.brief ? m.common.product.ownCar : m.common.product.ready}</p>
            <h3 className="font-semibold leading-snug"><bdi dir="ltr">{line.vehicleName}</bdi></h3>
          </div>
          <Price value={line.lineTotal} precise className="flex-none text-base" />
        </div>
        <dl className="mt-1.5 space-y-0.5 text-sm text-muted">
          <div className="flex gap-2"><dt className="sr-only">{t.backgroundAndSize}</dt><dd>{m.common.colour[item.colour]} · {sizeText(line.sizeLabel, lang)}</dd></div>
          {item.brief && <div className="flex gap-2"><dt className="sr-only">{t.yourCar}</dt><dd className="truncate"><bdi dir="ltr">{item.brief.year} · {item.brief.paint}</bdi></dd></div>}
        </dl>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <QuantityStepper value={item.quantity} onChange={(q) => onQuantity(item.id, q)} label={label} />
          <div className="flex items-center gap-1">
            {item.brief && (
              <Link href={`/your-car?edit=${encodeURIComponent(item.id)}`} onClick={onNavigate} className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-2.5 text-[0.8125rem] font-medium text-muted hover:text-fg" aria-label={t.editName(label)}>
                <IconEdit size={15} /> {t.edit}
              </Link>
            )}
            <button type="button" onClick={() => onRemove(item.id)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-2.5 text-[0.8125rem] font-medium text-muted hover:text-red-text" aria-label={t.removeName(label)}>
              <IconTrash size={15} /> {t.remove}
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
