"use client";

import { useRef, useState } from "react";
import type { PosterColour } from "@/domain/poster";
import { IconArrow, IconArrowLeft } from "@/components/ui/icons";
import { ColourSwitch } from "./ColourSwitch";
import type { PosterSummary } from "@/lib/poster-summary";
import { useI18n } from "@/i18n/use-i18n";
import { PosterCard } from "./PosterCard";

const arrow = "hidden size-11 items-center justify-center rounded-full bg-fill text-fg hover:bg-raised sm:flex";

/** Every ready-made poster in one swipeable row, with a black/white switch. Keeps the page short. */
export function PosterRow({ posters }: { readonly posters: readonly PosterSummary[] }) {
  const [colour, setColour] = useState<PosterColour>("black");
  const [swapped, setSwapped] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const { lang, m } = useI18n();
  // In Arabic the row runs right to left, so "more" is to the left.
  const move = (dir: 1 | -1) => list.current?.scrollBy({ left: (lang === "ar" ? -dir : dir) * list.current.clientWidth * 0.85, behavior: "smooth" });

  return (
    <div>
      <div className="container-x mt-6 flex items-center justify-between gap-3">
        <ColourSwitch value={colour} onChange={(c) => { setColour(c); setSwapped(true); }} />
        <div className="flex gap-2">
          <button type="button" onClick={() => move(-1)} className={arrow} aria-label={m.home.previous}><IconArrowLeft size={20} /></button>
          <button type="button" onClick={() => move(1)} className={arrow} aria-label={m.home.next}><IconArrow size={20} /></button>
        </div>
      </div>
      <div className="mx-auto w-full max-w-[1200px] sm:px-6 lg:px-8">
        <ul ref={list} data-qa-scroll className="no-scrollbar mt-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 py-1 sm:scroll-px-0 sm:gap-4 sm:px-0">
          {posters.map((p) => (
            <li key={p.slug} className="w-[62vw] max-w-[16rem] flex-none snap-start sm:w-[15.5rem]"><PosterCard poster={p} colour={colour} swapped={swapped} sizes="(min-width:640px) 248px, 62vw" /></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
