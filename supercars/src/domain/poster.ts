/* POSTERS — the finished ones (one design per car, black or white) and the brief for a car that is not in the
 * catalog yet. */

export type PosterColour = "black" | "white";
export const POSTER_COLOURS: readonly PosterColour[] = ["black", "white"];
export const COLOUR_LABEL: Record<PosterColour, string> = { black: "Black", white: "White" };

/** The three product pictures of every poster. */
export type PosterView = "front" | "side" | "room";
export const POSTER_VIEWS: readonly PosterView[] = ["front", "side", "room"];

export interface PosterBrand {
  readonly id: string;
  readonly name: string;
}

export interface ReadyPoster {
  readonly slug: string;
  readonly brandId: string;
  readonly brandName: string;
  /** Full name as printed, e.g. "BMW M3 Competition". */
  readonly title: string;
  /** Name without the brand, e.g. "M3 Competition". */
  readonly model: string;
  readonly year: number;
  /** The text printed on the poster under the name (engine, power, …), copied from it. */
  readonly lines: readonly string[];
}

/** What a customer tells us about a car that is not in the catalog: we make its poster in the same design. */
export interface CarBrief {
  readonly brand: string;
  /** Full model name, e.g. "M5 Competition Touring". */
  readonly model: string;
  readonly year: string;
  /** Paint colour of the car itself (the poster's background is a `PosterColour`). */
  readonly paint: string;
  /** Private: wheels, body kit, anything else. */
  readonly notes?: string;
}

/** "BMW M5 Competition", also when the brand was typed again in the model field. */
export const briefTitle = (b: Pick<CarBrief, "brand" | "model">): string =>
  b.model.toLowerCase().startsWith(b.brand.toLowerCase()) ? b.model : `${b.brand} ${b.model}`.trim();
