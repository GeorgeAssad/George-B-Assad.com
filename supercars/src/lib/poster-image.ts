import type { PosterColour, PosterView } from "@/domain/poster";

/* File names and sizes written by scripts/process-posters.mjs. */

export const VIEW_WIDTHS = [480, 960, 1600] as const;
export const CARD_WIDTHS = [320, 640] as const;
/** The poster alone (2:3), without the wall around it. */
export const FACE_WIDTHS = [400, 800] as const;
/** The WebP fallback (browsers without AVIF) comes in one size each. */
export const VIEW_FALLBACK = 960;
export const CARD_FALLBACK = 640;
export const FACE_FALLBACK = 800;

export const viewPath = (slug: string, colour: PosterColour, view: PosterView, width: number, format: "avif" | "webp") =>
  `/posters/${slug}/${colour}-${view}-${width}.${format}`;

export const cardPath = (slug: string, colour: PosterColour, width: number, format: "avif" | "webp") =>
  `/posters/${slug}/${colour}-card-${width}.${format}`;

export const facePath = (slug: string, colour: PosterColour, width: number, format: "avif" | "webp") =>
  `/posters/${slug}/${colour}-face-${width}.${format}`;

export const shareImagePath = (slug: string) => `/og/posters/${slug}.jpg`;
