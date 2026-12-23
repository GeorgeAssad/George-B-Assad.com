import type { Ref, SyntheticEvent } from "react";
import type { PosterColour, PosterView } from "@/domain/poster";
import { CARD_FALLBACK, CARD_WIDTHS, FACE_FALLBACK, FACE_WIDTHS, VIEW_FALLBACK, VIEW_WIDTHS, cardPath, facePath, viewPath } from "@/lib/poster-image";

interface Common {
  readonly slug: string;
  readonly colour: PosterColour;
  readonly alt: string;
  /** How wide the picture renders, as in the `sizes` attribute. */
  readonly sizes: string;
  /** Above the fold: load at once. Everything else is lazy. */
  readonly priority?: boolean;
  readonly className?: string;
  readonly imgRef?: Ref<HTMLImageElement>;
  readonly onLoad?: (e: SyntheticEvent<HTMLImageElement>) => void;
}

const loading = (priority: boolean) =>
  ({ loading: priority ? "eager" : "lazy", fetchPriority: priority ? "high" : "auto", decoding: "async" }) as const;

/** The 4:5 catalog picture: the poster on the wall. */
export function PosterCardImage({ slug, colour, alt, sizes, priority = false, className = "", imgRef, onLoad }: Common) {
  return (
    <picture>
      <source type="image/avif" srcSet={CARD_WIDTHS.map((w) => `${cardPath(slug, colour, w, "avif")} ${w}w`).join(", ")} sizes={sizes} />
      <img ref={imgRef} onLoad={onLoad} src={cardPath(slug, colour, CARD_FALLBACK, "webp")} width={640} height={800} alt={alt} {...loading(priority)} className={`block h-auto w-full ${className}`} />
    </picture>
  );
}

/** The poster alone (2:3), for the scenes that hang it somewhere themselves. */
export function PosterFaceImage({ slug, colour, alt, sizes, priority = false, className = "", imgRef, onLoad }: Common) {
  return (
    <picture>
      <source type="image/avif" srcSet={FACE_WIDTHS.map((w) => `${facePath(slug, colour, w, "avif")} ${w}w`).join(", ")} sizes={sizes} />
      <img ref={imgRef} onLoad={onLoad} src={facePath(slug, colour, FACE_FALLBACK, "webp")} width={800} height={1200} alt={alt} {...loading(priority)} className={className} />
    </picture>
  );
}

/** One of the three product pictures (front, side, room). All are square. */
export function PosterViewImage({ slug, colour, view, alt, sizes, priority = false, className = "", imgRef, onLoad }: Common & { readonly view: PosterView }) {
  return (
    <picture>
      <source type="image/avif" srcSet={VIEW_WIDTHS.map((w) => `${viewPath(slug, colour, view, w, "avif")} ${w}w`).join(", ")} sizes={sizes} />
      <img ref={imgRef} onLoad={onLoad} src={viewPath(slug, colour, view, VIEW_FALLBACK, "webp")} width={960} height={960} alt={alt} {...loading(priority)} className={`block h-auto w-full ${className}`} />
    </picture>
  );
}
