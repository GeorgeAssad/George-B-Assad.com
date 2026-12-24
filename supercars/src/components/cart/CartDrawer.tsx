"use client";

import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { IconClose } from "@/components/ui/icons";
import { OrderSummary } from "@/components/orders/OrderSummary";
import { FreeShippingProgress } from "@/components/offers/FreeShippingProgress";
import { IconLock } from "@/components/ui/icons";
import { useCart } from "@/lib/use-cart";
import { useCartQuote } from "@/lib/use-cart-quote";
import { closeCartDrawer, useCartDrawerOpen } from "@/lib/ui-store";
import { CartLines } from "./CartLines";
import { useI18n } from "@/i18n/use-i18n";

function DrawerBody() {
  const { items, setQuantity, remove } = useCart();
  const q = useCartQuote(items);
  const { m } = useI18n();
  const t = m.cart;
  const hasItems = items.length > 0;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-4 px-5 pb-2 pt-5">
        <h2 className="h-display text-[1.75rem]">{t.title}</h2>
        <button type="button" onClick={closeCartDrawer} className="lg-icon-button bg-fill" aria-label={t.close}>
          <IconClose size={18} />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-2">
        {hasItems ? (
          <CartLines items={items} status={q.status} quote={q.quote} compact onQuantity={setQuantity} onRemove={remove} onRetry={q.retry} onNavigate={closeCartDrawer} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center py-16 text-center">
            <p className="h-display text-[1.75rem]">{t.emptyTitle}</p>
            <p className="mt-3 max-w-xs text-muted">{t.emptyBody}</p>
            <Button href="/cars" className="mt-6" onClick={closeCartDrawer}>{m.common.header.choose}</Button>
          </div>
        )}
      </div>

      {hasItems && (
        <div className="safe-bottom border-t border-line px-5 pt-4">
          {q.quote && <FreeShippingProgress totals={q.quote.totals} className="mb-4" />}
          {q.quote ? <OrderSummary totals={q.quote.totals} /> : <p className="pb-2 text-sm text-muted">{t.calculating}</p>}
          <div className="mt-4 grid gap-2">
            <Button href="/checkout" size="lg" onClick={closeCartDrawer} aria-label={t.checkout}>{t.checkout}</Button>
            <p className="flex items-center justify-center gap-1.5 pb-1 text-[0.8125rem] text-subtle"><IconLock size={13} /> {t.note}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function CartDrawer() {
  const open = useCartDrawerOpen();
  const { m } = useI18n();
  return (
    <Dialog open={open} onClose={closeCartDrawer} label={m.cart.dialog} placement="right">
      <DrawerBody />
    </Dialog>
  );
}
