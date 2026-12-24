"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PosterBrand } from "@/domain/poster";
import { FilterChip } from "./FilterChip";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconClose, IconSearch } from "@/components/ui/icons";
import { track } from "@/lib/analytics";
import { filterPosters, posterFiltersFromParams, posterFiltersToParams, type PosterFilters } from "@/lib/poster-search";
import { replaceSearch, useUrlSearch } from "@/lib/url-search-store";
import { useFlip } from "@/lib/use-flip";
import { ColourSwitch } from "./ColourSwitch";
import type { PosterSummary } from "@/lib/poster-summary";
import { useI18n } from "@/i18n/use-i18n";
import { PosterCard } from "./PosterCard";

/** Cards shown on a phone before "Show all". */
const PHONE_FIRST = 12;

/** Find the car (search or brand), choose black or white, open its poster. */
export function PosterExplorer({ posters, brands }: { readonly posters: readonly PosterSummary[]; readonly brands: readonly PosterBrand[] }) {
  // The URL is the single source of truth (shareable, back-button friendly).
  const search = useUrlSearch();
  const filters = useMemo(() => posterFiltersFromParams(new URLSearchParams(search)), [search]);
  const set = (patch: Partial<PosterFilters>) => replaceSearch(posterFiltersToParams({ ...filters, ...patch }).toString());
  const results = useMemo(() => filterPosters(posters, filters), [posters, filters]);
  const active = Boolean(filters.q || filters.brand);
  const reset = () => set({ q: "", brand: null });
  const [showAll, setShowAll] = useState(false);
  const [swapped, setSwapped] = useState(false);
  const { m } = useI18n();
  const t = m.cars;
  const list = useRef<HTMLUListElement>(null);
  useFlip(list, results.map((p) => p.slug).join());
  // A search or a brand shows everything it finds; the short list is only for browsing on a phone.
  const short = !showAll && !active && results.length > PHONE_FIRST;

  // Debounced, PII-free analytics: only the query length and result count are reported.
  useEffect(() => {
    if (!filters.q) return;
    const t = window.setTimeout(() => track("car_search", { queryLength: filters.q.length, results: results.length }), 700);
    return () => window.clearTimeout(t);
  }, [filters.q, results.length]);

  return (
    <div>
      {/* Stays at hand under the navigation while the cars scroll by. */}
      <div className="sticky top-[4.75rem] z-30 -mx-2 flex flex-col gap-2 rounded-[1.75rem] p-2 glass sm:flex-row sm:items-center">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="relative flex-1">
          <label htmlFor="car-search" className="sr-only">{t.searchLabel}</label>
          <IconSearch className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-subtle" size={20} />
          <input
            id="car-search"
            type="search"
            inputMode="search"
            autoComplete="off"
            spellCheck={false}
            maxLength={60}
            value={filters.q}
            onChange={(e) => set({ q: e.target.value })}
            placeholder={t.placeholder}
            className="field !min-h-12 !rounded-full !ps-11 !pe-12"
          />
          {filters.q && (
            <button type="button" onClick={() => set({ q: "" })} className="absolute end-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-fill hover:text-fg" aria-label={t.clear}>
              <IconClose size={18} />
            </button>
          )}
        </form>
        <ColourSwitch value={filters.colour} onChange={(colour) => { setSwapped(true); set({ colour }); }} className="self-stretch sm:self-auto" />
      </div>

      <div role="group" aria-label={t.brands} data-qa-scroll className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        <FilterChip pressed={!filters.brand} onClick={() => set({ brand: null })}>{t.all}</FilterChip>
        {brands.map((b) => (
          <FilterChip key={b.id} pressed={filters.brand === b.id} onClick={() => set({ brand: filters.brand === b.id ? null : b.id })}>{b.name}</FilterChip>
        ))}
      </div>

      <div className="mt-4 flex min-h-9 items-center justify-between">
        <p className="text-[0.9375rem] text-muted" role="status" aria-live="polite">
          <span className="font-semibold text-fg tabular-nums">{t.count(results.length)}</span>
        </p>
        {active && <button type="button" onClick={reset} className="rounded text-[0.8125rem] font-medium text-red-text hover:underline">{t.resetFilters}</button>}
      </div>

      <div className="mt-3">
        {results.length > 0 ? (
          <>
            <ul ref={list} className="relative grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {results.map((p, i) => (
                <li key={p.slug} data-key={p.slug} className={`card-in ${short && i >= PHONE_FIRST ? "max-sm:hidden" : ""}`} style={{ ["--d" as string]: `${Math.min(i, 7) * 55}ms` }}>
                  <PosterCard poster={p} colour={filters.colour} swapped={swapped} priority={i < 4} sizes="(min-width:1200px) 274px, (min-width:640px) 31vw, 46vw" />
                </li>
              ))}
            </ul>
            {short && (
              <button type="button" onClick={() => setShowAll(true)} className="btn btn-lg mt-5 w-full sm:hidden">
                {t.showAll(results.length)}
              </button>
            )}
          </>
        ) : (
          <EmptyState icon={<IconSearch size={24} />} title={t.emptyTitle} message={t.emptyMessage} action={{ label: m.band.action, href: `/your-car${filters.q ? `?car=${encodeURIComponent(filters.q)}` : ""}` }} onReset={reset} resetLabel={t.showAllCars} />
        )}
      </div>
    </div>
  );
}
