import catalogue from "../../photos/posters.json";
import type { PosterBrand, ReadyPoster } from "@/domain/poster";

/* The ready-made posters. `photos/posters.json` is the source of truth (the picture script reads it too);
 * its order is the order shown on the site. */

export const posterBrands: readonly PosterBrand[] = catalogue.brands;

const brandName = new Map(posterBrands.map((b) => [b.id, b.name]));

export const readyPosters: readonly ReadyPoster[] = catalogue.posters.map((p) => ({
  slug: p.slug,
  brandId: p.brandId,
  brandName: brandName.get(p.brandId) ?? p.brandId,
  title: p.title,
  model: p.model,
  year: p.year,
  lines: p.lines,
}));
