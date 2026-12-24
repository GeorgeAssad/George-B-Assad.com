"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { ShippingDestination } from "@/domain/customer";
import type { Order } from "@/domain/order";
import { LinePicture } from "@/components/posters/LinePicture";
import { translateIssue } from "@/i18n";
import type { Lang } from "@/i18n/config";
import { moneyText, sizeText } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";
import { OrderSummary } from "@/components/orders/OrderSummary";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconCart, IconCheck, IconGift, IconLock, IconPackage, IconShield } from "@/components/ui/icons";
import { DeliveryEstimate } from "@/components/offers/DeliveryEstimate";
import { FreeShippingProgress } from "@/components/offers/FreeShippingProgress";
import { Price } from "@/components/ui/Price";
import { Skeleton } from "@/components/ui/Skeleton";
import { track } from "@/lib/analytics";
import { ORDER_ID_PATTERN } from "@/lib/ids";
import { saveLocalOrder } from "@/lib/order-store";
import { useCart } from "@/lib/use-cart";
import { useCartQuote } from "@/lib/use-cart-quote";
import { addressSchema, customerInputSchema, giftSchema, LIMITS } from "@/lib/validation";
import { FormField } from "@/components/ui/FormField";

interface Values { name: string; email: string; phone: string; line1: string; line2: string; city: string; postalCode: string; country: string; giftNote: string }
type Errors = Partial<Record<keyof Values, string>>;
type ErrorCode = keyof ReturnType<typeof useI18n>["m"]["checkout"]["errors"];
type Phase = { kind: "idle" } | { kind: "processing"; step: number } | { kind: "error"; code: string };

const EMPTY: Values = { name: "", email: "", phone: "", line1: "", line2: "", city: "", postalCode: "", country: "", giftNote: "" };
const pause = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

/** Client-side validation is UX only — the server re-validates everything and is authoritative. */
function validate(v: Values, gift: boolean, lang: Lang): Errors {
  const errors: Errors = {};
  const say = (message: string) => translateIssue(message, lang);
  if (gift) {
    const note = giftSchema.safeParse({ note: v.giftNote });
    if (!note.success) errors.giftNote = say(note.error.issues[0]?.message ?? "Gift note contains characters we can't print");
  }
  const customer = customerInputSchema.safeParse({ name: v.name, email: v.email, phone: v.phone });
  if (!customer.success) for (const i of customer.error.issues) errors[i.path[0] as keyof Values] ??= say(i.message);
  const address = addressSchema.safeParse({ line1: v.line1, line2: v.line2, city: v.city, postalCode: v.postalCode, country: v.country });
  if (!address.success) for (const i of address.error.issues) errors[i.path[0] as keyof Values] ??= say(i.message);
  return errors;
}

export function CheckoutForm({ destinations, delivery }: { destinations: readonly ShippingDestination[]; delivery: { minDays: number; maxDays: number } }) {
  const router = useRouter();
  const { lang, m } = useI18n();
  const t = m.checkout;
  const { items, hydrated, clear } = useCart();
  const q = useCartQuote(items, hydrated);
  const [values, setValues] = useState<Values>(EMPTY);
  const [gift, setGift] = useState(false);
  // Optional fields stay out of the way until asked for: a shorter form is finished more often.
  const [showPhone, setShowPhone] = useState(false);
  const [showLine2, setShowLine2] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [done, setDone] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (hydrated && items.length > 0 && !started.current) {
      started.current = true;
      track("checkout_started", { itemCount: items.length });
    }
  }, [hydrated, items.length]);

  const set = (k: keyof Values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const total = q.quote?.totals.total;
  const errorList = useMemo(() => Object.entries(errors).filter(([, message]) => message) as [keyof Values, string][], [errors]);

  if (!hydrated) return <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_26rem]" aria-busy="true"><div className="space-y-4"><Skeleton className="h-64" /><Skeleton className="h-64" /></div><Skeleton className="h-80" /></div>;

  if (items.length === 0 && !done) {
    return <EmptyState icon={<IconCart size={24} />} title={t.emptyTitle} message={t.emptyBody} action={{ label: m.common.header.choose, href: "/cars" }} />;
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (phase.kind === "processing") return;
    const found = validate(values, gift, lang);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      window.setTimeout(() => summaryRef.current?.focus(), 0);
      return;
    }

    const checkout = {
      items,
      customer: { name: values.name, email: values.email, ...(values.phone ? { phone: values.phone } : {}) },
      shipping: { line1: values.line1, ...(values.line2 ? { line2: values.line2 } : {}), city: values.city, postalCode: values.postalCode, country: values.country },
      ...(gift ? { gift: values.giftNote.trim() ? { note: values.giftNote } : {} } : {}),
    };

    const post = async (url: string, body: unknown) => {
      const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const json = (await res.json().catch(() => null)) as { error?: { code?: string; message?: string } } | null;
      if (!res.ok) throw Object.assign(new Error(json?.error?.message ?? "Checkout failed"), { code: json?.error?.code ?? "unknown" });
      return json as unknown;
    };

    try {
      setPhase({ kind: "processing", step: 0 });
      const session = (await post("/api/checkout/session", checkout)) as { sessionId: string };
      setPhase({ kind: "processing", step: 1 });
      await pause(650);
      const { order } = (await post("/api/checkout/demo-confirm", { sessionId: session.sessionId, checkout })) as { order: Order };
      setPhase({ kind: "processing", step: 2 });
      await pause(550);
      if (!ORDER_ID_PATTERN.test(order.id)) throw Object.assign(new Error("Unexpected order id"), { code: "unknown" });
      saveLocalOrder(order);
      track("demo_purchase_completed", { orderId: order.id, itemCount: order.items.length });
      setDone(true);
      clear();
      router.push(`/order/success/${encodeURIComponent(order.id)}`);
    } catch (err) {
      const code = (err as { code?: string }).code ?? "unknown";
      const network = err instanceof TypeError;
      setPhase({ kind: "error", code: network ? "network" : code });
    }
  };

  const processing = phase.kind === "processing";

  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8" aria-busy={processing}>
      <div className="space-y-6">
        {errorList.length > 0 && (
          <div ref={summaryRef} tabIndex={-1} role="alert" className="rounded-[var(--lg-radius-md)] bg-[var(--lg-negative-soft)] p-5 outline-none">
            <p className="font-semibold">{t.fix(errorList.length)}</p>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm">
              {errorList.map(([k, message]) => <li key={k}><a className="underline underline-offset-4" href={`#co-${k}`}>{message}</a></li>)}
            </ul>
          </div>
        )}

        <div className="card p-5 sm:p-6">
        <fieldset disabled={processing} className="space-y-5">
          <legend className="mb-4 text-[1.375rem] font-semibold leading-tight tracking-[-0.02em]">{t.customer}</legend>
          <FormField id="co-name" label={t.name} required error={errors.name}>{(a) => <input {...a} name="name" type="text" autoComplete="name" value={values.name} onChange={set("name")} className="field" maxLength={80} />}</FormField>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FormField id="co-email" label={t.email} required error={errors.email} hint={t.emailHint}>{(a) => <input {...a} name="email" type="email" dir="ltr" inputMode="email" autoComplete="email" value={values.email} onChange={set("email")} className="field" maxLength={254} />}</FormField>
            {showPhone ? (
              <FormField id="co-phone" label={t.phone} error={errors.phone} hint={t.phoneHint}>{(a) => <input {...a} name="phone" type="tel" dir="ltr" inputMode="tel" autoComplete="tel" value={values.phone} onChange={set("phone")} className="field" maxLength={24} />}</FormField>
            ) : (
              <button type="button" onClick={() => setShowPhone(true)} className="btn btn-ghost btn-sm self-end justify-self-start">{t.addPhone}</button>
            )}
          </div>
        </fieldset>
        </div>

        <div className="card p-5 sm:p-6">
        <fieldset disabled={processing} className="space-y-5">
          <legend className="mb-4 text-[1.375rem] font-semibold leading-tight tracking-[-0.02em]">{t.shipping}</legend>
          <FormField id="co-line1" label={t.address} required error={errors.line1}>{(a) => <input {...a} name="line1" type="text" autoComplete="address-line1" value={values.line1} onChange={set("line1")} className="field" maxLength={100} />}</FormField>
          {showLine2 ? (
            <FormField id="co-line2" label={t.line2} error={errors.line2}>{(a) => <input {...a} name="line2" type="text" autoComplete="address-line2" value={values.line2} onChange={set("line2")} className="field" maxLength={100} />}</FormField>
          ) : (
            <button type="button" onClick={() => setShowLine2(true)} className="btn btn-ghost btn-sm">{t.addLine2}</button>
          )}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FormField id="co-city" label={t.city} required error={errors.city}>{(a) => <input {...a} name="city" type="text" autoComplete="address-level2" value={values.city} onChange={set("city")} className="field" maxLength={60} />}</FormField>
            <FormField id="co-postalCode" label={t.postal} required error={errors.postalCode}>{(a) => <input {...a} name="postalCode" type="text" dir="ltr" autoComplete="postal-code" value={values.postalCode} onChange={set("postalCode")} className="field" maxLength={12} />}</FormField>
          </div>
          <FormField id="co-country" label={t.country} required error={errors.country}>
            {(a) => (
              <select {...a} name="country" autoComplete="country" value={values.country} onChange={set("country")} className="field">
                <option value="">{t.selectCountry}</option>
                {destinations.map((d) => <option key={d.code} value={d.code}>{m.countries[d.code] ?? d.name}</option>)}
              </select>
            )}
          </FormField>
        </fieldset>
        </div>

        <div className="card p-5 sm:p-6">
          <fieldset disabled={processing}>
            <legend className="sr-only">{t.giftLegend}</legend>
            <label className="flex cursor-pointer items-start gap-3.5">
              <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} className="peer sr-only" />
              <span aria-hidden="true" className="mt-0.5 flex h-[1.875rem] w-[3.125rem] flex-none items-center rounded-full bg-[var(--lg-fill-strong)] p-0.5 transition-colors peer-checked:bg-positive peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[color-mix(in_srgb,var(--lg-tint)_60%,transparent)] [&>span]:transition-transform peer-checked:[&>span]:translate-x-5 rtl:peer-checked:[&>span]:-translate-x-5"><span className="size-[1.625rem] rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.3)]" /></span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-[1.0625rem] font-semibold"><IconGift size={18} className="text-tint-ink" /> {t.giftToggle}</span>
                <span className="mt-0.5 block text-[0.875rem] text-muted">{t.giftBody}</span>
              </span>
            </label>
            {gift && (
              <div className="mt-4">
                <FormField id="co-giftNote" label={t.giftNote} error={errors.giftNote} hint={t.giftHint(values.giftNote.length, LIMITS.giftNote)}>
                  {(a) => <textarea {...a} name="giftNote" dir="auto" rows={3} maxLength={LIMITS.giftNote} value={values.giftNote} onChange={set("giftNote")} className="field min-h-24 resize-y" placeholder={t.giftPlaceholder} />}
                </FormField>
              </div>
            )}
          </fieldset>
        </div>

        <section aria-labelledby="co-pay-title">
          <div className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="co-pay-title" className="flex items-center gap-2 text-[1.375rem] font-semibold leading-tight tracking-[-0.02em]"><IconLock size={18} className="text-subtle" /> {t.payment}</h2>
              <Badge tone="demo">{t.demoBadge}</Badge>
            </div>
            <p className="mt-3 text-sm text-muted">{t.prototype} <strong className="text-fg">{t.noCards}</strong> {t.simulate}</p>

            {phase.kind === "error" && (
              <div role="alert" className="mt-5 rounded-[var(--lg-radius-sm)] bg-[var(--lg-negative-soft)] p-4 text-sm">
                <p className="font-semibold">{t.errorTitle}</p>
                <p className="mt-1 text-muted">{t.errors[phase.code as ErrorCode] ?? t.errors.unknown}</p>
              </div>
            )}

            <Button type="submit" size="lg" className="mt-6 w-full" disabled={processing || !total} aria-disabled={processing || !total}>
              {processing ? t.processing : <>{t.pay}{total ? ` · ${moneyText(total, lang)}` : ""}</>}
            </Button>
            <ul className="mt-4 grid gap-2 text-[0.875rem] text-muted sm:grid-cols-3">
              <li className="flex items-center gap-2"><IconPackage size={16} className="flex-none text-subtle" /><DeliveryEstimate minDays={delivery.minDays} maxDays={delivery.maxDays} compact /></li>
              <li className="flex items-center gap-2"><IconShield size={16} className="flex-none text-subtle" /> {t.checked}</li>
              <li className="flex items-center gap-2"><IconLock size={16} className="flex-none text-subtle" /> {t.noCardData}</li>
            </ul>
            <p className="mt-3 text-center text-[0.8125rem] text-subtle">{t.agree} <Link href="/terms" className="underline underline-offset-4">{t.terms}</Link></p>
          </div>
        </section>
      </div>

      <aside aria-label={t.orderSummary} className="card p-5 sm:p-6 lg:sticky lg:top-24">
        <h2 className="text-[1.375rem] font-semibold leading-tight tracking-[-0.02em]">{t.order}</h2>
        <ul className="mt-4 divide-y divide-line">
          {(q.quote?.lines ?? []).map((l) => (
            <li key={l.item.id} className="flex gap-3 py-4 first:pt-0">
              <div className="w-14 flex-none self-start overflow-hidden rounded-[3px] shadow-[var(--lg-edge),var(--lg-lift-1)]"><LinePicture line={{ ...l.item, car: l.item.brief }} sizes="56px" /></div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold"><bdi dir="ltr">{l.vehicleName}</bdi></p>
                <p className="truncate text-[0.8125rem] text-muted">{m.common.colour[l.item.colour]} · {sizeText(l.sizeLabel, lang)} · <bdi dir="ltr">×{l.item.quantity}</bdi></p>
                {l.item.brief && <p className="truncate text-[0.8125rem] text-subtle"><bdi dir="ltr">{l.item.brief.year} · {l.item.brief.paint}</bdi></p>}
              </div>
              <Price value={l.lineTotal} precise className="text-sm" />
            </li>
          ))}
          {!q.quote && <li className="py-2"><Skeleton className="h-16" /></li>}
        </ul>
        {q.quote && <FreeShippingProgress totals={q.quote.totals} className="mt-5" />}
        <div className="mt-5 border-t border-line pt-5">{q.quote ? <OrderSummary totals={q.quote.totals} /> : <Skeleton className="h-28" />}</div>
        {q.status === "error" && <p className="mt-3 text-sm text-muted" role="alert">{t.pricesError} <button type="button" className="underline" onClick={q.retry}>{t.retry}</button></p>}
      </aside>

      {processing && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/30 backdrop-blur-md" role="alertdialog" aria-modal="true" aria-label={t.processingLabel}>
          <div className="w-[min(92vw,24rem)] rounded-[var(--lg-radius-xl)] bg-surface p-7 shadow-[var(--lg-edge),var(--lg-lift-2)]">
            <p className="spec">{t.demoBadge}</p>
            <h2 className="h-display mt-1 text-[1.75rem]">{t.processing}</h2>
            <ol className="mt-6 space-y-3">
              {t.steps.map((label, i) => {
                const step = (phase as { step: number }).step;
                const finished = i < step;
                const active = i === step;
                return (
                  <li key={label} className={`flex items-center gap-3 text-sm ${finished || active ? "text-fg" : "text-subtle"}`}>
                    <span className={`flex size-6 flex-none items-center justify-center rounded-full text-xs font-semibold tabular-nums ${finished ? "bg-red text-on-red" : active ? "text-red-text shadow-[inset_0_0_0_1.5px_var(--lg-tint-fill)] [animation:pulse-ring_1.2s_ease-out_infinite]" : "bg-fill text-muted"}`}>{finished ? <IconCheck size={13} /> : i + 1}</span>
                    {label}
                  </li>
                );
              })}
            </ol>
            <p className="mt-6 text-[0.8125rem] text-subtle">{t.noMoney}</p>
          </div>
        </div>
      )}
    </form>
  );
}
