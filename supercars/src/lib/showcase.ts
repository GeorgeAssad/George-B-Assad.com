import type { Money } from "@/domain/money";
import type { ReadyPoster } from "@/domain/poster";

/* Small pure helpers for the selling pages. */

/** Up to `count` other posters: same brand first, then the nearest year. */
export function relatedPosters(posters: readonly ReadyPoster[], current: ReadyPoster, count = 4): ReadyPoster[] {
  const distance = (p: ReadyPoster) => (p.brandId === current.brandId ? 0 : 1000) + Math.abs(p.year - current.year);
  return posters.filter((p) => p.slug !== current.slug).sort((a, b) => distance(a) - distance(b)).slice(0, count);
}

/** The lowest price among a product's sizes, for "From €29". */
export const cheapestPrice = (variants: readonly { readonly price: Money }[]): Money => variants.reduce((a, b) => (a.price.amount <= b.price.amount ? a : b)).price;
