"use client";

import type { ReactNode } from "react";
import type { PosterColour } from "@/domain/poster";
import { PosterFaceImage } from "@/components/posters/PosterImage";
import { useI18n } from "@/i18n/use-i18n";

const SIDE: readonly { slug: string; colour: PosterColour; place: string }[] = [
  { slug: "porsche-911-gt3-rs-992", colour: "white", place: "left-[max(-3rem,calc(50%-41rem))] top-[22%] -rotate-6" },
  { slug: "lamborghini-revuelto", colour: "black", place: "right-[max(-3rem,calc(50%-41rem))] top-[26%] rotate-6" },
];

/** The dark opening of Track order: one question in the middle, two posters at the sides on wide screens. `fill` lets it take the rest of the screen while there is no order to show. */
export function TrackHero({ children, fill = false }: { readonly children: ReactNode; readonly fill?: boolean }) {
  const { m } = useI18n();
  return (
    <div className={`gallery-dark scope-dark under-header ${fill ? "flex flex-1 flex-col justify-center" : ""}`}>
      <div className="slats" aria-hidden="true" />
      <div className="glow lights-on inset-x-[24%] top-[-30%] h-[110%]" aria-hidden="true" />
      {SIDE.map((p) => (
        <div key={p.slug} className={`absolute max-lg:hidden ${fill ? "w-[clamp(13rem,17vw,17rem)]" : "w-[13rem]"} ${p.place}`} aria-hidden="true"><div className="board"><PosterFaceImage slug={p.slug} colour={p.colour} alt="" sizes="210px" /></div></div>
      ))}
      <div className="container-x pb-14 pt-[clamp(2.5rem,7vw,5rem)] text-center sm:pb-20">
        <h1 className="h-display h-page">{m.track.title}</h1>
        <p className="lead mx-auto mt-3 max-w-[32ch]">{m.track.lead}</p>
        <div className="mx-auto mt-8 max-w-[36rem]">{children}</div>
      </div>
    </div>
  );
}
