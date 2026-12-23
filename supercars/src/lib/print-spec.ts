import type { SizeId } from "@/domain/catalog";

/* PRINT FILE MATH, as the print files are really made: 100 pixels per centimetre (254 dpi), 0.5 cm bleed. */

export interface PrintSpec {
  readonly widthMm: number;
  readonly heightMm: number;
  readonly dpi: number;
  readonly bleedMm: number;
}

export const PRINT_DPI = 254;
export const BLEED_MM = 5;
const MM_PER_INCH = 25.4;

const SIZES_CM: Record<SizeId, { w: number; h: number }> = {
  "20x30": { w: 20, h: 30 },
  "30x40": { w: 30, h: 40 },
  "40x60": { w: 40, h: 60 },
  "50x70": { w: 50, h: 70 },
};

export const mmToPx = (mm: number, dpi: number): number => Math.round((mm / MM_PER_INCH) * dpi);

export function printSpecFor(sizeId: SizeId): PrintSpec {
  const size = SIZES_CM[sizeId];
  return { widthMm: size.w * 10, heightMm: size.h * 10, dpi: PRINT_DPI, bleedMm: BLEED_MM };
}

/** Pixel dimensions of a print file INCLUDING bleed on every side. */
export function printPixelSize(spec: PrintSpec): { widthPx: number; heightPx: number } {
  return {
    widthPx: mmToPx(spec.widthMm + spec.bleedMm * 2, spec.dpi),
    heightPx: mmToPx(spec.heightMm + spec.bleedMm * 2, spec.dpi),
  };
}
