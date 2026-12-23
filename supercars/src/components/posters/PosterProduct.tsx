"use client";

import { useMemo, useRef, useState, ViewTransition } from "react";
import type { PosterSize, ProductVariant, SizeId } from "@/domain/catalog";
import type { Money } from "@/domain/money";
import { COLOUR_LABEL, POSTER_VIEWS, type PosterColour, type PosterView, type ReadyPoster } from "@/domain/poster";
import { Tilt } from "@/components/motion/Tilt";
import { DeliveryEstimate } from "@/components/offers/DeliveryEstimate";
import { OfferPrice } from "@/components/offers/OfferPrice";
import { FollowBar } from "@/components/sell/FollowBar";
import { TrustPoints } from "@/components/sell/TrustPoints";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { IconCart, IconPackage } from "@/components/ui/icons";
import { READY_PRODUCT_ID } from "@/config/catalog";
import { track } from "@/lib/analytics";
import { cartActions } from "@/lib/cart-store";
import { flyToCart } from "@/lib/fly-to-cart";
import { formatMoney } from "@/lib/format";
import { offerPrice } from "@/lib/promotions";
import { facePath } from "@/lib/poster-image";
import { useOffers } from "@/lib/use-offers";
import { openCartDrawer } from "@/lib/ui-store";
import { replaceSearch, useUrlSearch } from "@/lib/url-search-store";
import { ColourSwitch } from "./ColourSwitch";
import { PosterViewImage } from "./PosterImage";
import { RoomCompare } from "./RoomSize";
import { SizePicker } from "./SizePicker";
import { SwapImage } from "./SwapImage";
import { PosterViewer, VIEW_LABEL } from "./PosterViewer";

interface PosterProductProps {
  readonly poster: ReadyPoster;
  readonly sizes: readonly PosterSize[];
  readonly variants: readonly ProductVariant[];
  readonly delivery: { readonly minDays: number; readonly maxDays: number };
  readonly shippingFlat: Money;
}

/**
 * One ready-made poster: its three pictures (tap to enlarge) beside the choices: black or white, the size,
 * and Add to cart. The colour lives in the URL (?color=white) so a link keeps it.
 */
export function PosterProduct({ poster, sizes, variants, delivery, shippingFlat }: PosterProductProps) {
  const search = useUrlSearch();
  const colour: PosterColour = useMemo(() => (new URLSearchParams(search).get("color") === "white" ? "white" : "black"), [search]);
  const setColour = (c: PosterColour) => {
    const params = new URLSearchParams(search);
    if (c === "white") params.set("color", "white");
    else params.delete("color");
    replaceSearch(params.toString());
  };
  const [view, setView] = useState<PosterView>("front");
  const [sizeId, setSizeId] = useState<SizeId>("40x60");
  const [zoomed, setZoomed] = useState(false);
  const toast = useToast();
  const picture = useRef<HTMLDivElement>(null);
  const { discount, freeShipping } = useOffers();

  const variant = variants.find((v) => v.sizeId === sizeId) ?? variants[0]!;
  const sizeLabel = (id: string) => sizes.find((s) => s.id === id)?.label ?? id;
  const name = `${poster.title} ${COLOUR_LABEL[colour].toLowerCase()} poster`;

  // Shown beside the button so the cost has no surprises later. The server prices the order itself.
  const price = offerPrice(variant.price, discount);
  const shipping = freeShipping && price.amount >= freeShipping.minSubtotal.amount ? 0 : shippingFlat.amount;

  const add = async (e: React.MouseEvent<HTMLButtonElement>) => {
    // Fly from the big picture when it is on screen, otherwise from the button that was pressed.
    const box = picture.current?.getBoundingClientRect();
    const from = box && box.bottom > 120 && box.top < window.innerHeight - 120 ? picture.current : e.currentTarget;
    cartActions.add({ productId: READY_PRODUCT_ID, sizeId, carSlug: poster.slug, colour, quantity: 1 });
    track("add_to_cart", { product: "ready", carSlug: poster.slug, colour, sizeId, quantity: 1 });
    toast({ title: "Added to cart", description: `${poster.title} · ${COLOUR_LABEL[colour]} · ${sizeLabel(sizeId)}`, tone: "success" });
    await flyToCart(from, facePath(poster.slug, colour, 400, "avif"));
    openCartDrawer();
  };

  return (
    <div className="container-x grid items-start gap-x-12 gap-y-4 pt-3 sm:pt-6 lg:grid-cols-[1.15fr_0.85fr] lg:grid-rows-[auto_1fr]">
      <div className="min-w-0 lg:col-start-2 lg:row-start-1">
        <p className="eyebrow mb-1">{poster.brandName}</p>
        <h1 className="h-display h-page">{poster.model} <span className="text-muted">{poster.year}</span></h1>
        <p className="lead mt-2 hidden lg:block">Car poster on 7 mm MDF board.</p>
      </div>

      <div className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <ViewTransition name={`poster-${poster.slug}`} share="poster-morph" default="none">
          <div ref={picture}>
            <Tilt max={3} flat>
              <button type="button" onClick={() => setZoomed(true)} className="card block w-full cursor-zoom-in overflow-hidden border-0 bg-[#2a1a10] p-0" aria-label={`Enlarge picture: ${name}, ${VIEW_LABEL[view].toLowerCase()}`}>
                <SwapImage slug={poster.slug} colour={colour} view={view} alt={`${name}, ${VIEW_LABEL[view].toLowerCase()}`} sizes="(min-width:1200px) 620px, (min-width:1024px) 55vw, 100vw" />
              </button>
            </Tilt>
          </div>
        </ViewTransition>
        <div role="group" aria-label="Pictures" className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
          {POSTER_VIEWS.map((v) => (
            <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v} className={`overflow-hidden rounded-[var(--lg-radius-sm)] border-0 bg-[#2a1a10] p-0 ${view === v ? "outline-2 outline-offset-2 outline-[var(--lg-tint)]" : "opacity-80 hover:opacity-100"}`}>
              <PosterViewImage slug={poster.slug} colour={colour} view={v} alt={VIEW_LABEL[v]} sizes="(min-width:1024px) 200px, 31vw" />
            </button>
          ))}
        </div>
        <p className="mt-3 text-[0.8125rem] text-subtle">3D pictures of the 40 × 60 cm poster. The room picture shows the poster about 20% larger than real.<span className="max-sm:hidden"> Tap the big picture to enlarge it, then tap again to zoom in.</span></p>
      </div>

      <div className="min-w-0 lg:col-start-2 lg:row-start-2">
        <p className="lead mb-4 lg:hidden">Car poster on 7 mm MDF board.</p>
        <div>
          <p className="spec mb-2">Colour</p>
          <ColourSwitch value={colour} onChange={setColour} className="w-full max-w-[18rem]" />
        </div>

        <div className="mt-4"><SizePicker sizes={sizes} variants={variants} value={sizeId} onChange={setSizeId} /></div>

        <dl className="mt-5 space-y-1 rounded-[var(--lg-radius-sm)] bg-fill px-4 py-3 text-[0.9375rem] tabular-nums">
          <div className="flex justify-between gap-4"><dt className="text-muted">Poster</dt><dd>{formatMoney(price)}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted">Shipping</dt><dd>{shipping === 0 ? "Free" : formatMoney({ ...price, amount: shipping })}</dd></div>
          <div className="flex justify-between gap-4 font-semibold"><dt>Total</dt><dd>{formatMoney({ ...price, amount: price.amount + shipping })}</dd></div>
        </dl>

        <div className="mt-3" data-car-cta>
          <Button size="lg" onClick={add} className="w-full"><IconCart size={18} /> Add to cart <span aria-hidden="true">·</span> <OfferPrice value={variant.price} className="[&_*]:!text-inherit" /></Button>
        </div>
        <p className="mt-3 flex items-center gap-2 text-[0.9375rem] font-medium"><IconPackage size={17} className="flex-none text-subtle" /><DeliveryEstimate minDays={delivery.minDays} maxDays={delivery.maxDays} /></p>
        <TrustPoints className="mt-3" items={["No account needed", "Gift option", "Tracked delivery", "Demo checkout: no payment"]} />

        <div className="card mt-6 px-5 py-4">
          <p className="spec">Printed on the poster</p>
          <ul className="mt-2 space-y-1 text-[0.9375rem]">
            <li className="font-semibold">{poster.title} · {poster.year}</li>
            {poster.lines.map((line) => <li key={line} className="text-muted">{line}</li>)}
          </ul>
        </div>
      </div>

      <section aria-labelledby="wall-title" className="min-w-0 pt-6 lg:col-span-2">
        <h2 id="wall-title" className="h-display h-section">On your wall.</h2>
        <p className="lead mt-2">The real size, on a real wall. Tap more sizes to compare them.</p>
        {/* Starts with the size chosen above. */}
        <div className="mt-5"><RoomCompare key={sizeId} slug={poster.slug} colour={colour} sizes={sizes} start={[sizeId]} /></div>
      </section>

      <PosterViewer open={zoomed} onClose={() => setZoomed(false)} slug={poster.slug} title={poster.title} colour={colour} view={view} onView={setView} />

      <FollowBar target="[data-car-cta]" orBelow>
        <p className="min-w-0 flex-1 leading-tight"><span className="block truncate text-[0.8125rem] text-muted">{COLOUR_LABEL[colour]} · {sizeLabel(sizeId)}</span><OfferPrice value={variant.price} /></p>
        <Button size="lg" onClick={add} className="flex-none">Add to cart</Button>
      </FollowBar>
    </div>
  );
}
