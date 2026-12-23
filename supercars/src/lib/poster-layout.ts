import type { SizeId } from "@/domain/catalog";

/* THE APPROVED POSTER LAYOUT, in the same numbers the print files are made with (100 px = 1 cm of the finished
 * poster). Used to draw "Your own car" exactly where the printed words will stand. */

export interface PosterGeometry {
  readonly w: number;
  readonly h: number;
  readonly margin: number;
  /** Capital-letter heights. */
  readonly name: number;
  readonly badge: number;
  readonly year: number;
  readonly spec: number;
  /** Baselines. */
  readonly nameY: number;
  readonly yearY: number;
  readonly specY: number;
  readonly pitch: number;
  readonly flag: { readonly w: number; readonly h: number; readonly y: number };
  /** Middle of the car. */
  readonly carY: number;
}

export const POSTER_LAYOUT: Record<SizeId, PosterGeometry> = {
  "20x30": { w: 2000, h: 3000, margin: 200, name: 58, badge: 85, year: 41, spec: 34, nameY: 2297, yearY: 2386, specY: 2466, pitch: 80, flag: { w: 120, h: 80, y: 2720 }, carY: 1305 },
  "30x40": { w: 3000, h: 4000, margin: 300, name: 72, badge: 122, year: 54, spec: 41, nameY: 3072, yearY: 3174, specY: 3285, pitch: 100, flag: { w: 180, h: 120, y: 3580 }, carY: 1740 },
  "40x60": { w: 4000, h: 6000, margin: 400, name: 108, badge: 183, year: 82, spec: 69, nameY: 4647, yearY: 4797, specY: 5004, pitch: 150, flag: { w: 300, h: 200, y: 5449 }, carY: 2610 },
  "50x70": { w: 5000, h: 7000, margin: 500, name: 126, badge: 213, year: 96, spec: 80, nameY: 5422, yearY: 5597, specY: 5838, pitch: 175, flag: { w: 350, h: 233, y: 6358 }, carY: 3045 },
};

/** Capital height divided by font size (Tektur). */
export const CAP = 0.7;

/* Width of each printable ASCII character in hundredths of the font size (Tektur 700), measured once, so the name
 * can be fitted without waiting for the font. Anything else counts as an average letter. */
const ADVANCE = [26, 29, 44, 80, 66, 60, 80, 22, 35, 35, 53, 60, 27, 34, 27, 44, 65, 43, 63, 62, 64, 63, 65, 60, 66, 65, 27, 27, 60, 60, 60, 56, 80, 66, 65, 56, 64, 58, 56, 64, 66, 43, 60, 65, 58, 78, 68, 68, 63, 68, 66, 64, 57, 65, 66, 85, 66, 64, 56, 35, 44, 35, 53, 64, 25, 60, 62, 53, 62, 59, 43, 61, 62, 26, 26, 61, 26, 92, 62, 60, 62, 62, 47, 59, 43, 62, 58, 84, 63, 60, 53, 41, 28, 41, 60];
const textWidth = (text: string, cap: number): number =>
  ([...text].reduce((sum, c) => sum + (ADVANCE[c.charCodeAt(0) - 32] ?? 64), 0) / 100) * (cap / CAP);

/** The big word on the right: the short model name ("M5 Competition Touring" → "M5", "RS 6 Avant" → "RS 6"). */
export function badgeText(model: string, brand = ""): string {
  const words = model.trim().split(/\s+/).filter((word) => word.toLowerCase() !== brand.trim().toLowerCase());
  const [first = "", second] = words;
  return first.length <= 3 && second && /^\d{1,3}[a-z]?$/i.test(second) && !/\d/.test(first) ? `${first} ${second}` : first;
}

/** Name and badge share one line and shrink together when they would touch. */
export function fitTitle(g: PosterGeometry, name: string, badge: string): number {
  const room = g.w - 2 * g.margin - 0.05 * g.w;
  const needed = textWidth(name, g.name) + textWidth(badge, g.badge);
  return needed > room ? room / needed : 1;
}
