"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import type { PosterColour } from "@/domain/poster";
import { OfferPrice } from "@/components/offers/OfferPrice";
import { useI18n } from "@/i18n/use-i18n";
import type { PosterSummary } from "@/lib/poster-summary";
import { PosterCardImage } from "./PosterImage";

/**
 * One ready-made poster. The whole card is the link, and its picture grows into the product page's picture
 * (a shared view transition) where the browser supports it.
 */
export function PosterCard({ poster, colour = "black", priority = false, swapped = false, sizes }: {
  readonly poster: PosterSummary;
  readonly colour?: PosterColour;
  readonly priority?: boolean;
  /** The visitor just switched colour: fade the new picture in. */
  readonly swapped?: boolean;
  readonly sizes: string;
}) {
  const { m } = useI18n();
  return (
    <Link
      href={`/cars/${poster.slug}${colour === "white" ? "?color=white" : ""}`}
      prefetch={false}
      aria-label={m.common.poster.card(poster.title, poster.year)}
      className="group card card-lift block h-full overflow-hidden text-fg no-underline"
    >
      <ViewTransition name={`poster-${poster.slug}`} share="poster-morph" default="none">
        <div className="aspect-[4/5] overflow-hidden bg-[#2a1a10]">
          <div key={colour} className={swapped ? "swap-fade" : undefined}>
            <PosterCardImage slug={poster.slug} colour={colour} alt="" sizes={sizes} priority={priority} className="zoom-img" />
          </div>
        </div>
      </ViewTransition>
      <div className="px-3.5 pb-3.5 pt-3 sm:px-4 sm:pb-4">
        <p className="spec"><bdi dir="ltr">{poster.brandName}</bdi></p>
        <p className="mt-0.5 truncate text-[0.9375rem] font-semibold leading-snug tracking-[-0.02em] sm:text-[1.0625rem]"><bdi dir="ltr">{poster.model}</bdi></p>
        <p className="spec mt-1 tabular-nums"><bdi dir="ltr">{poster.year} · {poster.power}</bdi></p>
        <p className="mt-2 text-[0.9375rem]"><OfferPrice value={poster.from} prefix={m.common.price.from} /></p>
      </div>
    </Link>
  );
}
