"use client";

import { Suspense, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { PosterSize, ProductVariant, SizeId } from "@/domain/catalog";
import type { Money } from "@/domain/money";
import { briefTitle, type CarBrief, type PosterColour } from "@/domain/poster";
import { DeliveryEstimate } from "@/components/offers/DeliveryEstimate";
import { OfferPrice } from "@/components/offers/OfferPrice";
import { ColourSwitch } from "@/components/posters/ColourSwitch";
import { OwnPoster } from "@/components/posters/OwnPoster";
import { PosterCardImage } from "@/components/posters/PosterImage";
import type { PosterSummary } from "@/lib/poster-summary";
import { SizePicker } from "@/components/posters/SizePicker";
import { TrustPoints } from "@/components/sell/TrustPoints";
import { translateIssue } from "@/i18n";
import { moneyText, sizeText } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { IconArrow, IconCart, IconCheck, IconFrame, IconPackage } from "@/components/ui/icons";
import { useToast } from "@/components/ui/Toast";
import { OWN_CAR_PRODUCT_ID } from "@/config/catalog";
import { track } from "@/lib/analytics";
import { BRAND_NAMES, PAINTS, splitCarName } from "@/lib/car-words";
import { cartActions, getSnapshot } from "@/lib/cart-store";
import { filterPosters } from "@/lib/poster-search";
import { offerPrice } from "@/lib/promotions";
import { openCartDrawer } from "@/lib/ui-store";
import { useCarPreview } from "@/lib/use-car-preview";
import { useOffers } from "@/lib/use-offers";
import { carBriefSchema, LIMITS } from "@/lib/validation";

type Words = Record<"brand" | "model" | "year" | "paint" | "notes", string>;
interface Start { readonly words: Words; readonly colour: PosterColour; readonly sizeId: SizeId; readonly editing: { readonly id: string } | null }

const EMPTY: Start = { words: { brand: "", model: "", year: "", paint: "", notes: "" }, colour: "black", sizeId: "40x60", editing: null };

/** `?car=bmw m5` comes from the search on Cars, `?edit=…` from the cart. */
function startFrom(id: string | null, car: string | null): Start {
  const line = id ? getSnapshot().items.find((i) => i.id === id) : undefined;
  if (line?.brief) return { words: { ...EMPTY.words, ...line.brief, notes: line.brief.notes ?? "" }, colour: line.colour, sizeId: line.sizeId, editing: { id: line.id } };
  const typed = (car ?? "").slice(0, 60);
  return typed ? { ...EMPTY, words: { ...EMPTY.words, ...splitCarName(typed) } } : EMPTY;
}

interface StudioProps {
  readonly posters: readonly PosterSummary[];
  readonly sizes: readonly PosterSize[];
  readonly variants: readonly ProductVariant[];
  readonly delivery: { readonly minDays: number; readonly maxDays: number };
  readonly shippingFlat: Money;
}

/** Describe the car on one side, watch its poster on the other. */
export function OwnCarStudio(props: StudioProps) {
  return <Suspense fallback={<Studio {...props} start={EMPTY} />}><StudioFromUrl {...props} /></Suspense>;
}

function StudioFromUrl(props: StudioProps) {
  const params = useSearchParams();
  const edit = params.get("edit");
  const car = params.get("car");
  return <Studio key={`${edit}|${car}`} {...props} start={startFrom(edit, car)} />;
}

function Studio({ posters, sizes, variants, delivery, shippingFlat, start }: StudioProps & { readonly start: Start }) {
  const [words, setWords] = useState<Words>(start.words);
  const [colour, setColour] = useState<PosterColour>(start.colour);
  const [sizeId, setSizeId] = useState<SizeId>(start.sizeId);
  const [editing] = useState(start.editing);
  const [errors, setErrors] = useState<Partial<Words>>({});
  const stage = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const toast = useToast();
  const { lang, m } = useI18n();
  const t = m.studio;
  const { discount, freeShipping } = useOffers();
  const { state: preview, start: makePreview, outdated } = useCarPreview(words);

  const variant = variants.find((v) => v.sizeId === sizeId) ?? variants[0]!;
  const size = sizes.find((s) => s.id === sizeId) ?? sizes[0]!;
  const price = offerPrice(variant.price, discount);
  const shipping = freeShipping && price.amount >= freeShipping.minSubtotal.amount ? 0 : shippingFlat.amount;
  const title = words.brand || words.model ? briefTitle(words) : t.yourCar;

  // Maybe the car is already on the wall: then it is finished, and quicker to buy.
  const ready = useMemo(() => {
    if (words.brand.trim().length < 2 || words.model.trim().length < 2) return null;
    const found = filterPosters(posters, { q: briefTitle(words), brand: null });
    return found.length > 0 && found.length <= 2 ? found[0]! : null;
  }, [posters, words]);

  const set = (key: keyof Words, value: string) => {
    setWords((w) => ({ ...w, [key]: value }));
    if (errors[key]) setErrors(({ [key]: _gone, ...rest }) => { void _gone; return rest; });
  };

  /** The checked description, or null after pointing at what is missing. */
  const check = (): CarBrief | null => {
    const parsed = carBriefSchema.safeParse(words);
    if (parsed.success) {
      setErrors({});
      const { notes, ...rest } = parsed.data;
      return notes ? { ...rest, notes } : rest;
    }
    const next: Partial<Words> = {};
    for (const i of parsed.error.issues) next[i.path[0] as keyof Words] ??= translateIssue(i.message, lang);
    setErrors(next);
    form.current?.querySelector<HTMLElement>(`#car-${Object.keys(words).find((k) => next[k as keyof Words])}`)?.focus();
    return null;
  };

  const showPreview = () => {
    const brief = check();
    if (!brief) return;
    setWords({ ...brief, notes: brief.notes ?? "" });
    if ((stage.current?.getBoundingClientRect().top ?? 0) < 0) stage.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    void makePreview(brief);
  };

  const add = () => {
    const brief = check();
    if (!brief) return;
    const line = { productId: OWN_CAR_PRODUCT_ID, sizeId, colour, brief };
    // The line being edited may have been taken out of the cart since.
    const inCart = editing ? getSnapshot().items.find((i) => i.id === editing.id) : undefined;
    if (inCart) {
      cartActions.replace(inCart.id, { ...line, quantity: inCart.quantity });
    } else {
      cartActions.add({ ...line, quantity: 1 });
      track("add_to_cart", { product: "own-car", colour, sizeId, quantity: 1 });
    }
    toast({ title: inCart ? t.updated : m.product.added, description: `${briefTitle(brief)} · ${m.common.colour[colour]} · ${sizeText(size.label, lang)}`, tone: "success" });
    openCartDrawer();
  };

  const busy = preview.kind === "busy";
  const input = (key: keyof Words) => ({ value: words[key], onChange: (e: { target: { value: string } }) => set(key, e.target.value), className: "field" });

  return (
    <div className="container-x mt-7 grid items-start gap-x-10 gap-y-7 sm:mt-9 lg:grid-cols-[0.95fr_1.05fr]">
      {/* The poster, on the gallery wall */}
      <div ref={stage} className="scroll-mt-24 lg:sticky lg:top-24">
        <div className="gallery-dark scope-dark flex flex-col items-center rounded-[var(--lg-radius-xl)] px-6 pb-7 pt-8 sm:pt-10">
          <div className="slats" aria-hidden="true" />
          <div className="glow lights-on inset-x-[10%] inset-y-[2%]" aria-hidden="true" />
          <div className="flex h-[min(58svh,24rem)] items-center lg:h-[min(54svh,32rem)]">
            <div className="own-board board" style={{ height: `${55 + size.heightCm * 0.643}%`, aspectRatio: `${size.widthCm} / ${size.heightCm}` }}>
              <OwnPoster car={words} colour={colour} sizeId={sizeId} busy={busy} photo={preview.kind === "photo" ? preview.src : undefined} label={t.posterLabel(title, words.year, m.common.background(colour))} />
            </div>
          </div>
          <div className="mt-6 min-h-[3.75rem] max-w-[26rem] text-center text-[0.9375rem] leading-snug" role="status" aria-live="polite">
            {busy && <p><strong className="font-semibold">{t.busyTitle}</strong><br /><span className="text-muted">{t.busyBody}</span></p>}
            {preview.kind === "photo" && <p><strong className="font-semibold">{t.photoTitle}</strong><br /><span className="text-muted">{t.photoBody}</span></p>}
            {preview.kind === "layout" && <p><strong className="font-semibold">{t.layoutTitle}</strong><br /><span className="text-muted">{t.layoutBody}</span></p>}
            {preview.kind === "error" && <p className="font-medium">{t.errors[preview.reason]}</p>}
            {preview.kind === "idle" && <p className="text-muted">{outdated ? t.outdated : t.idle}</p>}
          </div>
        </div>
      </div>

      {/* The questions */}
      <form ref={form} noValidate onSubmit={(e) => { e.preventDefault(); add(); }} aria-label={t.yourCar} className="card p-5 sm:p-7">
        <h2 className="text-[1.375rem] font-semibold leading-tight tracking-[-0.02em]">{t.which}</h2>
        {t.latinHint && <p className="mt-1.5 text-[0.875rem] text-muted">{t.latinHint}</p>}
        <div className="mt-4 grid gap-x-4 gap-y-4 sm:grid-cols-[1fr_1.4fr]">
          <FormField id="car-brand" label={t.brand} required error={errors.brand}>
            {(aria) => <><input {...aria} {...input("brand")} list="car-brands" dir="ltr" autoComplete="off" maxLength={LIMITS.carBrand} placeholder="BMW" /><datalist id="car-brands">{BRAND_NAMES.map((b) => <option key={b} value={b} />)}</datalist></>}
          </FormField>
          <FormField id="car-model" label={t.model} required error={errors.model}>
            {(aria) => <input {...aria} {...input("model")} dir="ltr" autoComplete="off" maxLength={LIMITS.carModel} placeholder="M5 Competition Touring" />}
          </FormField>
        </div>

        {ready && (
          <Link href={`/cars/${ready.slug}${colour === "white" ? "?color=white" : ""}`} className="page-enter mt-4 flex items-center gap-3 rounded-[var(--lg-radius-sm)] bg-tint-soft p-2.5 pe-4 text-fg no-underline">
            <span className="w-12 flex-none overflow-hidden rounded-[4px]"><PosterCardImage slug={ready.slug} colour={colour} alt="" sizes="48px" /></span>
            <span className="min-w-0 flex-1 text-[0.9375rem] leading-snug"><strong className="font-semibold">{t.isItThis}</strong><span className="block truncate text-muted"><bdi dir="ltr">{ready.title}, {ready.year}</bdi></span></span>
            <IconArrow size={18} className="flex-none text-tint-ink" />
          </Link>
        )}

        <div className="mt-4 grid gap-x-4 gap-y-4 sm:grid-cols-[1fr_1.4fr]">
          <FormField id="car-year" label={t.year} required error={errors.year}>
            {(aria) => <input {...aria} {...input("year")} dir="ltr" inputMode="numeric" autoComplete="off" maxLength={4} placeholder="2024" />}
          </FormField>
          <FormField id="car-paint" label={t.paint} required error={errors.paint}>
            {(aria) => <input {...aria} {...input("paint")} dir="auto" autoComplete="off" maxLength={LIMITS.carPaint} placeholder={t.paintPlaceholder} />}
          </FormField>
        </div>
        <div role="group" aria-label={t.common} className="mt-3 flex flex-wrap gap-2">
          {PAINTS.map((p) => {
            const name = t.paints[p.name as keyof typeof t.paints] ?? p.name;
            const on = [name, p.name].some((word) => words.paint.trim().toLowerCase() === word.toLowerCase());
            return (
              <button key={p.name} type="button" aria-label={name} aria-pressed={on} title={name} onClick={() => set("paint", name)} className={`flex size-11 items-center justify-center rounded-full transition-transform active:scale-95 ${on ? "shadow-[0_0_0_2px_var(--lg-tint)]" : ""}`}>
                <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_rgb(128_128_128/0.5),inset_0_6px_10px_-6px_rgb(255_255_255/0.7)]" style={{ background: p.hex }}>
                  {on && <IconCheck size={15} className={["White", "Silver", "Yellow"].includes(p.name) ? "text-black" : "text-white"} />}
                </span>
              </button>
            );
          })}
        </div>
        <FormField id="car-notes" label={t.notes} error={errors.notes} className="mt-4">
          {(aria) => <textarea {...aria} {...input("notes")} dir="auto" rows={2} maxLength={LIMITS.carNotes} placeholder={t.notesPlaceholder} />}
        </FormField>

        <div className="mt-5">
          <Button variant="secondary" size="lg" className="w-full" onClick={showPreview} disabled={busy}><IconFrame size={18} /> {busy ? t.making : preview.kind === "photo" || outdated ? t.again : t.show}</Button>
        </div>

        <div className="mt-6 border-t-[0.5px] border-line pt-5">
          <p className="spec mb-2">{t.background}</p>
          <ColourSwitch value={colour} onChange={setColour} className="w-full max-w-[18rem]" />
          <div className="mt-4"><SizePicker sizes={sizes} variants={variants} value={sizeId} onChange={setSizeId} /></div>
        </div>

        <dl className="mt-5 space-y-1 rounded-[var(--lg-radius-sm)] bg-fill px-4 py-3 text-[0.9375rem] tabular-nums">
          <div className="flex justify-between gap-4"><dt className="text-muted">{t.posterLine}</dt><dd>{moneyText(price, lang)}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted">{m.product.shipping}</dt><dd>{shipping === 0 ? m.common.price.free : moneyText({ ...price, amount: shipping }, lang)}</dd></div>
          <div className="flex justify-between gap-4 font-semibold"><dt>{m.product.total}</dt><dd>{moneyText({ ...price, amount: price.amount + shipping }, lang)}</dd></div>
        </dl>
        <Button type="submit" size="lg" className="mt-3 w-full"><IconCart size={18} /> {editing ? t.save : m.product.addToCart} <span aria-hidden="true">·</span> <OfferPrice value={variant.price} className="[&_*]:!text-inherit" /></Button>
        <p className="mt-3 flex items-center gap-2 text-[0.9375rem] font-medium"><IconPackage size={17} className="flex-none text-subtle" /><DeliveryEstimate minDays={delivery.minDays} maxDays={delivery.maxDays} /></p>
        <TrustPoints className="mt-3" items={[m.common.trust.checked, m.common.trust.samePrice, m.common.trust.demo]} />
      </form>
    </div>
  );
}
