import type { PosterSummary } from "@/components/posters/PosterCard";
import { PosterRow } from "@/components/posters/PosterRow";
import { Reveal } from "@/components/ui/Reveal";

/** Real numbers, rendered final, directly under the hero. */
export function ProofRow({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <div className="container-x mt-10 sm:mt-14">
      <dl className="proof" aria-label="SuperCars in numbers">
        {items.map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt><span>{label}</span></dt>
            <dd><strong>{value}</strong></dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Every ready-made poster in a swipeable row; each card opens its product page. */
export function PosterShowcase({ posters }: { posters: readonly PosterSummary[] }) {
  return (
    <section aria-labelledby="cars-title" className="section-t">
      <div className="container-x">
        <Reveal>
          <h2 id="cars-title" className="h-display h-section">{posters.length} cars. Black or white.</h2>
          <p className="lead mt-3 max-w-[44ch]">Posters on 7 mm MDF board. Swipe, pick yours and choose a size.</p>
        </Reveal>
      </div>
      <Reveal delay={80}><PosterRow posters={posters} /></Reveal>
    </section>
  );
}
