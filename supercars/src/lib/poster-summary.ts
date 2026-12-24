import type { Money } from "@/domain/money";
import type { ReadyPoster } from "@/domain/poster";

/** What a card needs (kept small: the list of cards is sent to the browser). */
export type PosterSummary = Pick<ReadyPoster, "slug" | "brandId" | "brandName" | "title" | "model" | "year"> & { readonly power: string; readonly from: Money };

export const toSummary = (p: ReadyPoster, from: Money): PosterSummary => ({
  slug: p.slug,
  brandId: p.brandId,
  brandName: p.brandName,
  title: p.title,
  model: p.model,
  year: p.year,
  power: p.lines.find((l) => l.endsWith(" HP")) ?? "",
  from,
});
