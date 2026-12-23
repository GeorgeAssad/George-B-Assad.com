import type { SizeId } from "@/domain/catalog";
import type { CarBrief, PosterColour } from "@/domain/poster";
import { PosterCardImage } from "./PosterImage";
import { OwnPoster } from "./OwnPoster";

/** The small picture of one ordered poster: our photo of it, or the customer's own car in the poster layout. */
export function LinePicture({ line, sizes }: {
  readonly line: { readonly colour: PosterColour; readonly sizeId: SizeId; readonly carSlug?: string | undefined; readonly car?: Partial<CarBrief> | undefined };
  readonly sizes: string;
}) {
  if (line.carSlug) return <PosterCardImage slug={line.carSlug} colour={line.colour} alt="" sizes={sizes} />;
  return <OwnPoster car={line.car ?? {}} colour={line.colour} sizeId={line.sizeId} />;
}
