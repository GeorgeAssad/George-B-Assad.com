"use client";

import type { SizeId } from "@/domain/catalog";
import type { CarBrief, PosterColour } from "@/domain/poster";
import { OwnPoster } from "@/components/posters/OwnPoster";
import { PosterFaceImage } from "@/components/posters/PosterImage";
import { useI18n } from "@/i18n/use-i18n";

export interface HungPoster {
  readonly id: string;
  readonly name: string;
  readonly colour: PosterColour;
  readonly slug?: string | undefined;
  readonly car?: Partial<CarBrief> | undefined;
  readonly sizeId?: SizeId;
}

/** The ordered posters, hung one after the other while the lamp comes on. Decoration: the names are in the text. */
export function HungPosters({ items, className = "" }: { readonly items: readonly HungPoster[]; readonly className?: string }) {
  return (
    <ul className={`flex items-center justify-center gap-4 sm:gap-6 ${className}`} aria-hidden="true">
      {items.slice(0, 3).map((i) => (
        <li key={i.id} className="w-[7rem] flex-none sm:w-[9rem]">
          <div className="hang">
            <div className="board">
              {i.slug ? <PosterFaceImage slug={i.slug} colour={i.colour} alt="" sizes="160px" priority /> : <OwnPoster car={i.car ?? {}} colour={i.colour} sizeId="40x60" />}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** The reward after ordering: the posters are hung on a dark wall and the lamp comes on. */
export function HungWall({ items }: { readonly items: readonly HungPoster[] }) {
  const { lang, m } = useI18n();
  if (items.length === 0) return null;
  return (
    <div className="gallery-dark scope-dark mt-8 rounded-[var(--lg-radius-xl)] px-6 pb-8 pt-10" role="img" aria-label={m.success.onWall(items.slice(0, 3).map((i) => i.name).join(lang === "ar" ? "، " : ", "))}>
      <div className="slats" aria-hidden="true" />
      <div className="glow lamp-on inset-x-[18%] top-[-30%] h-[120%]" aria-hidden="true" />
      <HungPosters items={items} />
    </div>
  );
}
