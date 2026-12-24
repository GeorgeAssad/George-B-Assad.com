import type { PosterSummary } from "@/lib/poster-summary";
import { PosterRow } from "@/components/posters/PosterRow";
import { Reveal } from "@/components/ui/Reveal";
import { messages } from "@/i18n";
import type { Lang } from "@/i18n/config";

/** Real numbers, rendered final, directly under the hero. */
export function ProofRow({ lang, items }: { lang: Lang; items: readonly (readonly [string, string])[] }) {
  return (
    <div className="container-x mt-10 sm:mt-14">
      <dl className="proof" aria-label={messages(lang).home.proofLabel}>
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
export function PosterShowcase({ lang, posters }: { lang: Lang; posters: readonly PosterSummary[] }) {
  const t = messages(lang).home;
  return (
    <section aria-labelledby="cars-title" className="section-t">
      <div className="container-x">
        <Reveal>
          <h2 id="cars-title" className="h-display h-section">{t.rowTitle(posters.length)}</h2>
          <p className="lead mt-3 max-w-[44ch]">{t.rowLead}</p>
        </Reveal>
      </div>
      <Reveal delay={80}><PosterRow posters={posters} /></Reveal>
    </section>
  );
}
