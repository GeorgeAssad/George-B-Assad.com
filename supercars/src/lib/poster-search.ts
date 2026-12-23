import type { PosterColour } from "@/domain/poster";

/* Pure search/filter logic for the poster catalog, and its URL form (untrusted input). */

export interface PosterFilters {
  readonly q: string;
  readonly brand: string | null;
  readonly colour: PosterColour;
}

const norm = (s: string): string =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

interface Searchable {
  readonly brandId: string;
  readonly title: string;
  readonly year: number;
}

/** Every word of the query must appear in the name or year ("gt3 porsche", "huracan", "1987"). */
export function filterPosters<T extends Searchable>(posters: readonly T[], f: Pick<PosterFilters, "q" | "brand">): T[] {
  const tokens = norm(f.q).split(" ").filter(Boolean);
  return posters.filter((p) => {
    if (f.brand && p.brandId !== f.brand) return false;
    const text = norm(`${p.title} ${p.year}`);
    const compact = text.replace(/ /g, "");
    return tokens.every((t) => text.includes(t) || compact.includes(t));
  });
}

export function posterFiltersFromParams(params: URLSearchParams): PosterFilters {
  const brand = params.get("brand");
  return {
    q: (params.get("q") ?? "").slice(0, 60),
    brand: brand && /^[a-z0-9-]{1,60}$/.test(brand) ? brand : null,
    colour: params.get("color") === "white" ? "white" : "black",
  };
}

export function posterFiltersToParams(f: PosterFilters): URLSearchParams {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.brand) p.set("brand", f.brand);
  if (f.colour === "white") p.set("color", "white");
  return p;
}
